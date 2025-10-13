# Zimbabwe ICT Portal - Migration Files Summary
**Essential Files & Scripts for Windows Machine Migration**

---

## 📦 Critical Files to Copy

### 1. Database Schema & Migrations (MUST COPY)
```
✅ prisma/schema.prisma              - Complete database schema
✅ prisma/migrations/                - Directory containing all migrations:
   ├── 20250923174151_init/
   ├── 20250924113032_new_migration/
   ├── 20250924131835_migration02/
   ├── 20250924223056_add_news_tags_and_analytics/
   ├── 20250924223448_add_chat_conversations/
   ├── 20250927075652_add_excerpt_to_news/
   ├── 20250927090334_add_innovation_lab/
   ├── 20250930090547_add_zoommeeting_columns/
   ├── 20251004163802_add_study_group_chat/
   ├── 20251010190037_add_comments/
   ├── 20251011104005_add_resource_likes_connections/
   └── 20251013081800_add_deleted_at_to_resource/
✅ prisma/seed.cjs                   - Seed data script (creates test accounts)
✅ prisma/seed.ts                    - TypeScript seed script (if exists)
```

### 2. Setup & Migration Scripts (MUST COPY)
```
✅ scripts/migrate-setup.js          - **PRIMARY** Automated migration script
✅ scripts/setup-env.js              - Environment file creation
✅ scripts/verify-db-config.js       - Database configuration verification
✅ scripts/test-db-connection.js     - Database connection testing
✅ scripts/setup-test-accounts.js    - Test account creation
✅ scripts/ensure-admin-user.js      - Admin user verification
```

### 3. Configuration Files (MUST COPY)
```
✅ package.json                      - Dependencies and scripts
✅ pnpm-lock.yaml                    - Dependency version lock
✅ tsconfig.json                     - TypeScript configuration
✅ next.config.mjs                   - Next.js configuration
✅ tailwind.config.ts                - Tailwind CSS configuration
✅ components.json                   - shadcn/ui components config
✅ prisma/schema.prisma              - Prisma schema
```

### 4. Application Code (MUST COPY)
```
✅ app/                              - All application routes & pages
✅ components/                       - All React components
✅ lib/                              - Utility libraries and helpers
✅ hooks/                            - Custom React hooks
✅ types/                            - TypeScript type definitions
✅ public/                           - Static assets (images, etc.)
✅ middleware.ts                     - Next.js middleware
```

### 5. Documentation (COPY for Reference)
```
✅ WINDOWS_MIGRATION_SETUP.md        - **NEW** Complete migration guide
✅ MIGRATION_QUICK_REFERENCE.md      - **NEW** One-page quick reference
✅ setup-migration.ps1               - **NEW** PowerShell setup script
✅ DATABASE_MIGRATION_GUIDE.md       - Detailed PostgreSQL setup
✅ QUICK-START-MIGRATION.md          - 15-minute quick start
✅ MIGRATION_CHECKLIST.md            - Step-by-step checklist
✅ SYSTEM_MANUAL.md                  - Complete user manual
```

### 6. DO NOT COPY (Will be Generated)
```
❌ node_modules/                     - Reinstall on new machine
❌ .next/                            - Build artifacts (regenerate)
❌ .env.local                        - Machine-specific (create new)
❌ .env                              - Environment file (create new)
❌ tsconfig.tsbuildinfo              - TypeScript build info
❌ playwright-report/                - Test reports
❌ test-results/                     - Test results
```

---

## 🔧 Setup Scripts Details

### Primary Script: `migrate-setup.js`

**Location:** `scripts/migrate-setup.js`

**Purpose:** Complete automated setup for new machine

**What it does:**
1. ✅ Checks prerequisites (Node.js, pnpm, PostgreSQL, Git)
2. ✅ Installs dependencies via `pnpm install`
3. ✅ Creates `.env.local` with secure NEXTAUTH_SECRET
4. ✅ Tests database connection
5. ✅ Generates Prisma Client
6. ✅ Runs all 12 migrations (creates 40+ tables)
7. ✅ Seeds database with test data
8. ✅ Verifies setup completion

**Usage:**
```bash
node scripts/migrate-setup.js
```

**Interactive Prompts:**
- Asks if you want to reinstall dependencies
- Asks if you want to create .env.local
- Pauses for you to update database password
- Asks if you want to seed database

**Expected Duration:** 5-10 minutes (depending on internet speed)

