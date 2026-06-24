# VentureLens AI - Automated Setup and Start Script

Write-Host "🚀 Starting VentureLens AI Suite..." -ForegroundColor Cyan

# Check for Python
if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Python is not installed or not in PATH. Please install Python 3.10+." -ForegroundColor Red
    Exit
}

# Check for Node
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js/npm is not installed or not in PATH. Please install Node.js." -ForegroundColor Red
    Exit
}

# 1. Backend Setup
Write-Host "`n[1/3] Configuring Python Backend..." -ForegroundColor Blue
cd backend

if (-not (Test-Path venv)) {
    Write-Host "Creating python virtual environment..." -ForegroundColor Yellow
    python -m venv venv
}

Write-Host "Activating virtual environment & installing dependencies..." -ForegroundColor Yellow
& .\venv\Scripts\Activate.ps1
pip install -r requirements.txt
playwright install chromium

if (-not (Test-Path .env)) {
    Write-Host "Creating default .env file..." -ForegroundColor Yellow
    Copy-Item .env.example .env
    Write-Host "⚠️ Created backend/.env. Please open it and add your GOOGLE_API_KEY (and TAVILY_API_KEY)!" -ForegroundColor Red
}

# 2. Frontend Setup
Write-Host "`n[2/3] Configuring Next.js Frontend..." -ForegroundColor Blue
cd ../frontend

if (-not (Test-Path node_modules)) {
    Write-Host "Installing npm dependencies (this may take a minute)..." -ForegroundColor Yellow
    npm install
}

# 3. Launching Services
Write-Host "`n[3/3] Launching servers..." -ForegroundColor Green
Write-Host "FastAPI API will start at http://localhost:8000" -ForegroundColor Cyan
Write-Host "Next.js Frontend will start at http://localhost:3000" -ForegroundColor Cyan

# Launch FastAPI in a separate window
cd ../backend
Start-Process powershell -ArgumentList "-NoExit -Command & { .\venv\Scripts\Activate.ps1; uvicorn app.main:app --reload --port 8000 }"

# Launch Next.js in current shell
cd ../frontend
npm run dev
