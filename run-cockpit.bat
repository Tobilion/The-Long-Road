@echo off
setlocal enabledelayedexpansion
pushd "%~dp0"

title AI-OS Engineering Cockpit - Local Setup and Launcher

echo.
echo ========================================================================
echo   AI-OS Engineering Cockpit - Windows Setup ^& Launch Script
echo ========================================================================
echo   Project Folder: %CD%
echo.

:: 1. Verify Node.js and npm are installed
where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js was not found on PATH.
    echo         Download Node.js LTS ^(v20 or newer^) from https://nodejs.org/
    echo         Then double-click this script again.
    echo.
    pause
    popd
    exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
    echo [ERROR] npm was not found on PATH.
    echo         Reinstall Node.js LTS from https://nodejs.org/ and try again.
    echo.
    pause
    popd
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
for /f "tokens=*" %%v in ('npm -v') do set NPM_VER=%%v
echo [OK] Node.js !NODE_VER! ^| npm !NPM_VER!

:: 2. Create optional .env if missing (app runs 100% offline without a Gemini key)
if not exist ".env" (
    echo [INFO] Creating local .env file ^(optional Gemini key left blank for offline mode^)...
    (
        echo # Optional: add your Gemini API key if you want AI flashcard/mentor enrichment.
        echo # Leave empty to run 100%% offline with the built-in Socratic mentor and quiz banks.
        echo GEMINI_API_KEY=
        echo APP_URL=http://localhost:3000
    ) > ".env"
)

:: 3. Install dependencies if node_modules is missing or incomplete
if not exist "node_modules\.package-lock.json" (
    echo.
    echo [SETUP] Installing npm packages ^(first run may take 1-2 minutes^)...
    call npm install
    if errorlevel 1 (
        echo.
        echo [ERROR] npm install failed. Check your internet connection and retry.
        pause
        popd
        exit /b 1
    )
    echo [OK] Dependencies installed cleanly.
) else (
    echo [OK] Dependencies already present in node_modules.
)

:: 4. Launch browser automatically once localhost:3000 responds
echo.
echo [START] Booting server at http://localhost:3000 ...
echo         Your browser will open automatically once ready.
echo         Keep this window open while using the cockpit ^(Ctrl+C to stop^).
echo.

start "" /b powershell -NoProfile -Command "$u='http://localhost:3000/api/health'; for($i=0;$i -lt 45;$i++){ try{ $r=Invoke-WebRequest -Uri $u -UseBasicParsing -TimeoutSec 1; if($r.StatusCode -eq 200){ Start-Process 'http://localhost:3000'; break } } catch{} Start-Sleep -Milliseconds 500 }"

call npm run dev

echo.
echo [STOPPED] Server exited.
pause
popd
exit /b 0