---

### Environment Setup: `setup-env.js`

**Location:** `scripts/setup-env.js`

**Purpose:** Create `.env.local` file with proper configuration

**What it does:**
1. ✅ Generates secure NEXTAUTH_SECRET using crypto
2. ✅ Creates .env.local with all required variables
3. ✅ Sets up database URL template
4. ✅ Includes optional configurations (OpenAI, Zoom)

**Usage:**
```bash
node scripts/setup-env.js
# OR via package.json:
pnpm setup:env
```

**Output:** Creates `.env.local` file in project root

**Manual Step Required:** Update `YOUR_PASSWORD` with actual PostgreSQL password

---

### Database Verification: `verify-db-config.js`

**Location:** `scripts/verify-db-config.js`

**Purpose:** Verify database configuration is correct

**What it checks:**
1. ✅ Prisma schema uses PostgreSQL
2. ✅ Database URL uses environment variable
3. ✅ .env.local file exists
4. ✅ DATABASE_URL is configured
5. ✅ NEXTAUTH_SECRET is configured
6. ✅ Storage type is set to local

**Usage:**
```bash
node scripts/verify-db-config.js
# OR via package.json:
pnpm verify:db-config
```

**Output:** Verification report with ✅ or ❌ for each check

---

### Connection Test: `test-db-connection.js`

**Location:** `scripts/test-db-connection.js`

**Purpose:** Test actual database connectivity

**What it does:**
1. ✅ Connects to PostgreSQL database
2. ✅ Queries database version
3. ✅ Checks current database name
4. ✅ Verifies Prisma can connect

**Usage:**
```bash
node scripts/test-db-connection.js
# OR via package.json:
pnpm test:db-connection
```

**Output:**
- Success: Shows database version and name
- Failure: Shows error code and troubleshooting tips

---

### Test Accounts: `setup-test-accounts.js`

**Location:** `scripts/setup-test-accounts.js`

**Purpose:** Create or verify test user accounts

**What it creates:**
1. ✅ Admin account (admin@ict.gov.zw / admin123)
2. ✅ Educator account (educator@ict.gov.zw / educator123)
3. ✅ Student account (student@ict.gov.zw / student123)

**Usage:**
```bash
node scripts/setup-test-accounts.js
# OR via package.json:
pnpm setup:test-accounts
```

**Note:** Safe to run multiple times (uses upsert)

---

## 📋 Package.json Scripts

### Database Scripts
```json
{
  "prisma:generate": "prisma generate",
  "prisma:migrate": "prisma migrate dev",
  "prisma:seed": "node prisma/seed.cjs",
  "migrate:setup": "node scripts/migrate-setup.js",
  "migrate:full": "pnpm install && npx prisma generate && npx prisma migrate deploy && npx prisma db seed",
  "migrate:reset": "npx prisma migrate reset",
  "db:studio": "npx prisma studio"
}
```

**Usage:**
- `pnpm prisma:generate` - Generate Prisma Client
- `pnpm prisma:migrate` - Run migrations (development)
- `pnpm prisma:seed` - Seed database
- `pnpm migrate:setup` - **RECOMMENDED** Full automated setup
- `pnpm migrate:full` - Install + Generate + Migrate + Seed (all in one)
- `pnpm migrate:reset` - Reset database (WARNING: deletes all data)
- `pnpm db:studio` - Open Prisma Studio (visual database browser)

### Development Scripts
```json
{
  "dev": "next dev",
  "dev:lan": "node scripts/dev-lan.js",
  "build": "next build",
  "start": "next start",
  "lint": "next lint"
}
```

**Usage:**
- `pnpm dev` - Start development server (localhost:3000)
- `pnpm dev:lan` - Start with LAN access (accessible from network)
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint

### Setup & Verification Scripts
```json
{
  "setup:env": "node scripts/setup-env.js",
  "setup:test-accounts": "node scripts/setup-test-accounts.js",
  "verify:db-config": "node scripts/verify-db-config.js",
  "test:db-connection": "node scripts/test-db-connection.js"
}
```

**Usage:**
- `pnpm setup:env` - Create .env.local file
- `pnpm setup:test-accounts` - Create test user accounts
- `pnpm verify:db-config` - Verify database configuration
- `pnpm test:db-connection` - Test database connection

### Testing Scripts
```json
{
  "test": "jest",
  "test:watch": "jest --watch",
  "test:coverage": "jest --coverage",
  "test:e2e": "playwright test",
  "test:e2e:ui": "playwright test --ui"
}
```

