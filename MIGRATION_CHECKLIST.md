# Zimbabwe ICT Portal - Migration Checklist
**Quick Reference for Setting Up on New Windows Machine**

---

## Pre-Migration Checklist

### Required Software
- [ ] **Node.js** v18.0.0+ installed
  - Download: https://nodejs.org/
  - Verify: `node --version`

- [ ] **pnpm** v8.0.0+ installed globally
  - Install: `npm install -g pnpm`
  - Verify: `pnpm --version`

- [ ] **PostgreSQL** v14+ installed
  - Download: https://www.postgresql.org/download/windows/
  - Verify: `psql --version`
  - Service running: Check `services.msc` → postgresql-x64-16

- [ ] **Git** installed (optional, for cloning)
  - Download: https://git-scm.com/download/win
  - Verify: `git --version`

### Project Files
- [ ] Project folder copied to new machine
- [ ] All files and folders intact
- [ ] No corrupted files

---

## Database Setup Checklist

### PostgreSQL Installation
- [ ] PostgreSQL installed successfully
- [ ] Installation directory: `C:\Program Files\PostgreSQL\16`
- [ ] Port: `5432` (default)
- [ ] PostgreSQL service running
- [ ] Password set and remembered
- [ ] pgAdmin 4 installed (optional but recommended)

### Database Creation
- [ ] Opened pgAdmin 4 or psql
- [ ] Connected to PostgreSQL server
- [ ] Database `zimbabwe_ict_portal` created
- [ ] Database owner set (postgres or custom user)
- [ ] Can connect to database without errors

### Alternative: Command Line Creation
```bash
# Open Command Prompt as Administrator
psql -U postgres
CREATE DATABASE zimbabwe_ict_portal;
\l  # Verify database exists
\q  # Exit
```

---

## Project Setup Checklist

### Navigate to Project
- [ ] Opened Command Prompt or PowerShell
- [ ] Changed directory to project folder
  ```bash
  cd "C:\path\to\zimbabwe-ict-portal"
  ```

### Install Dependencies
- [ ] Ran `pnpm install`
- [ ] Installation completed without errors
- [ ] `node_modules` folder created
- [ ] All dependencies installed (check package.json)

**Expected Duration:** 2-5 minutes

---

## Environment Configuration Checklist

### Create Environment File
- [ ] Copied `.env.example` to `.env.local`
  ```bash
  copy .env.example .env.local
  ```

### Configure DATABASE_URL
- [ ] Opened `.env.local` in text editor
- [ ] Found `DATABASE_URL` line
- [ ] Replaced `YOUR_PASSWORD` with actual PostgreSQL password
- [ ] Verified format:
  ```
  DATABASE_URL="postgresql://postgres:YOUR_ACTUAL_PASSWORD@localhost:5432/zimbabwe_ict_portal?schema=public"
  ```
- [ ] Special characters in password URL-encoded if needed

### Generate NEXTAUTH_SECRET
- [ ] Ran secret generation command:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
  ```
- [ ] Copied generated string
- [ ] Pasted into `NEXTAUTH_SECRET` in `.env.local`
- [ ] Minimum 32 characters long

### Optional: Configure OpenAI (AI Assistant)
- [ ] Obtained OpenAI API key from https://platform.openai.com/api-keys
- [ ] Added to `OPENAI_API_KEY` in `.env.local`
- [ ] Set `OPENAI_MODEL="gpt-3.5-turbo"`
- [ ] *Skip if not using AI Assistant feature*

### Optional: Configure Zoom (Webinars)
- [ ] Created Zoom Server-to-Server OAuth app
- [ ] Copied Account ID, Client ID, Client Secret
- [ ] Added to `.env.local`
- [ ] *Skip if not using Zoom integration*

### Verify Environment File
- [ ] `.env.local` file exists in project root
- [ ] All required variables set
- [ ] No placeholder values (YOUR_PASSWORD, etc.)
- [ ] Saved file

---

## Database Migration Checklist

### Generate Prisma Client
- [ ] Ran `npx prisma generate`
- [ ] Command completed successfully
- [ ] Output shows "✔ Generated Prisma Client"
- [ ] No errors displayed

### Run Migrations
- [ ] Ran `npx prisma migrate deploy`
- [ ] All migrations applied successfully
- [ ] 40+ tables created
- [ ] No migration errors

**Migrations Applied:**
- [ ] 20250923174151_init
- [ ] 20250924113032_new_migration
- [ ] 20250924131835_migration02
- [ ] 20250924223056_add_news_tags_and_analytics
- [ ] 20250924223448_add_chat_conversations
- [ ] 20250927075652_add_excerpt_to_news
- [ ] 20250927090334_add_innovation_lab
- [ ] 20250930090547_add_zoommeeting_columns
- [ ] 20251004163802_add_study_group_chat

### Verify Tables Created
**Option A: pgAdmin**
- [ ] Opened pgAdmin
- [ ] Expanded database → Schemas → public → Tables
- [ ] 40+ tables visible

**Option B: Prisma Studio**
- [ ] Ran `npx prisma studio`
- [ ] Browser opened to http://localhost:5555
- [ ] All tables visible in left sidebar

**Option C: psql**
```sql
-- Connect to database
psql -U postgres -d zimbabwe_ict_portal

