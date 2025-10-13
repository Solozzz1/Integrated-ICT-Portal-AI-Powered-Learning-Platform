# Zimbabwe ICT Portal - Windows Migration Setup Script
# PowerShell Script for One-Command Migration
# Usage: .\setup-migration.ps1

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  ZIMBABWE ICT PORTAL - MIGRATION SETUP   " -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Function to print colored messages
function Write-Success { param($msg) Write-Host "✓ $msg" -ForegroundColor Green }
function Write-Error { param($msg) Write-Host "✗ $msg" -ForegroundColor Red }
function Write-Info { param($msg) Write-Host "ℹ $msg" -ForegroundColor Blue }
function Write-Warning { param($msg) Write-Host "⚠ $msg" -ForegroundColor Yellow }

# Function to check if command exists
function Test-Command {
    param($cmdname)
    return [bool](Get-Command -Name $cmdname -ErrorAction SilentlyContinue)
}

# Step 1: Check Prerequisites
Write-Host "STEP 1: Checking Prerequisites..." -ForegroundColor Yellow
Write-Host ""

# Check Node.js
if (Test-Command node) {
    $nodeVersion = node --version
    Write-Success "Node.js installed: $nodeVersion"
}
else {
    Write-Error "Node.js is NOT installed"
    Write-Info "Download from: https://nodejs.org/"
    Write-Info "Required version: 18.0.0 or higher"
    exit 1
}

# Check pnpm
if (Test-Command pnpm) {
    $pnpmVersion = pnpm --version
    Write-Success "pnpm installed: v$pnpmVersion"
}
else {
    Write-Warning "pnpm is NOT installed"
    Write-Info "Installing pnpm globally..."
    npm install -g pnpm
    if ($LASTEXITCODE -eq 0) {
        Write-Success "pnpm installed successfully"
    }
    else {
        Write-Error "Failed to install pnpm"
        exit 1
    }
}

# Check PostgreSQL
if (Test-Command psql) {
    $psqlVersion = psql --version
    Write-Success "PostgreSQL installed: $psqlVersion"
}
else {
    Write-Error "PostgreSQL is NOT installed"
    Write-Info "Download from: https://www.postgresql.org/download/windows/"
    Write-Info "Required version: 14.0 or higher"
    exit 1
}

# Check PostgreSQL service
$pgService = Get-Service -Name "postgresql-x64-16" -ErrorAction SilentlyContinue
if ($pgService) {
    if ($pgService.Status -eq "Running") {
        Write-Success "PostgreSQL service is running"
    }
    else {
        Write-Warning "PostgreSQL service is NOT running"
        Write-Info "Starting PostgreSQL service..."
        Start-Service -Name "postgresql-x64-16"
        Write-Success "PostgreSQL service started"
    }
}
else {
    Write-Warning "PostgreSQL service not found (may have different name)"
    Write-Info "Check services.msc for PostgreSQL service"
}

Write-Host ""
Write-Success "All prerequisites check passed!"
Write-Host ""

# Step 2: Database Setup
Write-Host "STEP 2: Database Setup..." -ForegroundColor Yellow
Write-Host ""

Write-Info "Checking if database 'zimbabwe_ict_portal' exists..."
$dbCheck = psql -U postgres -lqt | Select-String -Pattern "zimbabwe_ict_portal"
if ($dbCheck) {
    Write-Success "Database 'zimbabwe_ict_portal' already exists"
}
else {
    Write-Warning "Database 'zimbabwe_ict_portal' does NOT exist"
    $createDb = Read-Host "Create database now? (y/n)"
    if ($createDb -eq "y" -or $createDb -eq "Y") {
        Write-Info "Creating database..."
        psql -U postgres -c "CREATE DATABASE zimbabwe_ict_portal;"
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Database created successfully"
        }
        else {
            Write-Error "Failed to create database"
            Write-Info "You may need to enter PostgreSQL password"
            Write-Info "Or create manually: CREATE DATABASE zimbabwe_ict_portal;"
        }
    }
    else {
        Write-Warning "Skipping database creation"
        Write-Info "Please create database manually and run this script again"
        exit 1
    }
}