---

## 🗄️ Database Migrations

### Migration Files (12 Total)

All located in `prisma/migrations/`:

#### 1. `20250923174151_init/migration.sql`
**Purpose:** Initial database schema
**Creates:**
- User, Account, Session, VerificationToken tables (Auth)
- StudentProfile, Enrollment, LearningProgress
- Basic course and resource structure

#### 2. `20250924113032_new_migration/migration.sql`
**Purpose:** Core features expansion
**Creates:**
- CourseModule, Achievement, UserAchievement
- StudyGroup, StudyGroupMember, StudyGroupMeeting
- LearningGoal, UserNotification
- ResourceReview

#### 3. `20250924131835_migration02/migration.sql`
**Purpose:** Social features
**Creates:**
- NewsPost, ForumPost, ForumReply
- ForumLike, ForumReplyLike
- ZoomMeeting, WebinarParticipant

#### 4. `20250924223056_add_news_tags_and_analytics/migration.sql`
**Purpose:** News system enhancement
**Creates:**
- NewsTag table
- NewsAnalytics table
- Tag relationships for news posts

#### 5. `20250924223448_add_chat_conversations/migration.sql`
**Purpose:** Chat system
**Creates:**
- ChatConversation table
- ChatMessage table
- User-to-conversation relationships

#### 6. `20250927075652_add_excerpt_to_news/migration.sql`
**Purpose:** News excerpt field
**Adds:**
- excerpt column to NewsPost table

#### 7. `20250927090334_add_innovation_lab/migration.sql`
**Purpose:** Innovation Lab features
**Creates:**
- InnovationProject table
- InnovationSubmission table
- InnovationReview table

#### 8. `20250930090547_add_zoommeeting_columns/migration.sql`
**Purpose:** Zoom integration enhancement
**Adds:**
- Additional Zoom meeting fields
- Recording and settings columns

#### 9. `20251004163802_add_study_group_chat/migration.sql`
**Purpose:** Study group real-time chat
**Creates:**
- StudyGroupChatMessage table
- Real-time messaging capabilities

#### 10. `20251010190037_add_comments/migration.sql`
**Purpose:** Universal comments system
**Creates:**
- Comment table
- Polymorphic relationships (resources, news, etc.)

#### 11. `20251011104005_add_resource_likes_connections/migration.sql`
**Purpose:** Resource social features
**Creates:**
- ResourceLike table
- ResourceConnection table (related resources)

#### 12. `20251013081800_add_deleted_at_to_resource/migration.sql`
**Purpose:** Soft delete for resources
**Adds:**
- deletedAt column to Resource table
- Soft delete functionality

---

## 📊 Database Tables Created

### Total: 40+ Tables

#### Authentication (4 tables)
- User - User accounts with roles
- Account - OAuth accounts (NextAuth)
- Session - User sessions (NextAuth)
- VerificationToken - Email verification tokens

#### Learning Management (10 tables)
- Resource - Learning resources
- CourseModule - Course modules/sections
- Enrollment - Student course enrollments
- LearningProgress - Student progress tracking
- LearningGoal - Student learning goals
- Achievement - Available achievements
- UserAchievement - User earned achievements
- ResourceReview - Resource reviews/ratings
- ResourceLike - Resource likes
- ResourceConnection - Related resources

#### Student Features (2 tables)
- StudentProfile - Extended student information
- Notification → UserNotification - User notifications

#### Study Groups (4 tables)
- StudyGroup - Study group information
- StudyGroupMember - Group memberships
- StudyGroupMeeting - Group meetings
- StudyGroupChatMessage - Group chat messages

#### Communication (3 tables)
- ChatConversation - 1-on-1 conversations
- ChatMessage - Chat messages
- Comment - Universal comments

#### Content Management (3 tables)
- NewsPost - News articles
- NewsTag - News tags
- NewsAnalytics - News view analytics

#### Forum (4 tables)
- ForumPost - Discussion topics
- ForumReply - Topic replies
- ForumLike - Post likes
- ForumReplyLike - Reply likes

#### Webinars (2 tables)
- ZoomMeeting - Webinar/meeting details
- WebinarParticipant - Participant registrations

#### Innovation Lab (3 tables)
- InnovationProject - Innovation projects
- InnovationSubmission - Project submissions
- InnovationReview - Project reviews

