# Guía de Configuración - ContaFlow

## Pasos de Instalación

### 1. Configurar Supabase

1. Crear un proyecto en [Supabase](https://supabase.com)
2. Ir a SQL Editor y ejecutar el contenido de `supabase/schema.sql`
3. Crear el usuario admin:
   - Ir a Authentication > Users
   - Click en "Add User" > "Create new user"
   - Email: `admin@contaflow.com`
   - Password: `admin123`
   - Marcar como "Auto Confirm User"

### 2. Configurar Variables de Entorno

Crear archivo `.env.local` en la raíz del proyecto:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_aqui
FASTAPI_URL=http://localhost:8000
```

### 3. Instalar Dependencias Frontend

```bash
npm install
```

### 4. Instalar Dependencias Backend

**Windows (PowerShell):**
```powershell
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

**Mac/Linux (Bash):**
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 5. Configurar AWS Textract (Opcional)

Si quieres usar Textract para PDFs escaneados:

1. Crear cuenta en AWS
2. Configurar credenciales:

   **Windows (PowerShell):**
   ```powershell
   $env:AWS_ACCESS_KEY_ID="tu_key"
   $env:AWS_SECRET_ACCESS_KEY="tu_secret"
   ```

   **Mac/Linux (Bash):**
   ```bash
   export AWS_ACCESS_KEY_ID=tu_key
   export AWS_SECRET_ACCESS_KEY=tu_secret
   ```

### 6. Ejecutar la Aplicación

**Terminal 1 - Backend (PowerShell):**
```powershell
cd backend
venv\Scripts\activate
uvicorn main:app --reload --port 8000
```

**Terminal 2 - Frontend (PowerShell):**
```powershell
npm run dev
```

**Nota para Windows:** Asegúrate de activar el entorno virtual antes de ejecutar uvicorn.

### 7. Acceder a la Aplicación

- URL: http://localhost:3000
- Email: `admin@contaflow.com`
- Password: `admin123`

## Notas Importantes

- El backend debe estar corriendo antes de procesar PDFs
- Los archivos PDF se eliminan inmediatamente después del procesamiento
- La validación de integridad permite una diferencia de 0.01 por redondeo
- El formato de fechas debe ser DD/MM/YYYY

## Solución de Problemas

### Error: "No tables found in PDF"
- El PDF puede estar escaneado, asegúrate de tener Textract configurado
- O el formato del PDF no es estándar

### Error: "Supabase connection failed"
- Verifica que las variables de entorno estén correctas
- Asegúrate de que el proyecto Supabase esté activo

### Error: "FastAPI connection failed"
- Verifica que el backend esté corriendo en el puerto 8000
- Revisa la variable FASTAPI_URL en .env.local

