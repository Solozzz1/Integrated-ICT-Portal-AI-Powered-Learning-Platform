# 🚀 Zimbabwe ICT Portal - New Machine Setup

**Complete Migration Package for Seamless Windows Machine Setup**

---

## ⚠️ **CRITICAL: Windows Users Read This First!**

### **JavaScript files (.js) CANNOT be double-clicked on Windows!**

If you try to run scripts by double-clicking or typing just the filename, they will **open in Notepad/your IDE** instead of executing.

### ✅ **USE ONE OF THESE METHODS:**

**🎯 Method 1: Batch File (EASIEST - Just Double-Click!)**
```cmd
setup-migration.bat
```

**🎯 Method 2: PowerShell Script**
```powershell
.\setup-migration.ps1
```

**🎯 Method 3: Node.js (Must type `node` before every `.js` file)**
```powershell
node scripts/migrate-setup.js
```

---

## ⚡ Quick Start (20 Minutes)

### 1️⃣ Prerequisites
```powershell
# Install these first:
- Node.js 18+     → https://nodejs.org/
- pnpm            → npm install -g pnpm
- PostgreSQL 16   → https://www.postgresql.org/download/windows/
```

### 2️⃣ Create Database
```sql
-- In pgAdmin or psql:
CREATE DATABASE zimbabwe_ict_portal;
```

### 3️⃣ Run Setup (Choose ONE)
```powershell
# Copy project to new machine, then:
cd "C:\path\to\project"

# Option A: Batch File (EASIEST - Just double-click!)
setup-migration.bat

# Option B: PowerShell (Interactive)
.\setup-migration.ps1

# Option C: Node.js (Must use 'node' command!)
node scripts/migrate-setup.js
```

### 4️⃣ Start Application
```powershell
pnpm dev
# Open: http://localhost:3000
# Login: admin@ict.gov.zw / admin123
```

---

## 📚 Complete Documentation

### 🎯 **Start Here**
👉 **[MIGRATION_INDEX.md](MIGRATION_INDEX.md)** - Complete index of all migration resources

### 📖 **Detailed Guides**
- **[WINDOWS_MIGRATION_SETUP.md](WINDOWS_MIGRATION_SETUP.md)** - Complete 60+ page guide
- **[MIGRATION_QUICK_REFERENCE.md](MIGRATION_QUICK_REFERENCE.md)** - One-page quick reference
- **[MIGRATION_FILES_SUMMARY.md](MIGRATION_FILES_SUMMARY.md)** - All files & scripts explained
- **[MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md)** - Step-by-step checklist

### 🔧 **Automation Scripts**
- **`setup-migration.ps1`** - PowerShell automation script
- **`scripts/migrate-setup.js`** - Node.js automated setup
- **`scripts/setup-env.js`** - Environment configuration
- **`scripts/verify-db-config.js`** - Configuration verification
- **`scripts/test-db-connection.js`** - Connection testing

---

## 🎯 What Gets Set Up

### ✅ Database (Automatic)
- **40+ tables** with all relationships
- **12 migrations** applied in sequence
- **Indexes & constraints** for performance
- **Test accounts** (Admin, Educator, Student)
- **Sample data** (Resources, News, Forum posts)

### ✅ Configuration (Automatic)
- Environment variables (`.env.local`)
- Database connection
- NextAuth authentication
- Prisma Client generation
- Security settings

### ✅ Test Data (Automatic)
| Type | Count | Details |
|------|-------|---------|
| Users | 3 | Admin, Educator, Student |
| Resources | 8 | Learning materials |
| News | 5 | Sample articles |
| Forum Posts | 5 | Discussion topics |
| Webinars | 3 | Scheduled events |

---

## 🔑 Test Accounts

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@ict.gov.zw | admin123 |
| **Educator** | educator@ict.gov.zw | educator123 |
| **Student** | student@ict.gov.zw | student123 |

---

## 📦 Files to Copy

