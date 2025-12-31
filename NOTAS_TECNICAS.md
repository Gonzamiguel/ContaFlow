# Notas Técnicas - ContaFlow

## Dependencias del Sistema

### Java (Requerido para Tabula-py)

Tabula-py requiere Java para funcionar. Instalar:

**Windows:**
- Descargar Java JDK desde https://adoptium.net/
- Agregar Java al PATH del sistema

**Mac:**
```bash
brew install openjdk
```

**Linux:**
```bash
sudo apt-get install default-jdk
```

Verificar instalación:
```bash
java -version
```

## Estructura de Datos

### Transacción
```typescript
{
  date: string,        // DD/MM/YYYY
  description: string,
  reference: string,
  debit: number | null,
  credit: number | null,
  balance: number | null
}
```

### Validación de Integridad
```typescript
{
  is_valid: boolean,
  initial_balance: number,
  total_debits: number,
  total_credits: number,
  calculated_final_balance: number,
  pdf_final_balance: number,
  difference: number
}
```

## Flujo de Procesamiento

1. **Upload**: Usuario sube PDF → Frontend envía a Next.js API
2. **API Route**: Next.js convierte a base64 → Envía a FastAPI
3. **FastAPI**: 
   - Recibe base64 → Decodifica a bytes
   - Crea archivo temporal
   - Procesa con Tabula-py/Textract
   - Valida integridad
   - **Elimina archivo temporal**
   - Retorna resultados
4. **Frontend**: Muestra validación → Usuario descarga Excel

## Seguridad

- Los PDFs se eliminan inmediatamente después del procesamiento
- Solo se almacenan metadatos en la base de datos
- Autenticación mediante Supabase Auth
- Row Level Security (RLS) en Supabase

## Limitaciones Conocidas

1. **Tabula-py**: Funciona mejor con PDFs nativos (no escaneados)
2. **Textract**: Requiere configuración AWS y tiene costos
3. **Formato de PDF**: Depende del banco, puede requerir ajustes

## Mejoras Futuras

- Cache de resultados procesados
- Soporte para múltiples formatos de banco
- Procesamiento en lote
- Notificaciones por email
- Integración con sistemas contables

