$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Join-Path $root "backend"
$frontendDir = Join-Path $root "frontend"
$mlDir = Join-Path $root "ml-service"

function Assert-PathExists {
  param(
    [string]$Path,
    [string]$Message
  )

  if (-not (Test-Path -LiteralPath $Path)) {
    throw $Message
  }
}

Assert-PathExists $backendDir "Backend folder not found."
Assert-PathExists $frontendDir "Frontend folder not found."
Assert-PathExists $mlDir "ML service folder not found."

Assert-PathExists (Join-Path $backendDir "node_modules") "Backend dependencies are missing. Run 'cd backend; npm install' first."
Assert-PathExists (Join-Path $frontendDir "node_modules") "Frontend dependencies are missing. Run 'cd frontend; npm install' first."
Assert-PathExists (Join-Path $backendDir ".env") "Backend .env is missing."
Assert-PathExists (Join-Path $frontendDir ".env") "Frontend .env is missing."
Assert-PathExists (Join-Path $mlDir ".venv\\Scripts\\Activate.ps1") "ML virtual environment is missing. Run 'cd ml-service; python -m venv .venv' first."

$backendCmd = "Set-Location '$backendDir'; npm run dev"
$mlCmd = "Set-Location '$mlDir'; .\.venv\Scripts\Activate.ps1; uvicorn app:app --reload --port 8000"
$frontendCmd = "Set-Location '$frontendDir'; npm run dev"

Start-Process powershell.exe -ArgumentList "-NoExit", "-Command", $backendCmd
Start-Process powershell.exe -ArgumentList "-NoExit", "-Command", $mlCmd
Start-Process powershell.exe -ArgumentList "-NoExit", "-Command", $frontendCmd

Write-Host "Started backend, ML service, and frontend in separate PowerShell windows."
Write-Host "Frontend: http://localhost:5173"
Write-Host "Backend health: http://localhost:5000/api/health"
