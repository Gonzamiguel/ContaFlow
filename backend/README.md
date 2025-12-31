# ContaFlow Backend

Backend FastAPI para procesamiento de PDFs y generación de Excel.

## Instalación

```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## Ejecución

```bash
uvicorn main:app --reload --port 8000
```

## Endpoints

### POST /api/process-pdf
Procesa un PDF y valida integridad.

**Body (multipart/form-data):**
- `file_data`: Base64 del archivo PDF
- `file_name`: Nombre del archivo
- `client_id`: ID del cliente
- `bank`: Nombre del banco
- `user_id`: ID del usuario

**Response:**
```json
{
  "file_id": "string",
  "transactions": [...],
  "integrity_check": {
    "is_valid": true,
    "initial_balance": 0.0,
    "total_debits": 0.0,
    "total_credits": 0.0,
    "calculated_final_balance": 0.0,
    "pdf_final_balance": 0.0
  }
}
```

### GET /api/download-excel?file_id=xxx
Descarga el archivo Excel generado.

## Arquitectura

- `main.py`: FastAPI app y endpoints
- `services/pdf_processor.py`: Extracción de PDFs (Tabula-py + Textract)
- `services/excel_generator.py`: Generación de archivos Excel

## Dependencias

- **tabula-py**: Extracción de tablas de PDFs nativos
- **pdfplumber**: Fallback para PDFs complejos
- **boto3**: Cliente AWS para Textract (opcional)
- **openpyxl**: Generación de archivos Excel
- **pandas**: Procesamiento de datos

