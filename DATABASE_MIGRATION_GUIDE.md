# Database Migration Guide
**Zimbabwe ICT Portal - Complete Setup for New Windows Machine**
**Date:** 2025-10-06

---

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [PostgreSQL Installation](#postgresql-installation)
3. [Database Setup](#database-setup)
4. [Project Setup](#project-setup)
5. [Environment Configuration](#environment-configuration)
6. [Database Migration](#database-migration)
7. [Seed Data](#seed-data)
8. [Verification](#verification)
9. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software:
- ✅ **Node.js** (v18.0.0 or higher)
- ✅ **pnpm** (v8.0.0 or higher)
- ✅ **PostgreSQL** (v14.0 or higher)
- ✅ **Git** (for cloning the repository)
- ✅ **Code Editor** (VS Code recommended)

### Download Links:
```
Node.js: https://nodejs.org/en/download/
pnpm: npm install -g pnpm
PostgreSQL: https://www.postgresql.org/download/windows/
Git: https://git-scm.com/download/win
```

---

## PostgreSQL Installation

### Step 1: Download PostgreSQL

1. Visit: https://www.postgresql.org/download/windows/
2. Click "Download the installer"
3. Select PostgreSQL 16.x for Windows x86-64
4. Download the installer (approx. 300MB)

### Step 2: Install PostgreSQL

1. Run the installer as Administrator
2. Follow the installation wizard:
   - **Installation Directory**: `C:\Program Files\PostgreSQL\16`
   - **Data Directory**: `C:\Program Files\PostgreSQL\16\data`
   - **Port**: `5432` (default)
   - **Superuser Password**: Create a strong password (remember this!)
   - **Locale**: English, United States

3. **Components to Install**:
   - ✅ PostgreSQL Server
   - ✅ pgAdmin 4 (database management tool)
   - ✅ Stack Builder (optional)
   - ✅ Command Line Tools

4. Click "Next" through the wizard
5. Wait for installation to complete (may take 5-10 minutes)

### Step 3: Verify PostgreSQL Installation

```bash
# Open Command Prompt or PowerShell
psql --version

# Expected output:
# psql (PostgreSQL) 16.x
```

If the command is not recognized, add PostgreSQL to PATH:
1. Search "Environment Variables" in Windows
2. Edit "System variables" → "Path"
3. Add: `C:\Program Files\PostgreSQL\16\bin`
4. Restart terminal

---

## Database Setup

### Step 1: Open pgAdmin 4

1. Launch pgAdmin 4 from Start Menu
2. Enter your PostgreSQL master password
3. Connect to PostgreSQL 16 server

### Step 2: Create Database

**Option A: Using pgAdmin (GUI)**

1. Right-click "Databases" → "Create" → "Database"
2. **Database Name**: `zimbabwe_ict_portal`
3. **Owner**: `postgres`
4. **Encoding**: `UTF8`
5. **Collation**: `English_United States.1252`
6. Click "Save"

**Option B: Using Command Line**

```bash
# Open Command Prompt as Administrator
cd "C:\Program Files\PostgreSQL\16\bin"

# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE zimbabwe_ict_portal;

# Verify database was created
\l

# Exit psql
\q
```

### Step 3: Create Database User (Optional but Recommended)

```sql
-- In psql or pgAdmin Query Tool
CREATE USER ict_admin WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE zimbabwe_ict_portal TO ict_admin;
ALTER DATABASE zimbabwe_ict_portal OWNER TO ict_admin;
```

---

## Project Setup

### Step 1: Clone or Copy Project

**Option A: Clone from Git**
```bash
git clone <repository-url> zimbabwe-ict-portal
cd zimbabwe-ict-portal
```

**Option B: Copy Project Folder**
```bash
# Copy the entire project folder to:
C:\Users\<YourUsername>\Projects\zimbabwe-ict-portal
```

### Step 2: Install Dependencies

```bash
# Navigate to project directory
cd zimbabwe-ict-portal

# Install dependencies with pnpm
pnpm install

# Expected output:
# Dependencies installed successfully
# Time: ~2-5 minutes depending on internet speed
```

### Step 3: Verify Installation

```bash
# Check if all packages installed
pnpm list

# Check Next.js version
pnpm next --version
```

---

## Environment Configuration

### Step 1: Create Environment File

Create a new file named `.env.local` in the project root directory:

```bash
# In project root directory
copy env.template .env.local
```

### Step 2: Configure Environment Variables

Open `.env.local` in your code editor and update the following:

```env
# ============================================
# DATABASE CONFIGURATION
# ============================================
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/zimbabwe_ict_portal?schema=public"

# Replace YOUR_PASSWORD with your PostgreSQL password
# Example:
# DATABASE_URL="postgresql://postgres:admin123@localhost:5432/zimbabwe_ict_portal?schema=public"

# ============================================
# NEXTAUTH CONFIGURATION
# ============================================
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-random-secret-key-here-min-32-chars"

# Generate NEXTAUTH_SECRET using:
# node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# ============================================
# OPENAI CONFIGURATION (Optional)
# ============================================
OPENAI_API_KEY="sk-your-openai-api-key-here"
OPENAI_MODEL="gpt-3.5-turbo"

# Get API key from: https://platform.openai.com/api-keys
# If not set, AI chatbot will show fallback message

# ============================================
# ZOOM CONFIGURATION (Optional)
# ============================================
ZOOM_ACCOUNT_ID="your-zoom-account-id"
ZOOM_CLIENT_ID="your-zoom-client-id"
ZOOM_CLIENT_SECRET="your-zoom-client-secret"

# Get credentials from: https://marketplace.zoom.us/develop/create
# If not set, Zoom meeting features will be disabled

# ============================================
# UPLOAD CONFIGURATION (Optional)
# ============================================
NEXT_PUBLIC_UPLOAD_DIR="/uploads"
MAX_FILE_SIZE="10485760" # 10MB in bytes

# ============================================
# SECURITY CONFIGURATION
# ============================================
NODE_ENV="development"

# For production:
# NODE_ENV="production"
# NEXTAUTH_URL="https://your-domain.com"
```

### Step 3: Generate NEXTAUTH_SECRET

```bash
# Run in terminal (requires Node.js)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Copy the output and paste it as NEXTAUTH_SECRET value
```

### Step 4: Verify Environment Variables

```bash
# Check if .env.local exists
dir .env.local

# Verify DATABASE_URL format
# Should be: postgresql://username:password@host:port/database
```

---

## Database Migration

### Step 1: Generate Prisma Client

```bash
# Generate Prisma Client based on schema
npx prisma generate

# Expected output:
# ✔ Generated Prisma Client (v6.16.2)
```

### Step 2: Run Database Migrations

```bash
# Apply all migrations to create database tables
npx prisma migrate deploy

# Alternative (for development):
npx prisma migrate dev

# Expected output:
# Applying migration `20250924113032_new_migration`
# Applying migration `20250924131835_migration02`
# ... (all migrations)
# Database synchronized successfully
```

**What This Does:**
- ✅ Creates all database tables
- ✅ Sets up relationships and foreign keys
- ✅ Creates indexes for performance
- ✅ Applies all schema changes

**Tables Created (40+ total):**
```
✓ User
✓ Account (NextAuth)
✓ Session (NextAuth)
✓ VerificationToken
✓ Resource
✓ CourseModule
✓ StudentProfile
✓ Enrollment
✓ LearningProgress
✓ Achievement
✓ UserAchievement
✓ StudyGroup
✓ StudyGroupMember
✓ StudyGroupMeeting
✓ StudyGroupChatMessage
✓ LearningGoal
✓ UserNotification
✓ ResourceReview
✓ NewsPost
✓ ForumPost
✓ ForumReply
✓ ForumLike
✓ ForumReplyLike
✓ ZoomMeeting
✓ WebinarParticipant
✓ ChatConversation
✓ ChatMessage
✓ InnovationProject
✓ InnovationSubmission
✓ InnovationReview
```

### Step 3: Verify Migration Success

```bash
# Open Prisma Studio to view database
npx prisma studio

# This opens http://localhost:5555 in your browser
# You should see all tables (currently empty)
```

**Check in pgAdmin:**
1. Refresh database in pgAdmin
2. Expand `zimbabwe_ict_portal` → `Schemas` → `public` → `Tables`
3. Verify all tables are created

---

## Seed Data

### Step 1: Run Seed Script

```bash
# Populate database with sample data
npx prisma db seed

# Expected output:
# Running seed command...
# Seed completed with sample resources, news articles, forum posts, and webinars
```

### Step 2: Verify Seed Data

**Test Accounts Created:**
```
Admin Account:
  Email: admin@ict.gov.zw
  Password: admin123
  Role: ADMIN

Educator Account:
  Email: educator@ict.gov.zw
  Password: educator123
  Role: EDUCATOR

Student Account:
  Email: student@ict.gov.zw
  Password: student123
  Role: STUDENT
```

**Sample Data Included:**
- ✅ **3 User Accounts** (Admin, Educator, Student)
- ✅ **8 Learning Resources** (Videos, PDFs, Courses)
- ✅ **5 News Articles** (Featured & Regular)
- ✅ **5 Forum Posts** (Discussion topics)
- ✅ **3 Webinars** (Scheduled meetings)

### Step 3: Inspect Data in Prisma Studio

```bash
# Open Prisma Studio
npx prisma studio

# Navigate to each table to see seeded data:
# - User table: 3 users
# - Resource table: 8 resources
# - NewsPost table: 5 news articles
# - ForumPost table: 5 forum posts
# - ZoomMeeting table: 3 webinars
```

**Check in pgAdmin:**
```sql
-- Run queries to verify data
SELECT * FROM "User";
SELECT * FROM "Resource";
SELECT * FROM "NewsPost";
SELECT * FROM "ForumPost";
SELECT * FROM "ZoomMeeting";
```

---

## Verification

### Step 1: Start Development Server

```bash
# Start Next.js development server
pnpm dev

# Expected output:
# ▲ Next.js 14.2.16
# - Local:        http://localhost:3000
# - Network:      http://192.168.x.x:3000
# ✓ Ready in 3.2s
```

### Step 2: Test Application

1. **Open Browser**: Navigate to `http://localhost:3000`

2. **Test Login**:
   - Click "Sign In"
   - Use credentials: `admin@ict.gov.zw` / `admin123`
   - Should redirect to admin dashboard

3. **Verify Features**:
   - ✅ Dashboard loads successfully
   - ✅ News articles visible
   - ✅ Resources listed
   - ✅ Forum posts accessible
   - ✅ AI chatbot widget appears (bottom-right)

4. **Test Different Roles**:
   - Logout and login as: `educator@ict.gov.zw` / `educator123`
   - Logout and login as: `student@ict.gov.zw` / `student123`
   - Verify role-specific dashboards load

### Step 3: Database Connection Test

```bash
# In project directory, create test file
node -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.user.count().then(count => console.log('Users in database:', count)).finally(() => prisma.$disconnect())"

# Expected output:
# Users in database: 3
```

### Step 4: Check Application Health

Visit the following URLs to verify all features:

```
✓ Homepage:         http://localhost:3000
✓ Login:            http://localhost:3000/login
✓ Dashboard:        http://localhost:3000/dashboard
✓ News:             http://localhost:3000/news
✓ Resources:        http://localhost:3000/resources
✓ Forum:            http://localhost:3000/forum
✓ AI Assistant:     http://localhost:3000/ai-assistant
✓ Study Groups:     http://localhost:3000/study-groups
✓ Educator Panel:   http://localhost:3000/educator
✓ Admin Panel:      http://localhost:3000/admin
```

---

## Troubleshooting

### Issue 1: "DATABASE_URL not found"

**Symptom**: Error when running migrations
```
Error: DATABASE_URL environment variable is not set
```

**Solution**:
1. Verify `.env.local` file exists in project root
2. Check DATABASE_URL is correctly formatted
3. Restart terminal and try again
4. Use absolute path: `DATABASE_URL="postgresql://..."`

### Issue 2: "Connection refused to localhost:5432"

**Symptom**: Cannot connect to PostgreSQL
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution**:
1. Check if PostgreSQL is running:
   ```bash
   # Open Services (services.msc)
   # Find "postgresql-x64-16" service
   # Status should be "Running"
   ```
2. Verify port 5432 is correct in DATABASE_URL
3. Check firewall is not blocking PostgreSQL
4. Restart PostgreSQL service

### Issue 3: "Password authentication failed"

**Symptom**: Wrong password error
```
Error: password authentication failed for user "postgres"
```

**Solution**:
1. Verify password in DATABASE_URL matches PostgreSQL password
2. URL encode special characters in password:
   ```
   @ becomes %40
   # becomes %23
   & becomes %26
   ```
3. Reset PostgreSQL password if needed:
   ```bash
   # In psql as superuser
   ALTER USER postgres PASSWORD 'new_password';
   ```

### Issue 4: "Prisma migrate failed"

**Symptom**: Migration error
```
Error: Migration failed to apply
```

**Solution**:
1. Reset database (WARNING: Deletes all data):
   ```bash
   npx prisma migrate reset
   ```
2. Generate Prisma client again:
   ```bash
   npx prisma generate
   ```
3. Apply migrations:
   ```bash
   npx prisma migrate deploy
   ```

### Issue 5: "Port 3000 already in use"

**Symptom**: Cannot start dev server
```
Error: Port 3000 is already in use
```

**Solution**:
```bash
# Option 1: Kill process on port 3000
npx kill-port 3000

# Option 2: Use different port
pnpm dev -p 3001

# Option 3: Find and kill process manually
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Issue 6: "Module not found" Errors

**Symptom**: Import errors after installation
```
Error: Cannot find module '@prisma/client'
```

**Solution**:
```bash
# Reinstall dependencies
rm -rf node_modules
rm pnpm-lock.yaml
pnpm install

# Regenerate Prisma client
npx prisma generate
```

### Issue 7: "NEXTAUTH_SECRET is required"

**Symptom**: NextAuth error
```
Error: NEXTAUTH_SECRET environment variable is not set
```

**Solution**:
1. Generate secret:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```
2. Add to `.env.local`:
   ```env
   NEXTAUTH_SECRET="your-generated-secret-here"
   ```
3. Restart dev server

### Issue 8: Seed Script Fails

**Symptom**: Seed data not creating
```
Error: Seed command failed
```

**Solution**:
```bash
# Check if bcryptjs is installed
pnpm add bcryptjs

# Run seed manually
node prisma/seed.cjs

# Check for duplicate data errors (safe to ignore if data already exists)
```

---

## Quick Reference Commands

```bash
# Database Commands
npx prisma generate        # Generate Prisma Client
npx prisma migrate deploy  # Apply migrations
npx prisma migrate dev     # Create + apply migration (dev)
npx prisma db push         # Push schema changes (quick)
npx prisma db seed         # Run seed script
npx prisma studio          # Open database GUI
npx prisma migrate reset   # Reset database (deletes data!)

# Development Commands
pnpm install               # Install dependencies
pnpm dev                   # Start dev server
pnpm build                 # Build for production
pnpm start                 # Start production server
pnpm lint                  # Run ESLint

# Testing Commands
pnpm test                  # Run Jest tests
pnpm test:e2e              # Run Playwright E2E tests
npx tsc --noEmit           # Type check

# Database Inspection
psql -U postgres -d zimbabwe_ict_portal  # Connect to database
\dt                        # List all tables
\d "User"                  # Describe User table
SELECT COUNT(*) FROM "User";  # Count users
```

---

## Migration Checklist

Use this checklist to ensure complete migration:

### Pre-Migration
- [ ] Node.js 18+ installed
- [ ] pnpm installed globally
- [ ] PostgreSQL 14+ installed
- [ ] PostgreSQL service running
- [ ] pgAdmin installed (optional)

### Database Setup
- [ ] Database `zimbabwe_ict_portal` created
- [ ] Database user created (optional)
- [ ] Can connect to database via psql
- [ ] Can connect to database via pgAdmin

### Project Setup
- [ ] Project files copied/cloned
- [ ] Dependencies installed (`pnpm install`)
- [ ] `.env.local` file created
- [ ] DATABASE_URL configured correctly
- [ ] NEXTAUTH_SECRET generated
- [ ] Prisma Client generated

### Migration
- [ ] Migrations applied successfully
- [ ] All tables created (verify in pgAdmin)
- [ ] Seed data inserted
- [ ] 3 test users exist
- [ ] Sample resources created
- [ ] Sample news articles created

### Verification
- [ ] Dev server starts (`pnpm dev`)
- [ ] Homepage loads at localhost:3000
- [ ] Can login with test accounts
- [ ] Admin dashboard accessible
- [ ] Student dashboard accessible
- [ ] Educator dashboard accessible
- [ ] AI chatbot widget appears
- [ ] No console errors

### Production Ready
- [ ] Build succeeds (`pnpm build`)
- [ ] Type check passes (`npx tsc --noEmit`)
- [ ] All tests pass
- [ ] Environment variables set for production

---

## Next Steps

After successful migration:

1. **Customize Content**:
   - Add real learning resources
   - Create actual news articles
   - Set up real Zoom integration
   - Configure OpenAI API key

2. **Configure Production**:
   - Set up production database
   - Configure domain and SSL
   - Set environment to production
   - Enable error tracking (Sentry)

3. **User Management**:
   - Create admin accounts
   - Invite educators
   - Set up student registration
   - Configure email notifications

4. **Read Documentation**:
   - [SYSTEM_MANUAL.md](SYSTEM_MANUAL.md) - Complete user guide
   - [AI_CHATBOT_INTEGRATION_REPORT.md](AI_CHATBOT_INTEGRATION_REPORT.md) - AI features
   - [VALIDATION_COMPREHENSIVE_REPORT.md](VALIDATION_COMPREHENSIVE_REPORT.md) - Security

---

## Support

If you encounter issues not covered in this guide:

1. **Check Logs**:
   - Terminal output for error messages
   - Browser console (F12) for frontend errors
   - PostgreSQL logs in `C:\Program Files\PostgreSQL\16\data\log`

2. **Verify Setup**:
   - All prerequisites installed
   - Environment variables correct
   - PostgreSQL service running
   - Firewall not blocking connections

3. **Database Access**:
   - Can connect via psql
   - Can connect via pgAdmin
   - Database exists and is accessible
   - User has correct permissions

---

**Migration Guide Version:** 1.0
**Last Updated:** 2025-10-06
**Tested On:** Windows 10/11, PostgreSQL 16, Node.js 18+