---

## 🎯 Migration Process Flow

### Recommended: Automated Setup

```
1. Copy all project files to new machine
   ↓
2. Navigate to project directory
   ↓
3. Run: node scripts/migrate-setup.js
   ↓
4. Script checks prerequisites
   ↓
5. Script installs dependencies (pnpm install)
   ↓
6. Script creates .env.local
   ↓
7. **PAUSE**: Edit .env.local with PostgreSQL password
   ↓
8. Script generates Prisma Client
   ↓
9. Script runs all 12 migrations
   ↓
10. Script seeds database with test data
    ↓
11. Verification complete
    ↓
12. Start server: pnpm dev
```

### Alternative: Manual Setup

```
1. Copy project files
   ↓
2. pnpm install
   ↓
3. node scripts/setup-env.js
   ↓
4. Edit .env.local (set password)
   ↓
5. npx prisma generate
   ↓
6. npx prisma migrate deploy
   ↓
7. npx prisma db seed
   ↓
8. pnpm dev
```

### Alternative: PowerShell Script

```
1. Copy project files
   ↓
2. Open PowerShell in project directory
   ↓
3. Run: .\setup-migration.ps1
   ↓
4. Follow interactive prompts
   ↓
5. Script handles everything automatically
   ↓
6. pnpm dev
```

---

## 📁 Environment Variables

### Required Variables
```env
DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5432/zimbabwe_ict_portal?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generated-secret-min-32-chars"
```

### Optional Variables
```env
# AI Assistant (OpenAI)
OPENAI_API_KEY="sk-your-key-here"
OPENAI_MODEL="gpt-3.5-turbo"

# Webinar Integration (Zoom)
ZOOM_ACCOUNT_ID="your-account-id"
ZOOM_CLIENT_ID="your-client-id"
ZOOM_CLIENT_SECRET="your-client-secret"

# Development
NODE_ENV="development"
```

### Generate NEXTAUTH_SECRET
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

## ✅ Verification Checklist

### Files Copied
- [ ] All `prisma/` files (schema + migrations)
- [ ] All `scripts/` files
- [ ] `package.json` and `pnpm-lock.yaml`
- [ ] All application code (`app/`, `components/`, `lib/`)
- [ ] Configuration files (`tsconfig.json`, `next.config.mjs`)
- [ ] Documentation files (migration guides)

### Prerequisites Installed
- [ ] Node.js 18+ installed
- [ ] pnpm installed globally
- [ ] PostgreSQL 14+ installed
- [ ] PostgreSQL service running

### Setup Complete
- [ ] Dependencies installed (`node_modules/` exists)
- [ ] `.env.local` created and configured
- [ ] Database `zimbabwe_ict_portal` created
- [ ] Prisma Client generated
- [ ] All migrations applied (12 migrations)
- [ ] 40+ tables created in database
- [ ] Database seeded (3 test users + sample data)

### Application Working
- [ ] `pnpm dev` starts without errors
- [ ] Homepage loads at http://localhost:3000
- [ ] Can login with admin@ict.gov.zw / admin123
- [ ] All dashboards accessible
- [ ] No console errors

---

## 🆘 Quick Troubleshooting

### Database Connection Failed
```bash
# Test connection manually
psql -U postgres -d zimbabwe_ict_portal

# Check PostgreSQL service
services.msc → postgresql-x64-16 → Should be "Running"

# Verify .env.local DATABASE_URL is correct
```

### Migration Failed
```bash
# Reset and retry
npx prisma migrate reset
npx prisma generate
npx prisma migrate deploy
```

### Login Not Working
```bash
# Re-seed database
npx prisma db seed

# Exact credentials:
# admin@ict.gov.zw / admin123
```

---

## 📚 Documentation Index

1. **WINDOWS_MIGRATION_SETUP.md** - Complete migration guide (60+ pages)
2. **MIGRATION_QUICK_REFERENCE.md** - One-page quick reference
3. **MIGRATION_FILES_SUMMARY.md** - This file
4. **setup-migration.ps1** - PowerShell automation script
5. **DATABASE_MIGRATION_GUIDE.md** - Detailed PostgreSQL setup
6. **QUICK-START-MIGRATION.md** - 15-minute quick start
7. **MIGRATION_CHECKLIST.md** - Step-by-step checklist

---

**Last Updated:** October 13, 2025  
**Zimbabwe ICT Portal Migration Team**

