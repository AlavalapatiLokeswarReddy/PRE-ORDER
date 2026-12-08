param(
    [ValidateRange(30, 300)]
    [int]$BackendStartupTimeoutSeconds = 120
)

$ErrorActionPreference = 'Stop'
$backendDir = Join-Path $PSScriptRoot 'backend'
$frontendDir = Join-Path $PSScriptRoot 'frontend'

foreach ($commandName in @('java', 'node', 'npm')) {
    if (-not (Get-Command $commandName -ErrorAction SilentlyContinue)) {
        throw "Required command '$commandName' was not found. Install it and reopen PowerShell."
    }
}

$mvnCmd = Join-Path $env:USERPROFILE 'maven\bin\mvn.cmd'
if (-not (Test-Path -LiteralPath $mvnCmd)) {
    $mavenCommand = Get-Command mvn -ErrorAction SilentlyContinue
    if (-not $mavenCommand) {
        throw 'Maven was not found. Install Maven or add mvn to PATH.'
    }
    $mvnCmd = $mavenCommand.Source
}

Write-Host '==========================================' -ForegroundColor Cyan
Write-Host '   Starting Eat & Go (Backend + Frontend)  ' -ForegroundColor Cyan
Write-Host '==========================================' -ForegroundColor Cyan
function Find-FreePort([int]$firstPort, [int]$lastPort) {
    foreach ($port in $firstPort..$lastPort) {
        $listener = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue |
            Select-Object -First 1
        if (-not $listener) {
            return $port
        }
    }
    return $null
}

$backendPort = Find-FreePort 8080 8090
$frontendPort = Find-FreePort 3000 3010
if (-not $backendPort) {
    throw 'No free backend port was found between 8080 and 8090. Close an old app server and try again.'
}
if (-not $frontendPort) {
    throw 'No free frontend port was found between 3000 and 3010. Close an old frontend server and try again.'
}
if ($backendPort -ne 8080 -or $frontendPort -ne 3000) {
    Write-Host "Existing apps occupy one or both default ports. Using backend $backendPort and frontend $frontendPort instead." -ForegroundColor Yellow
}

Write-Host "`n[1/2] Starting Spring Boot with the in-memory H2 dev profile on port $backendPort..." -ForegroundColor Green
$backendCommand = "`$env:SERVER_PORT = '$backendPort'; & '$mvnCmd' spring-boot:run '-Dspring-boot.run.profiles=dev'"
$backendProcess = Start-Process -FilePath 'powershell.exe' `
    -ArgumentList @('-NoExit', '-ExecutionPolicy', 'Bypass', '-Command', $backendCommand) `
    -WorkingDirectory $backendDir `
    -PassThru

Write-Host "Waiting up to $BackendStartupTimeoutSeconds seconds for the backend API..." -ForegroundColor Yellow
$backendReady = $false
for ($attempt = 0; $attempt -lt $BackendStartupTimeoutSeconds; $attempt++) {
    try {
        $response = Invoke-WebRequest -Uri "http://127.0.0.1:$backendPort/api/restaurants" -UseBasicParsing -TimeoutSec 3
        if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 300) {
            $backendReady = $true
            break
        }
    } catch {
        # Spring Boot may need several seconds to start and initialize the database.
    }
    Start-Sleep -Seconds 1
}

if (-not $backendReady) {
    Write-Warning "Backend did not become ready. Check the backend PowerShell window (PID $($backendProcess.Id)) for the first startup error."
    exit 1
}

Write-Host "Backend API is ready on http://127.0.0.1:$backendPort." -ForegroundColor Green

Write-Host "`n[2/2] Starting Vite frontend on port $frontendPort..." -ForegroundColor Green
$frontendCommand = "`$env:EATGO_API_TARGET = 'http://127.0.0.1:$backendPort'; `$env:EATGO_FRONTEND_PORT = '$frontendPort'; Set-Location -LiteralPath '$frontendDir'; npm run dev"
$frontendProcess = Start-Process -FilePath 'powershell.exe' `
    -ArgumentList @('-NoExit', '-ExecutionPolicy', 'Bypass', '-Command', $frontendCommand) `
    -WorkingDirectory $frontendDir `
    -PassThru

$frontendUrl = "http://127.0.0.1:$frontendPort"
$frontendReady = $false
for ($attempt = 0; $attempt -lt 30; $attempt++) {
    try {
        $response = Invoke-WebRequest -Uri "$frontendUrl/" -UseBasicParsing -TimeoutSec 2
        if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 300) {
            $frontendReady = $true
            break
        }
    } catch {
        # Vite may need a moment to start.
    }
    Start-Sleep -Seconds 1
}

if ($frontendReady) {
    Write-Host "`nEat & Go is ready. Opening $frontendUrl" -ForegroundColor Cyan
    Start-Process -FilePath $frontendUrl
} else {
    Write-Warning "Frontend did not respond yet. Check the frontend PowerShell window (PID $($frontendProcess.Id))."
    Write-Host "When Vite is ready, open $frontendUrl"
}

Write-Host "- Frontend UI: $frontendUrl"
Write-Host "- Backend API: http://127.0.0.1:$backendPort"
Write-Host '- Backend window PID: ' $backendProcess.Id
Write-Host '- Frontend window PID: ' $frontendProcess.Id
Write-Host 'Keep both PowerShell windows open while using the app.' -ForegroundColor Yellow
