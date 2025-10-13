# 🚀 Zimbabwe ICT Portal - Migration Quick Reference Card

**One-Page Guide for Windows Machine Migration**

---

## ⚡ Fastest Setup Method (20 minutes)

### 1️⃣ Prerequisites (One-Time)
```powershell
# Install Node.js 18+ from: https://nodejs.org/
# Install pnpm:
npm install -g pnpm

# Install PostgreSQL 16 from: https://www.postgresql.org/download/windows/
# Remember your PostgreSQL password!

# Create database (in pgAdmin or psql):
CREATE DATABASE zimbabwe_ict_portal;
```

### 2️⃣ Copy Project Files
```powershell
# Copy entire project folder to new machine
cd "C:\path\to\your\project\Jeffries"
```

### 3️⃣ Run Automated Setup
```powershell
# Single command setup:
node scripts/migrate-setup.js
```

**What it does:**
- ✅ Installs all dependencies
- ✅ Creates .env.local file
- ✅ Runs all database migrations (creates 40+ tables)
- ✅ Seeds test data (3 users + sample content)
- ✅ Verifies everything works

### 4️⃣ Configure Password
When script pauses, edit `.env.local`:
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/zimbabwe_ict_portal?schema=public"
```
Change `YOUR_PASSWORD` to your actual PostgreSQL password, save, and run script again.

### 5️⃣ Start & Test
```powershell
pnpm dev
# Open: http://localhost:3000
# Login: admin@ict.gov.zw / admin123
```

---

## 🔧 Manual Setup (Alternative)

```powershell
# 1. Install dependencies
pnpm install

# 2. Create environment file
node scripts/setup-env.js

# 3. Edit .env.local - update DATABASE_URL password

# 4. Generate Prisma Client
npx prisma generate

# 5. Run migrations
npx prisma migrate deploy

# 6. Seed database
npx prisma db seed

# 7. Start server
pnpm dev
```

---

## 📋 Critical Files & Scripts

### Must Copy to New Machine:
```
✅ prisma/schema.prisma           → Database schema
✅ prisma/migrations/              → 12 migration files
✅ prisma/seed.cjs                → Seed data script
✅ scripts/migrate-setup.js       → Automated setup
✅ scripts/setup-env.js           → Environment setup
✅ package.json                   → Dependencies
✅ pnpm-lock.yaml                 → Version lock file
✅ All app/ and components/       → Application code

