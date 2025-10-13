@echo off
REM ============================================================
REM Zimbabwe ICT Portal - Windows Migration Setup (Batch Script)
REM ============================================================
REM 
REM ✅ EASY TO USE: Just DOUBLE-CLICK this file!
REM 
REM This batch file automatically sets up the entire Zimbabwe ICT
REM Portal on a new Windows machine by running the Node.js migration
REM script with proper error handling.
REM 
REM No need to type 'node' commands - this handles everything!
REM ============================================================

echo.
echo ============================================
echo   ZIMBABWE ICT PORTAL - MIGRATION SETUP
echo ============================================
echo.
echo This script will set up your project automatically.
echo Please wait while we check your system...
echo.

REM Check if Node.js is installed
echo [STEP 1/8] Checking prerequisites...
echo.

node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is NOT installed!
    echo.
    echo You need to install Node.js first.
    echo Download from: https://nodejs.org/
    echo.
    echo After installing, restart this script.
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js is installed
node --version
echo.

REM Check if pnpm is installed
echo [STEP 2/8] Checking pnpm...
pnpm --version >nul 2>&1
if errorlevel 1 (
    echo [WARNING] pnpm is NOT installed
    echo Installing pnpm globally...
    echo.
    call npm install -g pnpm
    if errorlevel 1 (
        echo [ERROR] Failed to install pnpm
        echo Please run manually: npm install -g pnpm
        pause
        exit /b 1
    )
)

echo [OK] pnpm is installed
pnpm --version
echo.

REM Check if PostgreSQL is installed
echo [STEP 3/8] Checking PostgreSQL...
psql --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] PostgreSQL is NOT installed!
    echo.
    echo You need to install PostgreSQL first.
    echo Download from: https://www.postgresql.org/download/windows/
    echo.
    echo After installing:
    echo 1. Create database: CREATE DATABASE zimbabwe_ict_portal;
    echo 2. Restart this script
    echo.
    pause
    exit /b 1
)

echo [OK] PostgreSQL is installed
psql --version
echo.

echo ============================================
echo [STEP 4/8] Running Automated Setup Script...
echo ============================================
echo.
echo This will:
echo - Install all dependencies
echo - Create .env.local file
echo - Generate Prisma Client
echo - Run database migrations
echo - Seed test data
echo.
echo Please wait (this may take 5-10 minutes)...
echo.

REM Run the main migration script
call node scripts\migrate-setup.js

if errorlevel 1 (
    echo.
    echo ============================================
    echo [ERROR] Setup script encountered an error!
    echo ============================================
    echo.
    echo Please check the error messages above.
    echo.
    echo Common issues:
    echo - Database not created (run: CREATE DATABASE zimbabwe_ict_portal)
    echo - PostgreSQL not running (check services.msc)
    echo - .env.local not configured (edit DATABASE_URL password)
    echo.
    echo See WINDOWS_MIGRATION_SETUP.md for troubleshooting.
    echo.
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

