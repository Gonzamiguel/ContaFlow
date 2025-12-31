# Script para iniciar el backend de ContaFlow
Write-Host "🚀 Iniciando ContaFlow Backend..." -ForegroundColor Green

# Cambiar al directorio del backend
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptPath

# Activar entorno virtual
Write-Host "📦 Activando entorno virtual..." -ForegroundColor Yellow
& .\venv\Scripts\Activate.ps1

# Verificar que uvicorn está instalado
Write-Host "🔍 Verificando dependencias..." -ForegroundColor Yellow
python -c "import uvicorn, fastapi" 2>&1 | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error: Faltan dependencias. Ejecuta: pip install -r requirements.txt" -ForegroundColor Red
    exit 1
}

# Iniciar servidor
Write-Host "✅ Iniciando servidor en http://localhost:8000" -ForegroundColor Green
Write-Host "📝 Presiona Ctrl+C para detener el servidor" -ForegroundColor Yellow
Write-Host ""

python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000

