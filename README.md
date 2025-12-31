# ContaFlow

SaaS Web App para contadores que automatiza la conversión de extractos bancarios PDF a Excel con validación de integridad.

## Stack Tecnológico

- **Frontend**: Next.js 14 (App Router), Tailwind CSS, Shadcn/UI
- **Backend/Auth**: Supabase (PostgreSQL)
- **Motor de Procesamiento**: Python (FastAPI)
- **OCR**: Híbrido (Tabula-py para PDFs nativos + Amazon Textract para escaneos)

## Características Principales

1. **Conversión PDF a Excel**: Extracción automática de datos de extractos bancarios
2. **Validación de Integridad**: Verificación de que los saldos coincidan antes de descargar
3. **Gestión de Clientes**: CRUD completo para administración de clientes
4. **Log de Actividad**: Historial completo de procesamiento de archivos
5. **Roles de Usuario**: Admin y Staff con permisos diferenciados

## Instalación

### Prerrequisitos

- Node.js 18+
- Python 3.9+
- Java JDK (requerido para Tabula-py)
- Cuenta de Supabase
- (Opcional) AWS Account para Textract

**Nota**: Tabula-py requiere Java. Ver `NOTAS_TECNICAS.md` para instrucciones de instalación.

### Frontend (Next.js)

**Windows (PowerShell):**
```powershell
# Instalar dependencias
npm install

# Configurar variables de entorno
Copy-Item .env.example .env.local
# Editar .env.local con tus credenciales de Supabase (o crear manualmente)

# Ejecutar en desarrollo
npm run dev
```

**Mac/Linux (Bash):**
```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con tus credenciales de Supabase

# Ejecutar en desarrollo
npm run dev
```

### Backend (FastAPI)

**Windows (PowerShell):**
```powershell
cd backend

# Crear entorno virtual
python -m venv venv

# Activar entorno virtual
venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno (opcional, solo si usas Textract)
$env:AWS_ACCESS_KEY_ID="your_key"
$env:AWS_SECRET_ACCESS_KEY="your_secret"

# Ejecutar servidor
uvicorn main:app --reload --port 8000
```

**Mac/Linux (Bash):**
```bash
cd backend

# Crear entorno virtual
python -m venv venv
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno (opcional, solo si usas Textract)
export AWS_ACCESS_KEY_ID=your_key
export AWS_SECRET_ACCESS_KEY=your_secret

# Ejecutar servidor
uvicorn main:app --reload --port 8000
```

### Base de Datos (Supabase)

1. Crear un proyecto en Supabase
2. Ejecutar el script `supabase/schema.sql` en el SQL Editor
3. Crear el usuario admin manualmente:
   - Email: `admin@contaflow.com`
   - Password: `admin123`
   - O usar la función de registro y luego actualizar el email

## Variables de Entorno

### Frontend (.env.local)

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
FASTAPI_URL=http://localhost:8000
```

### Backend

```env
AWS_ACCESS_KEY_ID=your_aws_key  # Opcional
AWS_SECRET_ACCESS_KEY=your_aws_secret  # Opcional
```

## Uso

1. Iniciar sesión con `admin@contaflow.com` / `admin123`
2. En el panel de administración, crear clientes
3. En el dashboard, seleccionar cliente y banco
4. Cargar el archivo PDF del extracto
5. Revisar la validación de integridad
6. Descargar el archivo Excel verificado

## Estructura del Proyecto

```
ContaFlow/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard page
│   └── login/             # Login page
├── components/            # React components
│   ├── dashboard/         # Dashboard components
│   └── ui/                # Shadcn UI components
├── backend/               # FastAPI backend
│   ├── services/          # Business logic
│   └── main.py            # FastAPI app
├── lib/                   # Utilities
└── supabase/              # Database schema
```

## Notas de Desarrollo

- Los archivos PDF se eliminan inmediatamente después del procesamiento
- Solo se almacenan metadatos en la base de datos
- La validación de integridad compara saldos con tolerancia de 0.01
- El formato de Excel incluye encabezados con formato y columnas numéricas

## Licencia

Proprietary - Todos los derechos reservados