Write-Host ""

# Step 3: Install Dependencies
Write-Host "STEP 3: Installing Dependencies..." -ForegroundColor Yellow
Write-Host ""

if (Test-Path "node_modules") {
    $reinstall = Read-Host "node_modules already exists. Reinstall? (y/n)"
    if ($reinstall -eq "y" -or $reinstall -eq "Y") {
        Write-Info "Removing old node_modules..."
        Remove-Item -Recurse -Force node_modules
    }
    else {
        Write-Info "Skipping dependency installation"
    }
}

if (-not (Test-Path "node_modules")) {
    Write-Info "Installing dependencies (this may take 2-5 minutes)..."
    pnpm install
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Dependencies installed successfully"
    }
    else {
        Write-Error "Failed to install dependencies"
        exit 1
    }
}

Write-Host ""

# Step 4: Environment Configuration
Write-Host "STEP 4: Environment Configuration..." -ForegroundColor Yellow
Write-Host ""

if (Test-Path ".env.local") {
    Write-Success ".env.local already exists"
    Write-Info "Current DATABASE_URL:"
    Get-Content .env.local | Select-String -Pattern "DATABASE_URL"
    Write-Host ""
    $recreate = Read-Host "Recreate .env.local? (y/n)"
    if ($recreate -eq "y" -or $recreate -eq "Y") {
        Remove-Item .env.local
    }
}

if (-not (Test-Path ".env.local")) {
    Write-Info "Creating .env.local file..."
    
    # Generate NEXTAUTH_SECRET
    $secret = [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
    
    $envContent = @"
# Database Configuration
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/zimbabwe_ict_portal?schema=public"

# NextAuth Configuration
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="$secret"

# OpenAI (Optional - for AI Assistant)
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-3.5-turbo"

# Zoom Integration (Optional - for Webinars)
ZOOM_ACCOUNT_ID=""
ZOOM_CLIENT_ID=""
ZOOM_CLIENT_SECRET=""

# Application Settings
NODE_ENV="development"
"@
    
    Set-Content -Path ".env.local" -Value $envContent
    Write-Success ".env.local created with secure NEXTAUTH_SECRET"
    Write-Host ""
    Write-Warning "IMPORTANT: Edit .env.local and update YOUR_PASSWORD with your PostgreSQL password"
    Write-Host ""
    
    # Prompt for password
    $updatePassword = Read-Host "Update password in .env.local now? (y/n)"
    if ($updatePassword -eq "y" -or $updatePassword -eq "Y") {
        $pgPassword = Read-Host "Enter PostgreSQL password" -AsSecureString
        $pgPasswordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
            [Runtime.InteropServices.Marshal]::SecureStringToBSTR($pgPassword)
        )
        
        $envContent = Get-Content .env.local -Raw
        $envContent = $envContent -replace "YOUR_PASSWORD", $pgPasswordPlain
        Set-Content -Path ".env.local" -Value $envContent
        Write-Success "Password updated in .env.local"
    }
    else {
        Write-Warning "Please manually edit .env.local and update the password"
        Write-Info "Press any key after updating .env.local to continue..."
        $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    }
}

Write-Host ""

# Step 5: Generate Prisma Client
Write-Host "STEP 5: Generating Prisma Client..." -ForegroundColor Yellow
Write-Host ""

Write-Info "Generating Prisma Client..."
npx prisma generate
if ($LASTEXITCODE -eq 0) {
    Write-Success "Prisma Client generated successfully"
}
else {
    Write-Error "Failed to generate Prisma Client"
    exit 1
}

Write-Host ""

# Step 6: Run Migrations
Write-Host "STEP 6: Running Database Migrations..." -ForegroundColor Yellow
Write-Host ""

Write-Info "Applying all migrations..."
npx prisma migrate deploy
if ($LASTEXITCODE -eq 0) {
    Write-Success "All migrations applied successfully"
    Write-Success "40+ tables created with indexes and relationships"
}
else {
    Write-Error "Migration failed"
    Write-Info "Check DATABASE_URL in .env.local"
    Write-Info "Ensure PostgreSQL is running and database exists"
    exit 1
}

