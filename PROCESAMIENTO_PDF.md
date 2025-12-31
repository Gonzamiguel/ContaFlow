# Cómo Funciona el Procesamiento de Extractos Bancarios

## 🎯 Estrategia Híbrida de Extracción

El sistema usa una **estrategia en cascada** con 3 métodos diferentes, intentando cada uno hasta que funcione:

### 1️⃣ **Tabula-py** (Método Principal - PDFs Nativos)
- **Para qué sirve**: PDFs generados digitalmente (no escaneados)
- **Cómo funciona**: 
  - Usa Java en segundo plano para extraer tablas directamente del PDF
  - Convierte las tablas a DataFrames de Pandas
  - Identifica automáticamente columnas y filas
- **Ventajas**: 
  - Muy preciso para PDFs nativos
  - Mantiene el formato de las tablas
  - Rápido
- **Requisitos**: Java JDK instalado

### 2️⃣ **AWS Textract** (Método Alternativo - PDFs Escaneados)
- **Para qué sirve**: PDFs escaneados (imágenes)
- **Cómo funciona**:
  - Envía el PDF a AWS Textract (servicio de OCR de Amazon)
  - Textract detecta tablas usando inteligencia artificial
  - Extrae texto y estructura de tablas
- **Ventajas**:
  - Funciona con PDFs escaneados
  - Muy preciso con OCR avanzado
- **Desventajas**:
  - Requiere cuenta de AWS y tiene costos
  - Más lento que Tabula-py
- **Estado actual**: Configurado pero requiere credenciales AWS

### 3️⃣ **pdfplumber** (Método de Respaldo)
- **Para qué sirve**: Fallback cuando los otros métodos fallan
- **Cómo funciona**:
  - Extrae texto y tablas directamente del PDF
  - Usa análisis de layout para identificar estructuras
- **Ventajas**: 
  - No requiere Java ni AWS
  - Funciona con la mayoría de PDFs
- **Desventajas**: 
  - Menos preciso que Tabula-py
  - Puede tener problemas con formatos complejos

## 📊 Flujo Completo de Procesamiento

```
1. Usuario sube PDF
   ↓
2. Frontend convierte PDF a base64
   ↓
3. Backend recibe base64 y crea archivo temporal
   ↓
4. Intenta extracción con Tabula-py
   ├─ ✅ Éxito → Continúa
   └─ ❌ Falla → Intenta Textract
       ├─ ✅ Éxito → Continúa
       └─ ❌ Falla → Intenta pdfplumber
           ├─ ✅ Éxito → Continúa
           └─ ❌ Falla → Error al usuario
   ↓
5. Limpieza de datos:
   - Elimina encabezados/pies de página
   - Normaliza fechas (DD/MM/YYYY)
   - Limpia montos (quita $, espacios)
   - Identifica columnas (Fecha, Descripción, Débito, Crédito, Saldo)
   ↓
6. Validación de Integridad:
   - Calcula: Saldo Inicial + Créditos - Débitos
   - Compara con Saldo Final del PDF
   - Permite diferencia de 0.01 (redondeo)
   ↓
7. Elimina archivo temporal (seguridad)
   ↓
8. Retorna resultados al frontend
```

## 🔍 Detalles Técnicos de la Extracción

### Identificación de Columnas

El sistema identifica automáticamente las columnas usando patrones:

```python
# Fecha: Busca formato DD/MM/YYYY o DD-MM-YYYY
if re.match(r'\d{2}[/-]\d{2}[/-]\d{4}', cell):
    date = normalize_date(cell)

# Montos: Busca números con símbolos de moneda
amount = parse_amount(cell)  # Quita $, espacios, convierte a float

# Descripción: Texto que no es fecha ni número
if len(cell) > 5 and not is_date and not is_amount:
    description = cell
```

### Limpieza de Datos

1. **Eliminación de ruido**:
   - Filas vacías
   - Filas con "Página", "Total", "Leyenda", "Legal"
   - Encabezados repetidos

2. **Normalización**:
   - Fechas: `01-01-2024` → `01/01/2024`
   - Montos: `$ 1.234,56` → `1234.56`
   - Texto: Elimina espacios extra

