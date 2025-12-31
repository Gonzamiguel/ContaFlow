# Comandos para Activar el Backend - ContaFlow

## Método 1: Script Automático (Recomendado)

```powershell
cd backend
.\start.ps1
```

## Método 2: Manual (Paso a Paso)

Abre PowerShell y ejecuta estos comandos **uno por uno**:

```powershell
# 1. Ir a la carpeta backend
cd backend

# 2. Activar el entorno virtual
.\venv\Scripts\Activate.ps1

# 3. Verificar que Python funciona
python --version

# 4. Iniciar el servidor FastAPI
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

## Verificar que Funciona

Una vez iniciado, deberías ver algo como:

```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

Luego, abre tu navegador en: **http://localhost:8000/health**

Deberías ver: `{"status":"ok"}`

También puedes ver la documentación de la API en: **http://localhost:8000/docs**

## Comandos Rápidos (Copia y Pega)

### Opción A: Todo en una línea
```powershell
cd backend; .\venv\Scripts\Activate.ps1; python -m uvicorn main:app --reload --port 8000
```

### Opción B: Con ruta completa
```powershell
cd "C:\Users\Gonzalo Miguel\Desktop\ContaFlow\backend"; .\venv\Scripts\Activate.ps1; python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

## Solución de Problemas

### Error: "No se puede ejecutar scripts"
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Error: "python no se reconoce"
- Usa `py` en lugar de `python`
- O agrega Python al PATH del sistema

### Error: "El puerto 8000 está en uso"
```powershell
# Cambia el puerto a 8001
python -m uvicorn main:app --reload --port 8001
```
Y actualiza `FASTAPI_URL` en `.env.local` a `http://localhost:8001`

### Error: "No module named 'fastapi'"
```powershell
# Asegúrate de que el venv está activado y reinstala dependencias
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## Detener el Servidor

Presiona `Ctrl+C` en la terminal donde está corriendo el servidor.

## Notas Importantes

- **Mantén esta terminal abierta** mientras uses la aplicación
- El servidor se reinicia automáticamente cuando cambias código (gracias a `--reload`)
- El backend debe estar corriendo antes de procesar PDFs en el frontend

