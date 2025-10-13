@echo off
REM Zimbabwe ICT Portal - Windows Migration Setup (Batch Script)
REM Simple batch file alternative to PowerShell script
REM Usage: Double-click this file or run: setup-migration.bat

echo ============================================
echo   ZIMBABWE ICT PORTAL - MIGRATION SETUP
echo ============================================
echo.

REM Check if Node.js is installed
echo Checking prerequisites...
echo.

node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is NOT installed
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js is installed
node --version

REM Check if pnpm is installed
pnpm --version >nul 2>&1
if errorlevel 1 (
    echo [WARNING] pnpm is NOT installed
    echo Installing pnpm globally...
    npm install -g pnpm
)

echo [OK] pnpm is installed
pnpm --version

REM Check if PostgreSQL is installed
psql --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] PostgreSQL is NOT installed
    echo Download from: https://www.postgresql.org/download/windows/
    pause
    exit /b 1
)

echo [OK] PostgreSQL is installed
psql --version

echo.
echo ============================================
echo   Running Automated Setup Script...
echo ============================================
echo.

REM Run the main migration script
node scripts/migrate-setup.js

if errorlevel 1 (
    echo.
    echo [ERROR] Setup script failed!
    echo Please check the error messages above.
    pause
    exit /b 1
)

echo.
echo ============================================
echo        MIGRATION SETUP COMPLETE!
echo ============================================
echo.

echo Next steps:
echo 1. Start the development server: pnpm dev
echo 2. Open browser: http://localhost:3000
echo 3. Login: admin@ict.gov.zw / admin123
echo.

set /p STARTDEV="Start development server now? (Y/N): "
if /i "%STARTDEV%"=="Y" (
    echo.
    echo Starting development server...
    echo Press Ctrl+C to stop the server when done.
    echo.
    pnpm dev
) else (
    echo.
    echo Setup complete! Run 'pnpm dev' when ready to start.
)

pause

