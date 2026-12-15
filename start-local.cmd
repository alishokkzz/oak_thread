@echo off
setlocal
cd /d "%~dp0"
set "NODE=node.exe"
where.exe node.exe >nul 2>&1
if errorlevel 1 set "NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
"%NODE%" -v >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 22 or 24 with npm and reopen the terminal.
  pause
  exit /b 1
)
if not exist "node_modules\express\package.json" (
  echo Run npm.cmd ci in the project directory first.
  pause
  exit /b 1
)
if not exist ".env" (
  echo Copy .env.example to .env and fill in your PostgreSQL settings.
  pause
  exit /b 1
)
if /i "%~1"=="admin" (
  "%NODE%" database\make-admin.js "%~2"
  exit /b
)
"%NODE%" server.js
if errorlevel 1 pause
