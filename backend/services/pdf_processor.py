import re
import tabula
import pdfplumber
from typing import Dict, List, Any, Optional
import boto3
from decimal import Decimal
from datetime import datetime

class PDFProcessor:
    """
    Hybrid PDF processing: Tabula-py for native PDFs, Textract for scanned PDFs
    """
    
    def __init__(self):
        # Initialize AWS Textract client (if credentials are available)
        try:
            self.textract_client = boto3.client('textract', region_name='us-east-1')
            self.use_textract = True
        except:
            self.use_textract = False
            print("Warning: AWS Textract not configured, using Tabula-py only")
    
    def process_pdf(self, pdf_path: str, bank: str) -> Dict[str, Any]:
        """
        Main processing function that tries different extraction methods
        """
        # Try Tabula-py first (for native PDFs)
        try:
            result = self._extract_with_tabula(pdf_path, bank)
            if result and len(result.get('transactions', [])) > 0:
                return result
        except Exception as e:
            print(f"Tabula extraction failed: {e}")
        
        # Fallback to Textract (for scanned PDFs)
        if self.use_textract:
            try:
                result = self._extract_with_textract(pdf_path, bank)
                if result and len(result.get('transactions', [])) > 0:
                    return result
            except Exception as e:
                print(f"Textract extraction failed: {e}")
        
        # Last resort: pdfplumber
        try:
            result = self._extract_with_pdfplumber(pdf_path, bank)
            return result
        except Exception as e:
            raise Exception(f"All extraction methods failed: {e}")
    
    def _extract_with_tabula(self, pdf_path: str, bank: str) -> Dict[str, Any]:
        """
        Extract using Tabula-py (best for native PDFs with tables)
        """
        # Read all pages
        dfs = tabula.read_pdf(pdf_path, pages='all', multiple_tables=True)
        
        if not dfs:
            raise Exception("No tables found in PDF")
        
        # Combine all dataframes
        all_transactions = []
        initial_balance = None
        final_balance = None
        
        for df in dfs:
            # Clean and normalize the dataframe
            df = self._clean_dataframe(df)
            
            # Extract transactions
            transactions = self._parse_dataframe_to_transactions(df, bank)
            all_transactions.extend(transactions)
            
            # Try to extract balances
            if initial_balance is None:
                initial_balance = self._extract_initial_balance(df, bank)
            if final_balance is None:
                final_balance = self._extract_final_balance(df, bank)
        
        return {
            'transactions': all_transactions,
            'initial_balance': initial_balance,
            'final_balance': final_balance,
            'client_name': self._extract_client_name(pdf_path),
        }
    
    def _extract_with_textract(self, pdf_path: str, bank: str) -> Dict[str, Any]:
        """
        Extract using AWS Textract (for scanned PDFs)
        """
        # Read PDF as bytes
        with open(pdf_path, 'rb') as pdf_file:
            pdf_bytes = pdf_file.read()
        
        # Call Textract
        response = self.textract_client.analyze_document(
            Document={'Bytes': pdf_bytes},
            FeatureTypes=['TABLES']
        )
        
        # Parse Textract response
        transactions = self._parse_textract_response(response, bank)
        
        return {
            'transactions': transactions,
            'initial_balance': None,
            'final_balance': None,
            'client_name': '',
        }
    
    def _extract_with_pdfplumber(self, pdf_path: str, bank: str) -> Dict[str, Any]:
        """
        Fallback extraction using pdfplumber
        """
        transactions = []
        
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                tables = page.extract_tables()
                for table in tables:
                    # Process table rows
                    for row in table[1:]:  # Skip header
                        if row and len(row) >= 3:
                            tx = self._parse_row_to_transaction(row, bank)
                            if tx:
                                transactions.append(tx)
        
        return {
            'transactions': transactions,
            'initial_balance': None,
            'final_balance': None,
            'client_name': '',
        }
    
    def _clean_dataframe(self, df):
        """Remove headers, footers, and normalize columns"""
        # Remove rows that are clearly headers/footers
        df = df.dropna(how='all')  # Remove completely empty rows
        
        # Remove rows with text like "Página", "Total", etc.
        df = df[~df.astype(str).apply(lambda x: x.str.contains('Página|Total|Leyenda|Legal', case=False, na=False)).any(axis=1)]
        
        return df
    
    def _parse_dataframe_to_transactions(self, df, bank: str) -> List[Dict]:
        """Convert dataframe rows to transaction objects"""
        transactions = []
        
        # Try to identify columns (this is bank-specific and may need adjustment)
        for _, row in df.iterrows():
            tx = self._parse_row_to_transaction(row.tolist(), bank)
            if tx:
                transactions.append(tx)
        
        return transactions
    
    def _parse_row_to_transaction(self, row: List, bank: str) -> Optional[Dict]:
        """Parse a single row to a transaction"""
        # Filter out None and empty strings
        row = [str(cell).strip() if cell else '' for cell in row]
        row = [cell for cell in row if cell and cell.lower() not in ['nan', 'none', '']]
        
        if len(row) < 3:
            return None
        
        # Try to identify date, description, amounts
        date = None
        description = ''
        reference = ''
        debit = None
        credit = None
        balance = None
        
        for i, cell in enumerate(row):
            # Check if it's a date (DD/MM/YYYY or DD-MM-YYYY)
            if not date and re.match(r'\d{2}[/-]\d{2}[/-]\d{4}', str(cell)):
                date = self._normalize_date(str(cell))
            
            # Check if it's a number (amount)
            amount = self._parse_amount(str(cell))
            if amount is not None:
                # Usually: date, description, reference, debit, credit, balance
                if i >= len(row) - 3 and balance is None:
                    balance = amount
                elif i >= len(row) - 2 and credit is None:
                    credit = amount
                elif i >= len(row) - 1 and debit is None:
                    debit = amount
            
            # Description is usually text in the middle
            if not re.match(r'^\d+[/-]', str(cell)) and amount is None and len(str(cell)) > 5:
                if not description:
                    description = str(cell)
                else:
                    reference = str(cell)
        
        if date or description:
            return {
                'date': date or '',
                'description': description,
                'reference': reference,
                'debit': debit,
                'credit': credit,
                'balance': balance,
            }
        
        return None
    
    def _normalize_date(self, date_str: str) -> str:
        """Normalize date to DD/MM/YYYY format"""
        # Remove extra spaces
        date_str = date_str.strip()
        
        # Replace dashes with slashes
        date_str = date_str.replace('-', '/')
        
        # Try to parse and reformat
        try:
            for fmt in ['%d/%m/%Y', '%d/%m/%y', '%Y/%m/%d']:
                try:
                    dt = datetime.strptime(date_str, fmt)
                    return dt.strftime('%d/%m/%Y')
                except:
                    continue
        except:
            pass
        
        return date_str
    
    def _parse_amount(self, value: str) -> Optional[float]:
        """Parse amount string to float, removing currency symbols"""
        if not value or value.lower() in ['nan', 'none', '']:
            return None
        
        # Remove currency symbols and spaces
        value = re.sub(r'[\$,\s]', '', str(value))
        
        # Replace comma with dot for decimal
        value = value.replace(',', '.')
        
        try:
            return float(value)
        except:
            return None
    
    def _extract_initial_balance(self, df, bank: str) -> Optional[float]:
        """Extract initial balance from dataframe"""
        # Look for patterns like "Saldo Inicial", "Balance Inicial", etc.
        for col in df.columns:
            for val in df[col].astype(str):
                if 'saldo inicial' in val.lower() or 'balance inicial' in val.lower():
                    # Try to extract number from next column or same row
                    return None  # Implementation depends on PDF structure
        return None
    
    def _extract_final_balance(self, df, bank: str) -> Optional[float]:
        """Extract final balance from dataframe"""
        # Similar to initial balance
        return None
    
    def _extract_client_name(self, pdf_path: str) -> str:
        """Extract client name from PDF (if available in metadata)"""
        return ''
    
    def _parse_textract_response(self, response: Dict, bank: str) -> List[Dict]:
        """Parse AWS Textract response to transactions"""
        # This is a simplified version - full implementation would parse Textract blocks
        transactions = []
        # Implementation would go here
        return transactions
    
    def validate_integrity(self, result: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validate that: Initial Balance + Credits - Debits = Final Balance
        """
        transactions = result.get('transactions', [])
        initial_balance = result.get('initial_balance', 0) or 0
        pdf_final_balance = result.get('final_balance', 0) or 0
        
        # Calculate totals
        total_debits = sum(tx.get('debit', 0) or 0 for tx in transactions)
        total_credits = sum(tx.get('credit', 0) or 0 for tx in transactions)
        
        # Calculate final balance
        calculated_final_balance = initial_balance + total_credits - total_debits
        
        # Compare with PDF final balance
        # Allow small difference due to rounding (0.01)
        is_valid = abs(calculated_final_balance - pdf_final_balance) < 0.01
        
        return {
            'is_valid': is_valid,
            'initial_balance': initial_balance,
            'total_debits': total_debits,
            'total_credits': total_credits,
            'calculated_final_balance': calculated_final_balance,
            'pdf_final_balance': pdf_final_balance,
            'difference': abs(calculated_final_balance - pdf_final_balance),
        }

