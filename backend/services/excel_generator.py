from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from typing import List, Dict
import io

class ExcelGenerator:
    """
    Generate Excel files with proper formatting
    """
    
    def generate_excel(self, transactions: List[Dict]) -> bytes:
        """
        Generate Excel file from transactions
        """
        wb = Workbook()
        ws = wb.active
        ws.title = "Extracto Bancario"
        
        # Header row
        headers = ['Fecha', 'Descripción', 'Referencia', 'Débito', 'Crédito', 'Saldo']
        ws.append(headers)
        
        # Style header row
        header_fill = PatternFill(start_color="E5E7EB", end_color="E5E7EB", fill_type="solid")
        header_font = Font(bold=True)
        
        for cell in ws[1]:
            cell.fill = header_fill
            cell.font = header_font
            cell.alignment = Alignment(horizontal='center', vertical='center')
        
        # Add transactions
        for tx in transactions:
            row = [
                tx.get('date', ''),
                tx.get('description', ''),
                tx.get('reference', ''),
                tx.get('debit') or '',
                tx.get('credit') or '',
                tx.get('balance') or '',
            ]
            ws.append(row)
        
        # Format amount columns (D, E, F)
        for col in ['D', 'E', 'F']:
            for row in range(2, ws.max_row + 1):
                cell = ws[f'{col}{row}']
                if cell.value and isinstance(cell.value, (int, float)):
                    cell.number_format = '#,##0.00'
                    cell.alignment = Alignment(horizontal='right', vertical='center')
        
        # Auto-adjust column widths
        column_widths = {
            'A': 12,  # Fecha
            'B': 40,  # Descripción
            'C': 20,  # Referencia
            'D': 15,  # Débito
            'E': 15,  # Crédito
            'F': 15,  # Saldo
        }
        
        for col, width in column_widths.items():
            ws.column_dimensions[col].width = width
        
        # Save to bytes
        buffer = io.BytesIO()
        wb.save(buffer)
        buffer.seek(0)
        
        return buffer.getvalue()

