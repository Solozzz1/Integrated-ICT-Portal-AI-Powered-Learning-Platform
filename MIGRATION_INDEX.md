# 🚀 Zimbabwe ICT Portal - Complete Migration Guide Index

**Your Complete Resource for Migrating to a New Windows Machine**

---

## 🎯 Start Here

### Choose Your Setup Method:

#### ⚡ **FASTEST** - PowerShell Automated Setup (20 mins)
```powershell
# 1. Copy all project files to new machine
# 2. Open PowerShell in project directory
# 3. Run:
.\setup-migration.ps1
```
**Then read:** [PowerShell Script Details](#powershell-script)

---

#### 🤖 **RECOMMENDED** - Node.js Automated Setup (25 mins)
```bash
# 1. Ensure PostgreSQL installed and database created
# 2. Run:
node scripts/migrate-setup.js
```
**Then read:** [Automated Setup Guide](#automated-setup)

---

#### 📖 **THOROUGH** - Complete Manual Setup (45 mins)
**Read:** [WINDOWS_MIGRATION_SETUP.md](WINDOWS_MIGRATION_SETUP.md)  
**Best for:** First-time setup, learning the system, troubleshooting

---

#### ⚡ **QUICK** - One-Page Reference (15 mins)
**Read:** [MIGRATION_QUICK_REFERENCE.md](MIGRATION_QUICK_REFERENCE.md)  
**Best for:** Experienced developers, quick reference

---

## 📚 All Migration Documents

### Primary Guides

| Document | Description | When to Use |
|----------|-------------|-------------|
| **[WINDOWS_MIGRATION_SETUP.md](WINDOWS_MIGRATION_SETUP.md)** | 📖 Complete 60+ page guide | First-time setup, detailed instructions |
| **[MIGRATION_QUICK_REFERENCE.md](MIGRATION_QUICK_REFERENCE.md)** | ⚡ One-page quick reference | Quick setup, experienced users |
| **[MIGRATION_FILES_SUMMARY.md](MIGRATION_FILES_SUMMARY.md)** | 📋 Complete file listing | Understanding what to copy |
| **[MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md)** | ✅ Step-by-step checklist | Following structured process |
| **[DATABASE_MIGRATION_GUIDE.md](DATABASE_MIGRATION_GUIDE.md)** | 🗄️ Detailed DB setup | PostgreSQL installation help |
| **[QUICK-START-MIGRATION.md](QUICK-START-MIGRATION.md)** | 🏃 15-minute quick start | Fastest manual setup |

### Automation Scripts

| Script | Purpose | Usage |
|--------|---------|-------|
| **`setup-migration.ps1`** | PowerShell automation | `.\setup-migration.ps1` |
| **`scripts/migrate-setup.js`** | Node.js automation | `node scripts/migrate-setup.js` |
| **`scripts/setup-env.js`** | Environment setup | `node scripts/setup-env.js` |
| **`scripts/verify-db-config.js`** | Config verification | `node scripts/verify-db-config.js` |
| **`scripts/test-db-connection.js`** | Connection test | `node scripts/test-db-connection.js` |

---

## 🎬 Quick Start Guide

### Step 1: Prerequisites (One-Time)

```powershell
# Install Node.js 18+
# Download: https://nodejs.org/

# Install pnpm
npm install -g pnpm

# Install PostgreSQL 16
# Download: https://www.postgresql.org/download/windows/

# Verify installations:
node --version    # Should be 18+
pnpm --version    # Should be 8+
psql --version    # Should be 14+
```

### Step 2: Create Database

```sql
-- Option 1: Using pgAdmin (GUI)
-- Create database named: zimbabwe_ict_portal

-- Option 2: Using psql (CLI)
psql -U postgres
CREATE DATABASE zimbabwe_ict_portal;
\q
```

### Step 3: Copy Project Files

```
Copy entire project folder to new machine
Example: C:\Projects\Jeffries
```

### Step 4: Run Setup

**Option A: PowerShell (Recommended)**
```powershell
cd "C:\Projects\Jeffries"
.\setup-migration.ps1
```

**Option B: Node.js**
```bash
cd "C:\Projects\Jeffries"
node scripts/migrate-setup.js
```

**Option C: Manual**
```bash
pnpm install
node scripts/setup-env.js
# Edit .env.local with your password
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
pnpm dev
```

### Step 5: Login & Test

```
1. Open: http://localhost:3000
2. Login: admin@ict.gov.zw / admin123
3. Explore the system!
```

---

## 📦 What Gets Migrated

### ✅ Database Structure (Automatic)
- **40+ tables** with all relationships
- **12 migrations** applied in sequence
- **Indexes** for performance
- **Constraints** for data integrity
- **Foreign keys** for relationships

### ✅ Sample Data (Automatic)
- **3 test accounts** (Admin, Educator, Student)
- **8 learning resources**
- **5 news articles**
- **5 forum discussions**
- **3 webinars**

### ✅ System Configuration
- Environment variables setup
- Database connections configured
- NextAuth authentication ready
- Prisma Client generated

---

## 🗄️ Database Tables Overview

### Authentication & Users (4 tables)
- User, Account, Session, VerificationToken

### Learning Resources (10 tables)
- Resource, CourseModule, Enrollment, LearningProgress, Achievement, etc.

### Study Groups (4 tables)
- StudyGroup, StudyGroupMember, StudyGroupMeeting, StudyGroupChatMessage

### Communication (3 tables)
- ChatConversation, ChatMessage, Comment

### Content (3 tables)
- NewsPost, NewsTag, NewsAnalytics

### Forum (4 tables)
- ForumPost, ForumReply, ForumLike, ForumReplyLike

### Webinars (2 tables)
- ZoomMeeting, WebinarParticipant

### Innovation Lab (3 tables)
- InnovationProject, InnovationSubmission, InnovationReview

**Total: 40+ tables**

---

## 🔑 Test Accounts

| Role | Email | Password | Access Level |
|------|-------|----------|--------------|
| **Admin** | admin@ict.gov.zw | admin123 | Full system access, user management |
| **Educator** | educator@ict.gov.zw | educator123 | Upload resources, manage webinars |
| **Student** | student@ict.gov.zw | student123 | View resources, join groups |

---

## 🛠️ Essential Commands

### Database Commands
```bash
npx prisma studio          # Visual database browser
npx prisma migrate deploy  # Apply all migrations
npx prisma db seed         # Create test data
npx prisma generate        # Generate Prisma Client
```

### Development Commands
```bash
pnpm dev                   # Start development server
pnpm build                 # Build for production
pnpm start                 # Start production server
```

### Verification Commands
```bash
node scripts/test-db-connection.js   # Test database
node scripts/verify-db-config.js     # Verify config
```

---

## 🔥 Common Issues & Solutions

### Issue: "pnpm not found"
```bash
npm install -g pnpm
# Restart terminal
```

### Issue: "Database connection failed"
```bash
# Check PostgreSQL is running: services.msc
# Verify password in .env.local
# Test: psql -U postgres -d zimbabwe_ict_portal
```

### Issue: "Port 3000 already in use"
```bash
npx kill-port 3000
# OR: pnpm dev -p 3001
```

### Issue: "Migration failed"
```bash
npx prisma migrate reset
npx prisma generate
npx prisma migrate deploy
```

### Issue: "Login not working"
```bash
npx prisma db seed
# Use exact credentials: admin@ict.gov.zw / admin123
```

---

## 📖 Detailed Documentation

### For Complete Setup Instructions
👉 **[WINDOWS_MIGRATION_SETUP.md](WINDOWS_MIGRATION_SETUP.md)**
- Complete 60-page guide
- PostgreSQL installation
- Troubleshooting section
- Step-by-step instructions

### For Quick Reference
👉 **[MIGRATION_QUICK_REFERENCE.md](MIGRATION_QUICK_REFERENCE.md)**
- One-page summary
- Quick commands
- Common issues
- Essential info only

### For File Details
👉 **[MIGRATION_FILES_SUMMARY.md](MIGRATION_FILES_SUMMARY.md)**
- Complete file listing
- Script descriptions
- Migration details
- Database schema

### For Structured Approach
👉 **[MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md)**
- Step-by-step checklist
- Verification points
- Success criteria
- Time estimates

### For Database Details
👉 **[DATABASE_MIGRATION_GUIDE.md](DATABASE_MIGRATION_GUIDE.md)**
- PostgreSQL installation
- Database creation
- Configuration details
- Connection troubleshooting

---

## 🎯 Migration Success Criteria

### ✅ Setup Complete When:

- [ ] PostgreSQL installed and running
- [ ] Database `zimbabwe_ict_portal` created
- [ ] All project files copied
- [ ] Dependencies installed (`node_modules/` exists)
- [ ] `.env.local` configured
- [ ] Prisma Client generated
- [ ] All 12 migrations applied
- [ ] 40+ tables created
- [ ] 3 test users created
- [ ] Sample data populated
- [ ] `pnpm dev` starts successfully
- [ ] http://localhost:3000 loads
- [ ] Can login with test accounts
- [ ] All dashboards accessible
- [ ] No console errors

**All checked? Migration successful! 🎉**

---

## ⏱️ Time Estimates

| Method | Setup Time | Difficulty | Recommended For |
|--------|-----------|------------|-----------------|
| **PowerShell Script** | 20-30 min | ⭐ Easy | Windows users |
| **Node.js Script** | 25-35 min | ⭐⭐ Easy | All users |
| **Manual Setup** | 40-60 min | ⭐⭐⭐ Medium | Learning, troubleshooting |
| **Quick Start** | 15-20 min | ⭐⭐ Easy | Experienced developers |

---

## 🚀 After Migration

### 1. Explore the System
```
Admin Dashboard:    /admin
Educator Panel:     /educator
Student Dashboard:  /dashboard
Resources:          /resources
News:              /news
Forum:             /forum
AI Assistant:      /ai-assistant
Study Groups:      /study-groups
Webinars:          /webinars
```

### 2. Configure Optional Features

**AI Assistant (OpenAI):**
```env
# Add to .env.local:
OPENAI_API_KEY="sk-your-key-here"
OPENAI_MODEL="gpt-3.5-turbo"
```

**Webinars (Zoom):**
```env
# Add to .env.local:
ZOOM_ACCOUNT_ID="your-account-id"
ZOOM_CLIENT_ID="your-client-id"
ZOOM_CLIENT_SECRET="your-client-secret"
```

### 3. Create Real Users
- Login as admin
- Navigate to `/admin/users`
- Create actual user accounts
- Delete or disable test accounts

### 4. Add Real Content
- Upload actual learning resources
- Create real news articles
- Set up actual webinars
- Customize system settings

---

## 📞 Getting Help

### Documentation
- System Manual: [SYSTEM_MANUAL.md](SYSTEM_MANUAL.md)
- AI Chatbot: [AI_CHATBOT_INTEGRATION_REPORT.md](AI_CHATBOT_INTEGRATION_REPORT.md)
- Webinar System: [ZOOM_MEETING_SYSTEM_SUMMARY.md](ZOOM_MEETING_SYSTEM_SUMMARY.md)

### Troubleshooting
1. Check error message in terminal
2. Review [WINDOWS_MIGRATION_SETUP.md](WINDOWS_MIGRATION_SETUP.md) troubleshooting section
3. Verify PostgreSQL is running
4. Check `.env.local` configuration
5. Test database connection

---

## 🎉 You're Ready!

**Choose your setup method above and get started!**

### Recommended Path:
1. Read **[MIGRATION_QUICK_REFERENCE.md](MIGRATION_QUICK_REFERENCE.md)** (5 min)
2. Run **`.\setup-migration.ps1`** or **`node scripts/migrate-setup.js`**
3. Follow prompts and wait for completion
4. Start server: `pnpm dev`
5. Login and explore!

### For Detailed Understanding:
1. Read **[WINDOWS_MIGRATION_SETUP.md](WINDOWS_MIGRATION_SETUP.md)**
2. Follow manual setup instructions
3. Verify each step
4. Test thoroughly

---

## 📊 Migration Workflow

```
┌─────────────────────────────────────┐
│  1. Install Prerequisites           │
│     (Node.js, pnpm, PostgreSQL)     │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  2. Create PostgreSQL Database      │
│     (zimbabwe_ict_portal)           │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  3. Copy Project Files              │
│     (All files to new machine)      │
└─────────────┬───────────────────────┘
              │
              ▼
        ┌─────┴─────┐
        │  Choose:  │
        └─────┬─────┘
              │
    ┌─────────┼─────────┐
    │         │         │
    ▼         ▼         ▼
  Auto    PowerShell  Manual
    │         │         │
    ▼         ▼         ▼
┌─────────────────────────────────────┐
│  4. Install Dependencies            │
│     (pnpm install)                  │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  5. Configure .env.local            │
│     (Set database password)         │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  6. Generate Prisma Client          │
│     (npx prisma generate)           │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  7. Run Database Migrations         │
│     (Apply 12 migrations)           │
│     (Create 40+ tables)             │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  8. Seed Database                   │
│     (Create test accounts & data)   │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  9. Start Development Server        │
│     (pnpm dev)                      │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  ✅ MIGRATION COMPLETE!              │
│     http://localhost:3000           │
└─────────────────────────────────────┘
```

---

**Zimbabwe ICT Portal Migration Index v1.0**  
**Last Updated:** October 13, 2025  
**Build the future of ICT education in Zimbabwe! 🇿🇼**

