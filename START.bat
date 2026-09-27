@echo off
chcp 65001 >nul
title Chat em Tempo Real - Iniciando todos os servicos
setlocal EnableDelayedExpansion

echo ============================================
echo  INICIANDO CHAT EM TEMPO REAL - TODAS PORTAS
echo ============================================
echo.

REM Verifica se node_modules existe, se nao instala dependencias
if not exist "node_modules" (
    echo [0/5] Instalando dependencias...
    npm install
    echo.
)

REM Verifica Redis - tenta multiplos caminhos comuns no Windows
echo [1/5] Verificando Redis...
set REDIS_FOUND=0

REM Tenta redis-cli no PATH
redis-cli ping >nul 2>&1
if !errorlevel! equ 0 set REDIS_FOUND=1

REM Tenta caminhos comuns de instalacao do Redis no Windows
if !REDIS_FOUND! equ 0 (
    for %%P in (
        "C:\Program Files\Redis\redis-cli.exe"
        "C:\Program Files (x86)\Redis\redis-cli.exe"
        "C:\Redis\redis-cli.exe"
        "%LOCALAPPDATA%\Redis\redis-cli.exe"
        "%PROGRAMFILES%\Redis\redis-cli.exe"
    ) do (
        if exist "%%P" (
            "%%P" ping >nul 2>&1
            if !errorlevel! equ 0 set REDIS_FOUND=1
        )
    )
)

if !REDIS_FOUND! equ 0 (
    echo Redis nao encontrado. Tentando iniciar via 'redis-server'...
    start "Redis Server" cmd /k "redis-server"
    echo Aguardando Redis iniciar...
    timeout /t 4 >nul
) else (
    echo Redis ja esta rodando.
)

echo.
echo [2/5] Iniciando WebSocket Server - Porta 3000...
start "WS Server 3000" cmd /k "set PORT=3000 && node server.js"

echo.
echo [3/5] Iniciando WebSocket Server - Porta 3001...
start "WS Server 3001" cmd /k "set PORT=3001 && node server.js"

echo.
echo [4/5] Aguardando servidores WebSocket subirem...
timeout /t 3 >nul

echo.
echo [5/5] Iniciando Vite Dev Server (Frontend)...
start "Vite Frontend" cmd /k "npx vite"

echo.
echo ============================================
echo  TODOS OS SERVICOS INICIADOS!
echo ============================================
echo.
echo  WebSocket Server A: ws://localhost:3000
echo  WebSocket Server B: ws://localhost:3001
echo  Frontend (Vite):    http://localhost:5173
echo  Redis:              localhost:6379
echo.
echo  DICA: Abra http://localhost:5173 em DUAS abas do navegador
echo        para simular Alice (porta 3000) e Bob (porta 3001)
echo.
echo  Pressione qualquer tecla para fechar esta janela...
pause >nul