### ✅ Must Copy
```
✅ prisma/ (schema + migrations)
✅ scripts/ (setup scripts)
✅ app/ (application code)
✅ components/ (React components)
✅ lib/ (utilities)
✅ package.json
✅ pnpm-lock.yaml
```

### ❌ Don't Copy (Regenerated)
```
❌ node_modules/
❌ .next/
❌ .env.local (create new)
```

---

## 🛠️ Essential Commands

```bash
# Setup
node scripts/migrate-setup.js     # Full automated setup
pnpm install                       # Install dependencies

# Database
npx prisma generate                # Generate Prisma Client
npx prisma migrate deploy          # Apply migrations
npx prisma db seed                 # Seed test data
npx prisma studio                  # Visual database browser

# Development
pnpm dev                           # Start dev server
pnpm build                         # Build for production
pnpm start                         # Start production server

# Verification
node scripts/test-db-connection.js # Test database
node scripts/verify-db-config.js   # Verify config
```

---

## 🔥 Common Issues

### "pnpm not found"
```bash
npm install -g pnpm
```

### "Database connection failed"
```bash
# Check PostgreSQL is running: services.msc
# Verify password in .env.local
```

### "Port 3000 in use"
```bash
npx kill-port 3000
```

### "Migration failed"
```bash
npx prisma migrate reset
npx prisma generate
npx prisma migrate deploy
```

---

## ✅ Migration Checklist

- [ ] Node.js 18+ installed
- [ ] pnpm installed
- [ ] PostgreSQL 16 installed and running
- [ ] Database `zimbabwe_ict_portal` created
- [ ] Project files copied to new machine
- [ ] Setup script run successfully
- [ ] `.env.local` configured
- [ ] All migrations applied (40+ tables)
- [ ] Test data seeded (3 users)
- [ ] Dev server starts (`pnpm dev`)
- [ ] Can login with test account
- [ ] All features working

**All checked? ✅ Migration complete!**

---

## 📖 Full Documentation

For detailed instructions, troubleshooting, and advanced configuration:

👉 **Read [MIGRATION_INDEX.md](MIGRATION_INDEX.md)** for complete documentation index

---

## 🎉 Features

Once set up, you'll have access to:

✅ **Learning Management**
- Course resources and materials
- Progress tracking
- Achievements and goals

✅ **Social Features**
- Discussion forum
- Study groups with real-time chat
- Peer collaboration

✅ **Content Management**
- News and announcements
- Resource reviews and ratings
- Comments system

✅ **Webinar System**
- Zoom integration
- Participant management
- Recording access

✅ **AI Assistant**
- OpenAI-powered chatbot
- Learning support
- 24/7 availability

✅ **Innovation Lab**
- Project submissions
- Peer reviews
- Showcases

---

## ⏱️ Setup Time

| Method | Time | Difficulty |
|--------|------|------------|
| PowerShell Script | 20-30 min | ⭐ Easy |
| Node.js Script | 25-35 min | ⭐⭐ Easy |
| Manual Setup | 40-60 min | ⭐⭐⭐ Medium |

---

## 🚀 Next Steps

After successful migration:

1. **Explore the system** with test accounts
2. **Configure optional features** (OpenAI, Zoom)
3. **Create real user accounts**
4. **Add actual content** (resources, news)
5. **Customize settings** for your institution

---

## 📞 Support

**For help:**
1. Check [WINDOWS_MIGRATION_SETUP.md](WINDOWS_MIGRATION_SETUP.md) troubleshooting section
2. Review [MIGRATION_QUICK_REFERENCE.md](MIGRATION_QUICK_REFERENCE.md)
3. Verify PostgreSQL is running
4. Check `.env.local` configuration

**Documentation:**
- System Manual: [SYSTEM_MANUAL.md](SYSTEM_MANUAL.md)
- Migration Index: [MIGRATION_INDEX.md](MIGRATION_INDEX.md)

---

**Zimbabwe ICT Portal - Building the future of ICT education! 🇿🇼**

**Last Updated:** October 13, 2025