-- List tables
\dt

-- Count tables (should be 40+)
SELECT count(*) FROM information_schema.tables
WHERE table_schema = 'public';

-- Exit
\q
```

---

## Database Seeding Checklist

### Run Seed Script
- [ ] Ran `npx prisma db seed`
- [ ] Script completed successfully
- [ ] Output shows "Seed completed with sample resources..."
- [ ] No errors displayed

### Verify Seed Data
**Test Accounts Created:**
- [ ] Admin account exists (admin@ict.gov.zw)
- [ ] Educator account exists (educator@ict.gov.zw)
- [ ] Student account exists (student@ict.gov.zw)

**Sample Data Created:**
- [ ] 8 learning resources in database
- [ ] 5 news articles in database
- [ ] 5 forum posts in database
- [ ] 3 webinars in database

**Verification Method:**
```bash
# Open Prisma Studio
npx prisma studio

# Or run SQL query
psql -U postgres -d zimbabwe_ict_portal
SELECT COUNT(*) FROM "User";  # Should be 3
SELECT COUNT(*) FROM "Resource";  # Should be 8
SELECT COUNT(*) FROM "NewsPost";  # Should be 5
```

---

## Application Startup Checklist

### Start Development Server
- [ ] Ran `pnpm dev`
- [ ] Server started successfully
- [ ] Output shows "Ready in X.Xs"
- [ ] Listening on http://localhost:3000
- [ ] No compilation errors

### Test Homepage
- [ ] Opened browser
- [ ] Navigated to http://localhost:3000
- [ ] Homepage loads without errors
- [ ] Navigation menu visible
- [ ] No console errors (F12)

### Test Login
- [ ] Clicked "Sign In" or navigated to /login
- [ ] Login form displayed
- [ ] Entered credentials: admin@ict.gov.zw / admin123
- [ ] Clicked "Sign In"
- [ ] Successfully redirected to dashboard
- [ ] User name displayed in header

### Test Dashboard
- [ ] Dashboard loads correctly
- [ ] Stats widgets visible
- [ ] Navigation sidebar works
- [ ] No JavaScript errors
- [ ] Chat widget appears (bottom-right)

---

## Feature Verification Checklist

### Core Features
- [ ] **Dashboard** - Stats, widgets, tabs working
- [ ] **Learning Resources** - Can browse resources at /resources
- [ ] **News** - Can view news articles at /news
- [ ] **Forum** - Can view discussions at /forum
- [ ] **Study Groups** - Can view groups at /study-groups
- [ ] **AI Assistant** - Chat widget appears and responds
- [ ] **Profile** - Can view/edit profile

### Admin Features (Login as admin@ict.gov.zw)
- [ ] Admin dashboard accessible at /admin
- [ ] User management works
- [ ] Can view all users
- [ ] Can create/edit/delete users
- [ ] News management accessible
- [ ] Can create news articles

### Educator Features (Login as educator@ict.gov.zw)
- [ ] Educator dashboard accessible at /educator
- [ ] Can upload resources
- [ ] Can view students
- [ ] Can create webinars
- [ ] Forum moderation tools available

### Student Features (Login as student@ict.gov.zw)
- [ ] Student dashboard accessible at /dashboard
- [ ] Can enroll in courses
- [ ] Can join study groups
- [ ] Can create forum posts
- [ ] Progress tracking visible

---

## Automated Setup Checklist (Recommended)

### Use Automated Script
Instead of manual steps above, you can use the automated setup script:

- [ ] Ran `node scripts/migrate-setup.js`
- [ ] Script checked prerequisites
- [ ] Script created .env.local (if needed)
- [ ] Script installed dependencies
- [ ] Script ran migrations
- [ ] Script seeded database
- [ ] Script completed successfully

**To run automated setup:**
```bash
# From project directory
node scripts/migrate-setup.js

