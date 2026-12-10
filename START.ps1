# Real-Time Chat - Starting services
Write-Host "============================================"
Write-Host "  STARTING REAL-TIME CHAT"
Write-Host "============================================"
Write-Host ""

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "[0/7] Installing dependencies..."
    npm install
    Write-Host ""
}

# Check if .env exists, otherwise create from example
if (-not (Test-Path ".env")) {
    Write-Host "[0.5/7] Creating .env file from example..."
    Copy-Item ".env.example" ".env"
    Write-Host ""
}

# Check Redis
Write-Host "[1/7] Checking Redis..."
$redisFound = $false
try {
    $result = & "C:\Program Files\Redis\redis-cli.exe" ping 2>$null
    if ($result -eq "PONG") { $redisFound = $true }
} catch {}

if (-not $redisFound) {
    $redisPaths = @(
        "C:\Program Files\Redis\redis-cli.exe",
        "C:\Program Files (x86)\Redis\redis-cli.exe",
        "C:\Redis\redis-cli.exe",
        "$env:LOCALAPPDATA\Redis\redis-cli.exe"
    )
    foreach ($p in $redisPaths) {
        if (Test-Path $p) {
            try {
                $result = & $p ping 2>$null
                if ($result -eq "PONG") { $redisFound = $true; break }
            } catch {}
        }
    }
}

if (-not $redisFound) {
    Write-Host "Redis not found. Starting redis-server..."
    Start-Process powershell -ArgumentList "-NoExit -Command `"`"redis-server`"`"" -WindowStyle Normal
    Start-Sleep -Seconds 4
    Write-Host "Redis started."
} else {
    Write-Host "Redis is already running."
}

Write-Host ""
Write-Host "[2/7] Building frontend for production..."
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to build frontend."
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "[3/7] Starting WebSocket Server - Port 3000..."
Start-Process powershell -ArgumentList "-NoExit -Command `"`"set PORT=3000; node server.js`"`"" -WindowStyle Normal

Write-Host ""
Write-Host "[4/7] Starting WebSocket Server - Port 3001..."
Start-Process powershell -ArgumentList "-NoExit -Command `"`"set PORT=3001; node server.js`"`"" -WindowStyle Normal

Write-Host ""
Write-Host "[5/7] Waiting for servers to start..."
Start-Sleep -Seconds 3

Write-Host ""
Write-Host "[6/7] Main HTTP server started."
Write-Host ""
Write-Host "[7/7] Done!"

Write-Host "============================================"
Write-Host "  SERVERS RUNNING"
Write-Host "============================================"
Write-Host ""
Write-Host "  HTTP/WS Server:   http://localhost:3000"
Write-Host "  HTTP/WS Server:   http://localhost:3001"
Write-Host "  Redis:              localhost:6379"
Write-Host "  Health check:       http://localhost:3000/health"
Write-Host ""
Write-Host "  TIP: Open http://localhost:3000 in TWO browser tabs"
Write-Host "         to simulate two different users."
Write-Host ""
Write-Host "  Development: npm run dev"
Write-Host ""
Read-Host "Press Enter to close"
