# Zimbabwe ICT Portal - Windows Machine Migration Guide
**Complete Setup for Seamless Migration**
**Last Updated:** October 13, 2025

---

## 📋 Table of Contents
1. [Quick Overview](#quick-overview)
2. [Required Files & Scripts](#required-files--scripts)
3. [Step-by-Step Migration Process](#step-by-step-migration-process)
4. [Automated Setup (Recommended)](#automated-setup-recommended)
5. [Manual Setup (Alternative)](#manual-setup-alternative)
6. [Verification & Testing](#verification--testing)
7. [Troubleshooting](#troubleshooting)

---

## 🚀 Quick Overview

### Migration Time Estimate
- **Automated Setup:** 20-30 minutes
- **Manual Setup:** 40-60 minutes

### What Gets Set Up
✅ All database tables (40+ tables)
✅ Database indexes and relationships
✅ Test user accounts (Admin, Educator, Student)
✅ Sample data (Resources, News, Forum posts, Webinars)
✅ Environment configuration
✅ All dependencies
✅ Complete system functionality

---

## 📦 Required Files & Scripts

### Critical Files to Copy
```
✅ MUST COPY TO NEW MACHINE:
- All project files and folders
- prisma/schema.prisma (Database schema)
- prisma/migrations/ (All 12 migration files)
- prisma/seed.cjs (Seed data)
- scripts/migrate-setup.js (Automated setup)
- scripts/setup-env.js (Environment setup)
- package.json (Dependencies and scripts)
- pnpm-lock.yaml (Lock file for exact versions)

❌ DO NOT COPY:
- node_modules/ (will be reinstalled)
- .next/ (build artifacts)
- .env.local (machine-specific, will be created)
```

### Key Setup Scripts

#### 1. **Primary Migration Script**
```bash
scripts/migrate-setup.js
```
**Purpose:** Automated setup - handles everything in one go
**Features:**
- Checks prerequisites (Node.js, pnpm, PostgreSQL)
- Installs dependencies
- Creates .env.local file
- Generates Prisma Client
- Runs all migrations
- Seeds database
- Verifies setup

#### 2. **Environment Setup**
```bash
scripts/setup-env.js
```
**Purpose:** Creates .env.local with proper configuration
**Features:**
- Generates secure NEXTAUTH_SECRET
- Creates template with all required variables
- Sets up database URL template

#### 3. **Database Verification**
```bash
scripts/verify-db-config.js
scripts/test-db-connection.js
```
**Purpose:** Validates database configuration and connectivity
**Features:**
- Verifies Prisma schema settings
- Tests database connection
- Checks environment variables

#### 4. **Test Account Setup**
```bash
scripts/setup-test-accounts.js
```
**Purpose:** Creates test user accounts
**Features:**
- Creates Admin, Educator, Student accounts
- Sets up initial permissions

---

## 🎯 Step-by-Step Migration Process

### Phase 1: Prerequisites (One-Time Setup)

#### 1.1 Install Node.js
```bash
# Download from: https://nodejs.org/
# Version Required: 18.0.0 or higher
# Verify installation:
node --version
# Expected: v18.x.x or higher
```

#### 1.2 Install pnpm
```powershell
# Open PowerShell as Administrator
npm install -g pnpm

# Verify installation:
pnpm --version
# Expected: 8.x.x or higher
```

#### 1.3 Install PostgreSQL
```bash
# Download from: https://www.postgresql.org/download/windows/
# Version Required: 14.0 or higher
# Recommended: PostgreSQL 16

Installation Settings:
- Port: 5432 (default)
- Password: Choose and REMEMBER it
- Components: PostgreSQL Server, pgAdmin 4, Command Line Tools

# Verify installation:
psql --version
# Expected: psql (PostgreSQL) 16.x

# Check service is running:
# Open services.msc → Find "postgresql-x64-16" → Should be "Running"
```

#### 1.4 Create Database
```powershell
# Option A: Using pgAdmin 4 (Recommended)
1. Open pgAdmin 4
2. Connect to PostgreSQL 16 server
3. Right-click "Databases" → Create → Database
4. Name: zimbabwe_ict_portal
5. Owner: postgres
6. Encoding: UTF8
7. Click Save

# Option B: Using Command Line
psql -U postgres
CREATE DATABASE zimbabwe_ict_portal;
\l  # Verify database exists
\q  # Exit
```

---

### Phase 2: Project Setup

#### 2.1 Copy Project Files
```powershell
# Copy entire project folder to new machine
# Example location:
C:\Users\YourUsername\Projects\Jeffries

# Navigate to project:
cd "C:\Users\YourUsername\Projects\Jeffries"
```

#### 2.2 Verify Files Copied
```powershell
# Check critical files exist:
dir prisma\schema.prisma
dir prisma\migrations
dir scripts\migrate-setup.js
dir package.json

# All should exist without errors
```

---

## ⚡ Automated Setup (Recommended)

### Single Command Migration

```powershell
# Navigate to project directory
cd "C:\Users\YourUsername\Projects\Jeffries"

# Run automated setup script
node scripts/migrate-setup.js
```

### What The Script Does

**Step 0: Checks Prerequisites**
- ✅ Verifies Node.js installed
- ✅ Verifies pnpm installed
- ✅ Verifies PostgreSQL installed
- ✅ Verifies Git installed

**Step 1: Installs Dependencies**
- ✅ Runs `pnpm install`
- ✅ Creates `node_modules/` folder
- ✅ Takes 2-5 minutes

**Step 2: Creates .env.local**
- ✅ Generates secure NEXTAUTH_SECRET
- ✅ Creates database URL template
- ✅ **PAUSES for you to edit password**

**Step 3: Tests Database Connection**
- ✅ Validates connection settings
- ✅ Confirms database exists

**Step 4: Runs Migrations**
- ✅ Generates Prisma Client
- ✅ Applies all 12 migrations
- ✅ Creates 40+ tables with indexes

**Step 5: Seeds Database**
- ✅ Creates 3 test accounts
- ✅ Adds 8 sample resources
- ✅ Adds 5 news articles
- ✅ Adds 5 forum posts
- ✅ Adds 3 webinars

**Step 6: Final Verification**
- ✅ Checks all files created
- ✅ Verifies Prisma Client
- ✅ Confirms dependencies

### After Automated Setup

```powershell
# Edit .env.local (when script pauses or after first run)
# Change this line:
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/zimbabwe_ict_portal?schema=public"

# To this (with your actual password):
DATABASE_URL="postgresql://postgres:your_actual_password@localhost:5432/zimbabwe_ict_portal?schema=public"

# Save file and run script again if needed:
node scripts/migrate-setup.js

# Start development server:
pnpm dev

# Open browser:
http://localhost:3000

# Login with:
Email: admin@ict.gov.zw
Password: admin123
```

---

## 🔧 Manual Setup (Alternative)

If you prefer manual control or automated script fails:

### Step 1: Install Dependencies
```powershell
pnpm install
# Wait 2-5 minutes for completion
```

### Step 2: Create Environment File
```powershell
# Run environment setup script
node scripts/setup-env.js

# OR manually create .env.local with this content:
```

```env
# Database Configuration
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/zimbabwe_ict_portal?schema=public"

# NextAuth Configuration
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-using-command-below"

# OpenAI (Optional - for AI Assistant)
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-3.5-turbo"

# Zoom Integration (Optional - for Webinars)
ZOOM_ACCOUNT_ID=""
ZOOM_CLIENT_ID=""
ZOOM_CLIENT_SECRET=""

# Application Settings
NODE_ENV="development"
```

### Step 3: Generate NEXTAUTH_SECRET
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
# Copy output and paste into NEXTAUTH_SECRET in .env.local
```

### Step 4: Update Database Password
```powershell
# Edit .env.local
# Replace YOUR_PASSWORD with your actual PostgreSQL password
```

### Step 5: Generate Prisma Client
```powershell
npx prisma generate
# Expected: "✔ Generated Prisma Client"
```

### Step 6: Run Database Migrations
```powershell
npx prisma migrate deploy

# This applies 12 migrations:
# ✅ 20250923174151_init
# ✅ 20250924113032_new_migration
# ✅ 20250924131835_migration02
# ✅ 20250924223056_add_news_tags_and_analytics
# ✅ 20250924223448_add_chat_conversations
# ✅ 20250927075652_add_excerpt_to_news
# ✅ 20250927090334_add_innovation_lab
# ✅ 20250930090547_add_zoommeeting_columns
# ✅ 20251004163802_add_study_group_chat
# ✅ 20251010190037_add_comments
# ✅ 20251011104005_add_resource_likes_connections
# ✅ 20251013081800_add_deleted_at_to_resource
```

### Step 7: Seed Database
```powershell
npx prisma db seed

# Creates:
# ✅ 3 test accounts (Admin, Educator, Student)
# ✅ 8 learning resources
# ✅ 5 news articles
# ✅ 5 forum posts
# ✅ 3 webinars
```

### Step 8: Start Development Server
```powershell
pnpm dev

# Expected output:
# ▲ Next.js 14.2.16
# - Local: http://localhost:3000
# ✓ Ready in X.Xs
```

---

## ✅ Verification & Testing

### Database Verification

#### Check Tables Created
```powershell
# Option 1: Prisma Studio (Visual)
npx prisma studio
# Opens browser at http://localhost:5555
# Should see 40+ tables in sidebar

# Option 2: pgAdmin 4
# Open pgAdmin → zimbabwe_ict_portal → Schemas → public → Tables
# Count should be 40+

# Option 3: Command Line
psql -U postgres -d zimbabwe_ict_portal
\dt  # List all tables
SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public';
# Should return 40+
\q  # Exit
```

#### Check Seed Data
```powershell
# Open Prisma Studio
npx prisma studio

# Verify:
# - User table: 3 records
# - Resource table: 8 records
# - NewsPost table: 5 records
# - ForumPost table: 5 records
# - ZoomMeeting table: 3 records
```

### Application Testing

#### 1. Test Homepage
```
✅ Open: http://localhost:3000
✅ Homepage loads without errors
✅ Navigation menu visible
✅ Footer visible
✅ No console errors (F12)
```

#### 2. Test Login - Admin
```
✅ Navigate to: http://localhost:3000/login
✅ Email: admin@ict.gov.zw
✅ Password: admin123
✅ Click Sign In
✅ Redirects to /admin dashboard
✅ User name displayed in header
```

#### 3. Test Login - Educator
```
✅ Logout current user
✅ Email: educator@ict.gov.zw
✅ Password: educator123
✅ Redirects to /educator dashboard
✅ Can access resource upload
```

#### 4. Test Login - Student
```
✅ Logout current user
✅ Email: student@ict.gov.zw
✅ Password: student123
✅ Redirects to /dashboard
✅ Can view learning resources
```

#### 5. Test Core Features
```
✅ Resources: http://localhost:3000/resources
   - Should show 8 sample resources

✅ News: http://localhost:3000/news
   - Should show 5 news articles

✅ Forum: http://localhost:3000/forum
   - Should show 5 discussion topics

✅ Study Groups: http://localhost:3000/study-groups
   - Page loads correctly

✅ AI Assistant: Click chat icon (bottom-right)
   - Widget opens (may show "Configure OpenAI" if no API key)

✅ Webinars: http://localhost:3000/webinars
   - Should show 3 scheduled webinars
```

### Database Connection Test Script
```powershell
# Run connection test
node scripts/test-db-connection.js

# Expected output:
# ✅ Database connection successful!
# ✅ Database version: PostgreSQL 16.x
# ✅ Current database: zimbabwe_ict_portal
```

### Configuration Verification Script
```powershell
# Run configuration check
node scripts/verify-db-config.js

# Expected output:
# ✅ Database Provider: PostgreSQL
# ✅ Database URL: Uses environment variable
# ✅ .env.local file exists
# ✅ DATABASE_URL is configured
# ✅ NEXTAUTH_SECRET is configured
```

---

## 🔧 Troubleshooting

### Issue 1: "Command 'pnpm' not recognized"

**Cause:** pnpm not installed or not in PATH

**Solution:**
```powershell
# Install pnpm globally
npm install -g pnpm

# Verify installation
pnpm --version

# If still not working, restart terminal
```

### Issue 2: "psql: command not found"

**Cause:** PostgreSQL bin directory not in PATH

**Solution:**
```powershell
# Add to PATH manually:
1. Search "Environment Variables" in Windows
2. Edit "System variables" → "Path"
3. Add: C:\Program Files\PostgreSQL\16\bin
4. Click OK
5. Restart terminal
6. Test: psql --version
```

### Issue 3: "Database connection failed"

**Cause:** PostgreSQL not running or wrong credentials

**Solution:**
```powershell
# Check PostgreSQL service
services.msc
# Find "postgresql-x64-16" → Should be "Running"
# If not, right-click → Start

# Test connection manually
psql -U postgres -d zimbabwe_ict_portal
# If this works, check .env.local DATABASE_URL

# Common issues:
# - Wrong password in DATABASE_URL
# - Database name misspelled
# - Port incorrect (should be 5432)
# - Special characters in password not URL-encoded
```

### Issue 4: "Password authentication failed"

**Cause:** Password in .env.local doesn't match PostgreSQL password

**Solution:**
```powershell
# Verify password in .env.local
# Format: DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5432/zimbabwe_ict_portal?schema=public"

# If password has special characters, URL encode them:
# @ → %40
# # → %23
# & → %26
# % → %25
# ! → %21

# Example:
# Password: Pass@123
# Encoded: Pass%40123
# DATABASE_URL="postgresql://postgres:Pass%40123@localhost:5432/zimbabwe_ict_portal?schema=public"
```

### Issue 5: "Migration failed to apply"

**Cause:** Database already has conflicting schema or partial migration

**Solution:**
```powershell
# Option 1: Reset database (WARNING: Deletes all data)
npx prisma migrate reset
# This will drop all tables and re-run migrations

# Option 2: Create new database
psql -U postgres
DROP DATABASE IF EXISTS zimbabwe_ict_portal;
CREATE DATABASE zimbabwe_ict_portal;
\q

# Then run migrations again
npx prisma generate
npx prisma migrate deploy
```

### Issue 6: "Port 3000 already in use"

**Cause:** Another application using port 3000

**Solution:**
```powershell
# Option 1: Kill process on port 3000
npx kill-port 3000

# Option 2: Find and kill manually
netstat -ano | findstr :3000
# Note the PID (last column)
taskkill /PID <PID> /F

# Option 3: Use different port
pnpm dev -p 3001
# Then access: http://localhost:3001
```

### Issue 7: "Module not found @prisma/client"

**Cause:** Prisma Client not generated after installation

**Solution:**
```powershell
# Generate Prisma Client
npx prisma generate

# If error persists, reinstall
rm -rf node_modules
pnpm install
npx prisma generate
```

### Issue 8: "Login not working / Invalid credentials"

**Cause:** Database not seeded or password incorrect

**Solution:**
```powershell
# Re-seed database
npx prisma db seed

# Verify test accounts exist
npx prisma studio
# Check User table → Should have 3 users

# Use EXACT credentials:
# Email: admin@ict.gov.zw (lowercase)
# Password: admin123 (no spaces, lowercase)

# Clear browser cache/cookies and try again
```

### Issue 9: "NEXTAUTH_SECRET is required"

**Cause:** .env.local missing or NEXTAUTH_SECRET not set

**Solution:**
```powershell
# Generate new secret
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Add to .env.local:
# NEXTAUTH_SECRET="paste-generated-secret-here"

# Restart dev server
# Ctrl+C to stop
pnpm dev
```

### Issue 10: "Build errors / Type errors"

**Cause:** Dependencies not installed correctly or version mismatch

**Solution:**
```powershell
# Clean install
rm -rf node_modules
rm pnpm-lock.yaml
pnpm install

# If using npm or yarn, switch to pnpm:
pnpm install

# Regenerate Prisma Client
npx prisma generate

# Try build again
pnpm build
```

---

## 📊 Complete Database Schema

### Tables Created (40+ total)

#### Authentication & Users
- ✅ User (with roles: ADMIN, EDUCATOR, STUDENT)
- ✅ Account (NextAuth)
- ✅ Session (NextAuth)
- ✅ VerificationToken

#### Learning Resources
- ✅ Resource
- ✅ CourseModule
- ✅ ResourceReview
- ✅ ResourceLike
- ✅ ResourceConnection

#### Student Management
- ✅ StudentProfile
- ✅ Enrollment
- ✅ LearningProgress
- ✅ LearningGoal
- ✅ Achievement
- ✅ UserAchievement

#### Study Groups
- ✅ StudyGroup
- ✅ StudyGroupMember
- ✅ StudyGroupMeeting
- ✅ StudyGroupChatMessage

#### Communication
- ✅ UserNotification
- ✅ ChatConversation
- ✅ ChatMessage
- ✅ Comment

#### Content
- ✅ NewsPost
- ✅ NewsTag
- ✅ NewsAnalytics

#### Forum
- ✅ ForumPost
- ✅ ForumReply
- ✅ ForumLike
- ✅ ForumReplyLike

#### Webinars
- ✅ ZoomMeeting
- ✅ WebinarParticipant

#### Innovation Lab
- ✅ InnovationProject
- ✅ InnovationSubmission
- ✅ InnovationReview

### Indexes & Relationships
All tables include:
- ✅ Primary keys (id fields)
- ✅ Foreign key relationships
- ✅ Indexes on frequently queried fields
- ✅ Unique constraints where needed
- ✅ Cascade delete rules
- ✅ Timestamps (createdAt, updatedAt)

---

## 🚀 Next Steps After Migration

### 1. Customize for Production

```powershell
# Update .env.local for production:
# - Change NEXTAUTH_URL to your domain
# - Regenerate NEXTAUTH_SECRET (different from dev)
# - Add OpenAI API key for AI features
# - Add Zoom credentials for webinar features
# - Set NODE_ENV=production
```

### 2. Create Real User Accounts

```powershell
# Login as admin@ict.gov.zw
# Navigate to: http://localhost:3000/admin/users
# Create real admin, educator, student accounts
# Delete or disable test accounts
```

### 3. Add Real Content

```powershell
# Upload actual learning resources
# Create real news articles
# Set up actual webinars with Zoom
# Configure AI assistant with OpenAI key
```

### 4. Configure Email (Optional)

```env
# Add to .env.local:
EMAIL_SERVER_HOST="smtp.gmail.com"
EMAIL_SERVER_PORT="587"
EMAIL_SERVER_USER="your-email@gmail.com"
EMAIL_SERVER_PASSWORD="your-app-password"
EMAIL_FROM="noreply@ict.gov.zw"
```

---

## 📖 Additional Resources

### Documentation Files
- **DATABASE_MIGRATION_GUIDE.md** - Comprehensive migration guide with detailed PostgreSQL setup
- **QUICK-START-MIGRATION.md** - 15-minute quick start guide
- **MIGRATION_CHECKLIST.md** - Step-by-step checklist format
- **SYSTEM_MANUAL.md** - Complete user manual for the system
- **AI_CHATBOT_INTEGRATION_REPORT.md** - AI assistant setup and features
- **ZOOM_MEETING_SYSTEM_SUMMARY.md** - Zoom integration guide

### Useful Commands Reference

```powershell
# Database Management
npx prisma studio              # Visual database browser
npx prisma migrate deploy      # Apply migrations (production)
npx prisma migrate dev         # Apply migrations (development)
npx prisma migrate reset       # Reset database (WARNING: deletes data)
npx prisma db seed             # Seed database
npx prisma generate            # Generate Prisma Client

# Development
pnpm dev                       # Start dev server
pnpm dev:lan                   # Start with LAN access
pnpm build                     # Build for production
pnpm start                     # Start production server

# Testing
pnpm test                      # Run unit tests
pnpm test:e2e                  # Run end-to-end tests
node scripts/test-db-connection.js  # Test database connection

# Verification
node scripts/verify-db-config.js    # Verify configuration
node scripts/setup-test-accounts.js # Create test accounts
```

---

## ✅ Migration Success Checklist

### Prerequisites Complete
- [ ] Node.js 18+ installed and verified
- [ ] pnpm installed globally and verified
- [ ] PostgreSQL 14+ installed and running
- [ ] PostgreSQL service confirmed running

### Database Setup Complete
- [ ] Database `zimbabwe_ict_portal` created
- [ ] Can connect via psql or pgAdmin
- [ ] Database is empty and ready for migrations

### Project Setup Complete
- [ ] All project files copied to new machine
- [ ] Dependencies installed (`node_modules/` exists)
- [ ] `.env.local` file created and configured
- [ ] DATABASE_URL has correct password
- [ ] NEXTAUTH_SECRET generated and set

### Migration Complete
- [ ] Prisma Client generated successfully
- [ ] All 12 migrations applied
- [ ] 40+ tables created in database
- [ ] Database seeded with test data
- [ ] 3 test accounts created
- [ ] Sample content created

### Verification Complete
- [ ] Development server starts without errors
- [ ] Homepage loads at http://localhost:3000
- [ ] Can login with admin@ict.gov.zw / admin123
- [ ] Admin dashboard accessible
- [ ] Educator dashboard accessible
- [ ] Student dashboard accessible
- [ ] All core features working
- [ ] No console errors in browser

### ✅ **ALL CHECKS PASSED = MIGRATION SUCCESSFUL!** ✅

---

## 🎉 Congratulations!

Your Zimbabwe ICT Portal is now successfully set up on the new Windows machine!

### Test Accounts Ready to Use:

| Role | Email | Password | Dashboard URL |
|------|-------|----------|---------------|
| **Admin** | admin@ict.gov.zw | admin123 | /admin |
| **Educator** | educator@ict.gov.zw | educator123 | /educator |
| **Student** | student@ict.gov.zw | student123 | /dashboard |

### System Features Active:
✅ Learning Resources & Course Management
✅ News & Announcements
✅ Discussion Forum
✅ Study Groups with Real-time Chat
✅ AI Learning Assistant (configure OpenAI key)
✅ Webinar Management (configure Zoom)
✅ Innovation Lab
✅ Analytics & Progress Tracking
✅ Notifications System
✅ User Management & RBAC

**Start building the future of ICT education in Zimbabwe!** 🇿🇼

---

**Document Version:** 1.0  
**Last Updated:** October 13, 2025  
**For Support:** Refer to troubleshooting section or check other documentation files