3. **Identificación de transacciones**:
   - Cada fila con fecha o descripción válida = transacción
   - Ignora filas que no tienen datos suficientes

## ✅ Validación de Integridad

El sistema verifica que los números coincidan:

```python
# Fórmula de validación
Saldo Inicial + Total Créditos - Total Débitos = Saldo Final

# Ejemplo:
Saldo Inicial:     $10,000.00
+ Créditos:        $ 5,000.00
- Débitos:         $ 2,000.00
─────────────────────────────
= Calculado:       $13,000.00
vs
Saldo Final PDF:   $13,000.00
─────────────────────────────
✅ Coincide → Validación OK
❌ Diferencia > 0.01 → Error
```

**Tolerancia**: Permite diferencia de `0.01` para manejar redondeos.

## 🎨 Formato de Salida (Excel)

El Excel generado tiene:

1. **Encabezados formateados**:
   - Fondo gris (#E5E7EB)
   - Texto en negrita
   - Centrado

2. **Columnas**:
   - Fecha (DD/MM/YYYY)
   - Descripción
   - Referencia
   - Débito (formato número)
   - Crédito (formato número)
   - Saldo (formato número)

3. **Formato de números**:
   - Tipo "Número" nativo de Excel
   - Separador de miles
   - 2 decimales

## ⚠️ Limitaciones Actuales

### 1. Extracción de Saldos
- Los métodos `_extract_initial_balance` y `_extract_final_balance` están incompletos
- **Solución**: Necesitan lógica específica por banco para encontrar estos valores

### 2. Parsing de Textract
- `_parse_textract_response` está simplificado
- **Solución**: Necesita parsear los "blocks" de Textract para extraer tablas

### 3. Identificación de Columnas
- El sistema asume un orden estándar de columnas
- **Solución**: Puede necesitar ajustes por banco específico

### 4. PDFs Muy Complejos
- PDFs con múltiples tablas en diferentes formatos pueden fallar
- **Solución**: Mejorar la lógica de detección de tablas

## 🚀 Mejoras Posibles

### 1. Detección Inteligente de Saldos
```python
# Buscar patrones como:
- "Saldo Inicial: $10,000"
- "Balance al inicio: 10000"
- Buscar en primera fila de datos o encabezados
```

### 2. Templates por Banco
```python
# Configuración específica por banco
BANK_CONFIGS = {
    'Banco Nación': {
        'date_column': 0,
        'description_column': 1,
        'debit_column': 3,
        'credit_column': 4,
        'balance_column': 5
    },
    # ... otros bancos
}
```

### 3. Machine Learning
- Entrenar modelo para identificar mejor las columnas
- Detectar automáticamente el formato del banco

### 4. Validación Avanzada
- Detectar transacciones duplicadas
- Validar formato de fechas
- Verificar rangos de montos razonables

## 📝 Ejemplo de Procesamiento

**Input (PDF)**:
```
Fecha       | Descripción        | Débito  | Crédito | Saldo
01/01/2024  | Transferencia      |         | 1000.00 | 11000.00
02/01/2024  | Pago servicios     | 500.00  |         | 10500.00
```

**Output (JSON)**:
```json
{
  "transactions": [
    {
      "date": "01/01/2024",
      "description": "Transferencia",
      "reference": "",
      "debit": null,
      "credit": 1000.00,
      "balance": 11000.00
    },
    {
      "date": "02/01/2024",
      "description": "Pago servicios",
      "reference": "",
      "debit": 500.00,
      "credit": null,
      "balance": 10500.00
    }
  ],
  "integrity_check": {
    "is_valid": true,
    "initial_balance": 10000.00,
    "total_credits": 1000.00,
    "total_debits": 500.00,
    "calculated_final_balance": 10500.00,
    "pdf_final_balance": 10500.00
  }
}
```

## 🔒 Seguridad

- ✅ Archivos PDF se eliminan inmediatamente después del procesamiento
- ✅ Solo se almacenan metadatos en la base de datos
- ✅ No se guardan archivos en el servidor
- ✅ Procesamiento en memoria temporal

---

**Nota**: El sistema está diseñado para ser extensible. Puedes agregar lógica específica por banco o mejorar los métodos de extracción según tus necesidades.

