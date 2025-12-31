from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
import base64
import json
import os
import tempfile
from typing import Optional
from datetime import datetime
import io

from services.pdf_processor import PDFProcessor
from services.excel_generator import ExcelGenerator

app = FastAPI(title="ContaFlow API")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
pdf_processor = PDFProcessor()
excel_generator = ExcelGenerator()

# In-memory storage for processed files (in production, use Redis or database)
processed_files_store = {}


@app.post("/api/process-pdf")
async def process_pdf(
    file_data: str = Form(...),
    file_name: str = Form(...),
    client_id: str = Form(...),
    bank: str = Form(...),
    user_id: str = Form(...),
):
    """
    Process PDF bank statement and validate integrity
    """
    try:
        # Decode base64 file data
        pdf_bytes = base64.b64decode(file_data)
        
        # Create temporary file
        with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as tmp_file:
            tmp_file.write(pdf_bytes)
            tmp_path = tmp_file.name
        
        try:
            # Process PDF
            result = pdf_processor.process_pdf(tmp_path, bank)
            
            # Validate integrity
            integrity_check = pdf_processor.validate_integrity(result)
            
            # Store result temporarily
            file_id = f"{user_id}_{datetime.now().timestamp()}"
            processed_files_store[file_id] = {
                'result': result,
                'client_id': client_id,
                'file_name': file_name,
                'bank': bank,
            }
            
            return {
                'file_id': file_id,
                'transactions': result.get('transactions', []),
                'integrity_check': integrity_check,
                'client_name': result.get('client_name', ''),
            }
        finally:
            # Delete temporary file immediately after processing
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)
                
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/download-excel")
async def download_excel(file_id: str):
    """
    Generate and download Excel file
    """
    try:
        if file_id not in processed_files_store:
            raise HTTPException(status_code=404, detail="File not found")
        
        file_data = processed_files_store[file_id]
        result = file_data['result']
        
        # Generate Excel
        excel_buffer = excel_generator.generate_excel(result['transactions'])
        
        # Create response
        return StreamingResponse(
            io.BytesIO(excel_buffer),
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={
                "Content-Disposition": f"attachment; filename=extracto_{file_data['file_name']}.xlsx"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
async def health_check():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

