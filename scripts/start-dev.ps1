# Start Waste Management Database Portal (local dev)
# Backend :5001  |  Frontend :5000

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

Write-Host "=== WMD Portal Dev Servers ===" -ForegroundColor Green

# Free port 5000 if a stale Vite instance is running
$port5000 = Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
if ($port5000) {
    $proc = Get-Process -Id $port5000.OwningProcess -ErrorAction SilentlyContinue
    if ($proc -and $proc.ProcessName -eq 'node') {
        Write-Host "Stopping stale Node process on port 5000 (PID $($port5000.OwningProcess))..."
        Stop-Process -Id $port5000.OwningProcess -Force
        Start-Sleep -Seconds 1
    }
}

Push-Location $root\backend

if (-not (Test-Path "..\venv\Scripts\python.exe")) {
    Write-Host "Run .\scripts\setup.ps1 first." -ForegroundColor Red
    Pop-Location
    exit 1
}

Write-Host "Running migrations and seeds..."
& ..\venv\Scripts\python manage.py migrate --noinput
& ..\venv\Scripts\python manage.py seed_data
& ..\venv\Scripts\python manage.py seed_staff
& ..\venv\Scripts\python manage.py seed_compliance

Write-Host "Starting Django API on http://127.0.0.1:5001 ..."
Start-Process -FilePath "..\venv\Scripts\python.exe" `
    -ArgumentList "manage.py", "runserver", "0.0.0.0:5001" `
    -WorkingDirectory $root\backend `
    -WindowStyle Normal

Pop-Location

Push-Location $root\frontend
Write-Host "Starting Vite frontend on http://127.0.0.1:5000 ..."
Start-Process -FilePath "cmd.exe" `
    -ArgumentList "/c", "npm run dev" `
    -WorkingDirectory $root\frontend `
    -WindowStyle Normal
Pop-Location

Write-Host ""
Write-Host "Servers starting in separate windows." -ForegroundColor Cyan
Write-Host "  Portal: http://localhost:5000"
Write-Host "  API:    http://localhost:5001/api/"
Write-Host "  Admin:  ecd.admin / admin123"
