# Waste Management Database Portal - Setup Script (Windows)

Write-Host "=== Waste Management Database Portal Setup ===" -ForegroundColor Green

if (-not (Test-Path "venv")) {
    Write-Host "Creating Python virtual environment..."
    python -m venv venv
}

Write-Host "Activating virtual environment..."
& .\venv\Scripts\Activate.ps1

Write-Host "Installing Python dependencies..."
pip install -r backend\requirements.txt

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created .env from .env.example"
}

Write-Host "Installing frontend dependencies..."
Push-Location frontend
npm install
Pop-Location

Write-Host ""
Write-Host "Setup complete. Next steps:" -ForegroundColor Yellow
Write-Host "  1. Review .env (USE_SQLITE=true for local dev without MySQL)"
Write-Host "  2. Migrate & seed:"
Write-Host "       cd backend"
Write-Host "       ..\venv\Scripts\python manage.py migrate"
Write-Host "       ..\venv\Scripts\python manage.py seed_data"
Write-Host "       ..\venv\Scripts\python manage.py seed_staff"
Write-Host "  3. Start servers:  .\scripts\start-dev.ps1"
Write-Host ""
Write-Host "  Portal:  http://localhost:5000" -ForegroundColor Cyan
Write-Host "  API:     http://localhost:5001/api/" -ForegroundColor Cyan
Write-Host ""
Write-Host "Or use Docker: docker-compose up --build" -ForegroundColor Cyan