Write-Host ""

# Step 7: Seed Database
Write-Host "STEP 7: Seeding Database..." -ForegroundColor Yellow
Write-Host ""

$seed = Read-Host "Seed database with sample data? (y/n)"
if ($seed -eq "y" -or $seed -eq "Y") {
    Write-Info "Seeding database..."
    npx prisma db seed
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Database seeded successfully"
        Write-Host ""
        Write-Info "Test accounts created:"
        Write-Host "  Admin:    admin@ict.gov.zw / admin123" -ForegroundColor Cyan
        Write-Host "  Educator: educator@ict.gov.zw / educator123" -ForegroundColor Cyan
        Write-Host "  Student:  student@ict.gov.zw / student123" -ForegroundColor Cyan
        Write-Host ""
        Write-Success "Sample data created:"
        Write-Host "  - 8 learning resources"
        Write-Host "  - 5 news articles"
        Write-Host "  - 5 forum posts"
        Write-Host "  - 3 webinars"
    }
    else {
        Write-Error "Seeding failed"
        Write-Warning "You can run manually later: npx prisma db seed"
    }
}

Write-Host ""

# Step 8: Verification
Write-Host "STEP 8: Final Verification..." -ForegroundColor Yellow
Write-Host ""

# Check critical files
$checks = @(
    @{Name = ".env.local"; Path = ".env.local" },
    @{Name = "node_modules"; Path = "node_modules" },
    @{Name = "Prisma Client"; Path = "node_modules\@prisma\client" }
)

$allPassed = $true
foreach ($check in $checks) {
    if (Test-Path $check.Path) {
        Write-Success "$($check.Name) - OK"
    }
    else {
        Write-Error "$($check.Name) - MISSING"
        $allPassed = $false
    }
}

Write-Host ""

if ($allPassed) {
    Write-Success "All verification checks passed!"
}
else {
    Write-Warning "Some verification checks failed"
}

Write-Host ""

# Step 9: Next Steps
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "         MIGRATION SETUP COMPLETE!         " -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

Write-Info "NEXT STEPS:"
Write-Host ""
Write-Host "1. Start the development server:" -ForegroundColor Yellow
Write-Host "   pnpm dev" -ForegroundColor Cyan
Write-Host ""
Write-Host "2. Open your browser:" -ForegroundColor Yellow
Write-Host "   http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "3. Login with test account:" -ForegroundColor Yellow
Write-Host "   Email: admin@ict.gov.zw" -ForegroundColor Cyan
Write-Host "   Password: admin123" -ForegroundColor Cyan
Write-Host ""
Write-Host "4. Explore the system:" -ForegroundColor Yellow
Write-Host "   - Admin dashboard: /admin" -ForegroundColor White
Write-Host "   - Resources: /resources" -ForegroundColor White
Write-Host "   - News: /news" -ForegroundColor White
Write-Host "   - Forum: /forum" -ForegroundColor White
Write-Host "   - AI Assistant: Click chat icon" -ForegroundColor White
Write-Host ""
Write-Host "5. Optional: Configure AI & Zoom" -ForegroundColor Yellow
Write-Host "   - Add OPENAI_API_KEY to .env.local" -ForegroundColor White
Write-Host "   - Add ZOOM credentials to .env.local" -ForegroundColor White
Write-Host ""

Write-Host "FOR HELP:" -ForegroundColor Cyan
Write-Host "  - WINDOWS_MIGRATION_SETUP.md - Complete guide"
Write-Host "  - MIGRATION_QUICK_REFERENCE.md - Quick reference"
Write-Host "  - SYSTEM_MANUAL.md - User manual"
Write-Host ""

$startDev = Read-Host "Start development server now? (y/n)"
if ($startDev -eq "y" -or $startDev -eq "Y") {
    Write-Info "Starting development server..."
    Write-Host ""
    pnpm dev
}
else {
    Write-Info "Setup complete! Run 'pnpm dev' to start the server"
}

Write-Host ""
Write-Host "🎉 ENJOY USING ZIMBABWE ICT PORTAL! 🇿🇼" -ForegroundColor Green
Write-Host ""

