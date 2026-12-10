# Chat em Tempo Real - Iniciando servicos
Write-Host "============================================"
Write-Host "  INICIANDO CHAT EM TEMPO REAL"
Write-Host "============================================"
Write-Host ""

# Verifica se node_modules existe
if (-not (Test-Path "node_modules")) {
    Write-Host "[0/7] Instalando dependencias..."
    npm install
    Write-Host ""
}

# Verifica se existe .env, senao cria a partir do exemplo
if (-not (Test-Path ".env")) {
    Write-Host "[0.5/7] Criando arquivo .env a partir do exemplo..."
    Copy-Item ".env.example" ".env"
    Write-Host ""
}

# Verifica Redis
Write-Host "[1/7] Verificando Redis..."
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
    Write-Host "Redis nao encontrado. Iniciando redis-server..."
    Start-Process powershell -ArgumentList "-NoExit -Command `"`"redis-server`"`"" -WindowStyle Normal
    Start-Sleep -Seconds 4
    Write-Host "Redis iniciado."
} else {
    Write-Host "Redis ja esta rodando."
}

Write-Host ""
Write-Host "[2/7] Buildando frontend para producao..."
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERRO: Falha ao buildar o frontend."
    Read-Host "Pressione Enter para sair"
    exit 1
}

Write-Host ""
Write-Host "[3/7] Iniciando WebSocket Server - Porta 3000..."
Start-Process powershell -ArgumentList "-NoExit -Command `"`"set PORT=3000; node server.js`"`"" -WindowStyle Normal

Write-Host ""
Write-Host "[4/7] Iniciando WebSocket Server - Porta 3001..."
Start-Process powershell -ArgumentList "-NoExit -Command `"`"set PORT=3001; node server.js`"`"" -WindowStyle Normal

Write-Host ""
Write-Host "[5/7] Aguardando servidores iniciarem..."
Start-Sleep -Seconds 3

Write-Host ""
Write-Host "[6/7] Servidor HTTP principal iniciado."
Write-Host ""
Write-Host "[7/7] Concluído!"

Write-Host "============================================"
Write-Host "  SERVIDORES RODANDO"
Write-Host "============================================"
Write-Host ""
Write-Host "  Servidor HTTP/WS:   http://localhost:3000"
Write-Host "  Servidor HTTP/WS:   http://localhost:3001"
Write-Host "  Redis:              localhost:6379"
Write-Host "  Health check:       http://localhost:3000/health"
Write-Host ""
Write-Host "  DICA: Abra http://localhost:3000 em DUAS abas do navegador"
Write-Host "         para simular dois usuarios diferentes."
Write-Host ""
Write-Host "  Desenvolvimento: npm run dev"
Write-Host ""
Read-Host "Pressione Enter para fechar"