❌ node_modules/                  → Reinstall on new machine
❌ .next/                         → Build artifacts
❌ .env.local                     → Create new on target machine
```

### Key Setup Scripts:
| Script | Purpose | Usage |
|--------|---------|-------|
| `migrate-setup.js` | Full automated setup | `node scripts/migrate-setup.js` |
| `setup-env.js` | Create .env.local | `node scripts/setup-env.js` |
| `verify-db-config.js` | Verify database config | `node scripts/verify-db-config.js` |
| `test-db-connection.js` | Test DB connection | `node scripts/test-db-connection.js` |

---

## 🗄️ Database Setup Summary

### Migrations Applied (12 total):
1. `20250923174151_init` - Initial schema
2. `20250924113032_new_migration` - Core features
3. `20250924131835_migration02` - Additional features
4. `20250924223056_add_news_tags_and_analytics` - News system
5. `20250924223448_add_chat_conversations` - Chat system
6. `20250927075652_add_excerpt_to_news` - News enhancement
7. `20250927090334_add_innovation_lab` - Innovation features
8. `20250930090547_add_zoommeeting_columns` - Zoom integration
9. `20251004163802_add_study_group_chat` - Study group chat
10. `20251010190037_add_comments` - Comments system
11. `20251011104005_add_resource_likes_connections` - Resource features
12. `20251013081800_add_deleted_at_to_resource` - Soft delete

### Tables Created (40+):
**Auth:** User, Account, Session, VerificationToken  
**Learning:** Resource, CourseModule, Enrollment, LearningProgress  
**Social:** StudyGroup, ForumPost, ForumReply, Comment  
**Content:** NewsPost, NewsTag, NewsAnalytics  
**Communication:** ChatConversation, ChatMessage, Notification  
**Webinars:** ZoomMeeting, WebinarParticipant  
**Innovation:** InnovationProject, InnovationSubmission  
_...and more (40+ total)_

---

## ✅ Test Accounts (Created Automatically)

| Role | Email | Password | Access |
|------|-------|----------|--------|
| **Admin** | admin@ict.gov.zw | admin123 | Full system access |
| **Educator** | educator@ict.gov.zw | educator123 | Upload resources, manage webinars |
| **Student** | student@ict.gov.zw | student123 | View resources, join groups |

---

## 🛠️ Essential Commands

### Database
```powershell
npx prisma studio          # Visual database browser (localhost:5555)
npx prisma migrate deploy  # Apply all migrations
npx prisma db seed         # Seed test data
npx prisma generate        # Generate Prisma Client
```

### Development
```powershell
pnpm dev                   # Start dev server (localhost:3000)
pnpm build                 # Build for production
pnpm start                 # Start production server
```

### Verification
```powershell
node scripts/test-db-connection.js   # Test database connection
node scripts/verify-db-config.js     # Verify configuration
npx prisma studio                    # View database contents
```

---

## 🔥 Common Issues & Quick Fixes

### "pnpm not found"
```powershell
npm install -g pnpm
# Restart terminal
```

### "Database connection failed"
```powershell
# Check PostgreSQL is running: services.msc → postgresql-x64-16
# Verify password in .env.local is correct
# Test: psql -U postgres -d zimbabwe_ict_portal
```

### "Port 3000 in use"
```powershell
npx kill-port 3000
# OR use different port:
pnpm dev -p 3001
```

### "Migration failed"
```powershell
# Reset database (WARNING: deletes data):
npx prisma migrate reset
# Then run setup again
```

### "Login not working"
```powershell
# Re-seed database:
npx prisma db seed
# Use exact credentials: admin@ict.gov.zw / admin123
```

### "Module not found @prisma/client"
```powershell
npx prisma generate
# If still fails:
rm -rf node_modules && pnpm install && npx prisma generate
```

---

## 📊 Verification Checklist

### ✅ Setup Complete When:
- [ ] PostgreSQL running (check services.msc)
- [ ] Database `zimbabwe_ict_portal` exists
- [ ] Dependencies installed (`node_modules/` exists)
- [ ] `.env.local` configured with correct password
- [ ] Migrations applied (check with `npx prisma studio`)
- [ ] 40+ tables visible in database
- [ ] 3 test users exist
- [ ] `pnpm dev` starts without errors
- [ ] http://localhost:3000 loads
- [ ] Can login with admin@ict.gov.zw / admin123
- [ ] Dashboard displays correctly

---

## 🎯 Package.json Scripts

```json
{
  "prisma:generate": "prisma generate",
  "prisma:migrate": "prisma migrate dev",
  "prisma:seed": "node prisma/seed.cjs",
  "setup:env": "node scripts/setup-env.js",
  "migrate:setup": "node scripts/migrate-setup.js",
  "migrate:full": "pnpm install && npx prisma generate && npx prisma migrate deploy && npx prisma db seed",
  "dev": "next dev",
  "build": "next build",
  "start": "next start"
}
```

### Usage:
```powershell
pnpm setup:env          # Create .env.local
pnpm migrate:setup      # Run full automated setup
pnpm migrate:full       # Install + Migrate + Seed (all in one)
pnpm prisma:generate    # Generate Prisma Client
pnpm dev                # Start development server
```

---

## 🌐 System URLs After Setup

```
Homepage:       http://localhost:3000
Login:          http://localhost:3000/login
Admin Panel:    http://localhost:3000/admin
Educator Panel: http://localhost:3000/educator
Student Dash:   http://localhost:3000/dashboard
Resources:      http://localhost:3000/resources
News:           http://localhost:3000/news
Forum:          http://localhost:3000/forum
AI Assistant:   http://localhost:3000/ai-assistant
Study Groups:   http://localhost:3000/study-groups
Webinars:       http://localhost:3000/webinars
Prisma Studio:  http://localhost:5555 (run `npx prisma studio`)
```

---

## 📁 Environment Variables Template

```env
# Required
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/zimbabwe_ict_portal?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-command-below"

# Optional (for full features)
OPENAI_API_KEY="sk-your-key-here"
OPENAI_MODEL="gpt-3.5-turbo"
ZOOM_ACCOUNT_ID="your-account-id"
ZOOM_CLIENT_ID="your-client-id"
ZOOM_CLIENT_SECRET="your-client-secret"
```

**Generate NEXTAUTH_SECRET:**
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

## 📖 Full Documentation

For detailed instructions, see:
- **WINDOWS_MIGRATION_SETUP.md** - Complete migration guide (recommended)
- **DATABASE_MIGRATION_GUIDE.md** - Detailed PostgreSQL setup
- **QUICK-START-MIGRATION.md** - 15-minute quick start
- **MIGRATION_CHECKLIST.md** - Step-by-step checklist
- **SYSTEM_MANUAL.md** - User manual

---

## 🎉 Success!

**Total Setup Time:** 20-30 minutes (automated) or 40-60 minutes (manual)

**What You Get:**
✅ Fully functional ICT education portal
✅ 40+ database tables with relationships
✅ Test accounts ready to use
✅ Sample content (resources, news, forum posts)
✅ AI assistant (add OpenAI key)
✅ Webinar system (add Zoom credentials)
✅ Study groups with real-time chat
✅ Analytics and progress tracking

**Start developing:** `pnpm dev`  
**Login as admin:** admin@ict.gov.zw / admin123  
**Build the future of ICT education in Zimbabwe!** 🇿🇼

---

**Quick Reference v1.0** | Last Updated: October 13, 2025

