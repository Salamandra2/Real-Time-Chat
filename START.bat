@echo off
title Chat em Tempo Real - Iniciando servicos
setlocal EnableDelayedExpansion

echo ============================================
echo  INICIANDO CHAT EM TEMPO REAL
echo ============================================
echo.

REM Verifica se node_modules existe
if not exist "node_modules" (
    echo [0/7] Instalando dependencias...
    npm install
    echo.
)

REM Verifica se existe .env
if not exist ".env" (
    echo [0.5/7] Criando arquivo .env a partir do exemplo...
    copy ".env.example" ".env"
    echo.
)

REM Verifica Redis
echo [1/7] Verificando Redis...
set REDIS_FOUND=0

redis-cli ping
if !errorlevel! equ 0 set REDIS_FOUND=1

if !REDIS_FOUND! equ 0 (
    echo Redis nao encontrado. Iniciando redis-server...
    start "Redis Server" cmd /k "redis-server"
    timeout /t 4
    echo Redis iniciado.
) else (
    echo Redis ja esta rodando.
)

echo.
echo [2/7] Buildando frontend para producao...
npm run build
if !errorlevel! neq 0 (
    echo ERRO: Falha ao buildar o frontend.
    pause
    exit /b 1
)

echo.
echo [3/7] Iniciando WebSocket Server - Porta 3000...
start "WS Server 3000" cmd /k "set PORT=3000 && node server.js"

echo.
echo [4/7] Iniciando WebSocket Server - Porta 3001...
start "WS Server 3001" cmd /k "set PORT=3001 && node server.js"

echo.
echo [5/7] Aguardando servidores iniciarem...
timeout /t 3

echo.
echo [6/7] Servidor HTTP principal iniciado.
echo.
echo [7/7] Concluído!

echo ============================================
echo  SERVIDORES RODANDO
echo ============================================
echo.
echo  Servidor HTTP/WS:   http://localhost:3000
echo  Servidor HTTP/WS:   http://localhost:3001
echo  Redis:              localhost:6379
echo  Health check:       http://localhost:3000/health
echo.
echo  DICA: Abra http://localhost:3000 em DUAS abas do navegador
echo         para simular dois usuarios diferentes.
echo.
echo  Desenvolvimento: npm run dev
echo.
pause