# Or using npm
npm run setup:migrate
```

---

## Troubleshooting Checklist

### If Installation Fails
- [ ] Node.js version is 18.0.0 or higher
- [ ] pnpm installed globally
- [ ] Internet connection stable
- [ ] No firewall blocking npm registry
- [ ] Tried deleting node_modules and running `pnpm install` again

### If Database Connection Fails
- [ ] PostgreSQL service is running
- [ ] Database `zimbabwe_ict_portal` exists
- [ ] Username and password correct in DATABASE_URL
- [ ] Port 5432 is accessible
- [ ] No special characters issues in password (URL encode them)
- [ ] Can connect via psql or pgAdmin

### If Migrations Fail
- [ ] Database user has CREATE/ALTER/DROP permissions
- [ ] Database is empty (or run `npx prisma migrate reset`)
- [ ] Prisma Client generated (`npx prisma generate`)
- [ ] .env.local file exists and is correct
- [ ] No syntax errors in DATABASE_URL

### If Login Fails
- [ ] Database was seeded (`npx prisma db seed`)
- [ ] Test accounts exist in database
- [ ] Password is exactly: `admin123`
- [ ] Email is exactly: `admin@ict.gov.zw`
- [ ] NEXTAUTH_SECRET is set in .env.local
- [ ] Clear browser cache and cookies

### If Dev Server Won't Start
- [ ] Port 3000 is not in use (`netstat -ano | findstr :3000`)
- [ ] No syntax errors in code
- [ ] Dependencies installed correctly
- [ ] Try deleting .next folder and restart
- [ ] Check terminal for specific error messages

---

## Production Deployment Checklist

### Before Deploying to Production
- [ ] All features tested and working
- [ ] .env.local values copied (not the file itself!)
- [ ] NEXTAUTH_URL changed to production domain
- [ ] NEXTAUTH_SECRET regenerated (different from dev)
- [ ] NODE_ENV set to "production"
- [ ] Production database created and migrated
- [ ] SSL certificate installed (HTTPS)
- [ ] Sentry configured for error tracking
- [ ] Backups configured
- [ ] Domain DNS configured
- [ ] Environment variables set in hosting platform

### Production Build
- [ ] Ran `pnpm build`
- [ ] Build completed without errors
- [ ] No TypeScript errors
- [ ] No ESLint errors
- [ ] Build output optimized

### Production Start
- [ ] Ran `pnpm start`
- [ ] Server started successfully
- [ ] Application accessible
- [ ] All features working
- [ ] Performance acceptable
- [ ] No console errors

---

## Quick Reference Commands

```bash
# Install dependencies
pnpm install

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Seed database
npx prisma db seed

# Start dev server
pnpm dev

# Open Prisma Studio (database GUI)
npx prisma studio

# Run automated setup
node scripts/migrate-setup.js

# Build for production
pnpm build

# Start production server
pnpm start

# Type check
npx tsc --noEmit

# Run tests
pnpm test
pnpm test:e2e
```

---

## Success Criteria

### Migration Successful When:
- ✅ All prerequisites installed
- ✅ Database created and accessible
- ✅ Dependencies installed (node_modules exists)
- ✅ .env.local configured with correct values
- ✅ Prisma Client generated
- ✅ All migrations applied (40+ tables created)
- ✅ Database seeded (3 users + sample data)
- ✅ Dev server starts without errors
- ✅ Homepage loads at localhost:3000
- ✅ Can login with test accounts
- ✅ All dashboards accessible
- ✅ No console errors in browser
- ✅ All core features working

---

## Time Estimates

| Task | Estimated Time |
|------|----------------|
| Install Prerequisites | 15-30 minutes |
| PostgreSQL Setup | 10-15 minutes |
| Project Copy | 1-5 minutes |
| Install Dependencies | 2-5 minutes |
| Configure .env.local | 5-10 minutes |
| Run Migrations | 1-2 minutes |
| Seed Database | 1 minute |
| Test Application | 5-10 minutes |
| **Total (Manual)** | **40-80 minutes** |
| **Total (Automated Script)** | **20-35 minutes** |

---

## Support

**If you encounter issues:**

1. Check [DATABASE_MIGRATION_GUIDE.md](DATABASE_MIGRATION_GUIDE.md) for detailed instructions
2. Check [SYSTEM_MANUAL.md](SYSTEM_MANUAL.md) for usage help
3. Review error messages carefully
4. Search existing issues
5. Check PostgreSQL logs: `C:\Program Files\PostgreSQL\16\data\log`

**Documentation:**
- Migration Guide: [DATABASE_MIGRATION_GUIDE.md](DATABASE_MIGRATION_GUIDE.md)
- System Manual: [SYSTEM_MANUAL.md](SYSTEM_MANUAL.md)
- AI Chatbot: [AI_CHATBOT_INTEGRATION_REPORT.md](AI_CHATBOT_INTEGRATION_REPORT.md)
- Validation: [VALIDATION_COMPREHENSIVE_REPORT.md](VALIDATION_COMPREHENSIVE_REPORT.md)

---

**Checklist Version:** 1.0
**Last Updated:** 2025-10-06
**Zimbabwe ICT Portal Migration Team**

✅ **ALL CHECKS COMPLETE = MIGRATION SUCCESSFUL!**
