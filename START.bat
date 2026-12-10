@echo off
title Real-Time Chat - Starting services
setlocal EnableDelayedExpansion

echo ============================================
echo  STARTING REAL-TIME CHAT
echo ============================================
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo [0/7] Installing dependencies...
    npm install
    echo.
)

REM Check if .env exists, otherwise create from example
if not exist ".env" (
    echo [0.5/7] Creating .env file from example...
    copy ".env.example" ".env"
    echo.
)

REM Check Redis
echo [1/7] Checking Redis...
set REDIS_FOUND=0

redis-cli ping
if !errorlevel! equ 0 set REDIS_FOUND=1

if !REDIS_FOUND! equ 0 (
    echo Redis not found. Starting redis-server...
    start "Redis Server" cmd /k "redis-server"
    timeout /t 4
    echo Redis started.
) else (
    echo Redis is already running.
)

echo.
echo [2/7] Building frontend for production...
npm run build
if !errorlevel! neq 0 (
    echo ERROR: Failed to build frontend.
    pause
    exit /b 1
)

echo.
echo [3/7] Starting WebSocket Server - Port 3000...
start "WS Server 3000" cmd /k "set PORT=3000 && node server.js"

echo.
echo [4/7] Starting WebSocket Server - Port 3001...
start "WS Server 3001" cmd /k "set PORT=3001 && node server.js"

echo.
echo [5/7] Waiting for servers to start...
timeout /t 3

echo.
echo [6/7] Main HTTP server started.
echo.
echo [7/7] Done!

echo ============================================
echo  SERVERS RUNNING
echo ============================================
echo.
echo  HTTP/WS Server:   http://localhost:3000
echo  HTTP/WS Server:   http://localhost:3001
echo  Redis:              localhost:6379
echo  Health check:       http://localhost:3000/health
echo.
echo  TIP: Open http://localhost:3000 in TWO browser tabs
echo        to simulate two different users.
echo.
echo  Development: npm run dev
echo.
pause
