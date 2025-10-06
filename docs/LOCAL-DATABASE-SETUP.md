# Local PostgreSQL Database Setup
## Development Environment Configuration

This guide will help you set up a local PostgreSQL database for development and confirm that the Zimbabwe ICT Portal is properly configured to use it.

---

## 🔍 **Current Configuration Status**

### ✅ **System Configuration Confirmed**
- **Database Provider**: PostgreSQL (configured in `prisma/schema.prisma`)
- **ORM**: Prisma (configured for PostgreSQL)
- **Environment**: Development (local database)
- **Storage**: Local file storage (configured in `lib/config.ts`)

### 📋 **Required Environment Variables**
The system expects these variables in `.env.local`:

```env
# Database - Local PostgreSQL for Development
DATABASE_URL="postgresql://username:password@localhost:5432/ict_portal"

# NextAuth - Development Configuration  
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="development-secret-key-change-in-production"

# File Storage - Local for Development
STORAGE_TYPE="local"

# Application Settings
TIMEZONE="Africa/Harare"
NEXT_PUBLIC_TIMEZONE="Africa/Harare"
```

---

## 🚀 **Step 1: Install PostgreSQL**

### **Option A: Download PostgreSQL Installer (Recommended)**
1. Go to [PostgreSQL Downloads](https://www.postgresql.org/download/windows/)
2. Download the latest PostgreSQL installer for Windows
3. Run the installer and follow the setup wizard
4. **Important**: Remember the password you set for the `postgres` user
5. Make sure to add PostgreSQL to your system PATH during installation

### **Option B: Using Chocolatey (If you have it)**
```powershell
# Install PostgreSQL using Chocolatey
choco install postgresql

# Start PostgreSQL service
net start postgresql-x64-14  # Version may vary
```

### **Option C: Using Docker (Alternative)**
```bash
# Run PostgreSQL in Docker
docker run --name ict-portal-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=ict_portal \
  -p 5432:5432 \
  -d postgres:14
```

---

## 🗄️ **Step 2: Create Database**

### **Using pgAdmin (GUI)**
1. Open pgAdmin (installed with PostgreSQL)
2. Connect to your local server
3. Right-click "Databases" → "Create" → "Database"
4. Name: `ict_portal`
5. Owner: `postgres` (or your preferred user)

### **Using Command Line**
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE ict_portal;

# Create user (optional)
CREATE USER ict_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE ict_portal TO ict_user;

# Exit
\q
```

### **Using SQL Script**
```sql
-- Create database and user
CREATE DATABASE ict_portal;
CREATE USER ict_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE ict_portal TO ict_user;
```

---

## ⚙️ **Step 3: Configure Environment Variables**

### **Create `.env.local` File**
Create a `.env.local` file in your project root:

```env
# Database - Local PostgreSQL for Development
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/ict_portal"

# NextAuth - Development Configuration
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="development-secret-key-change-in-production"

# OAuth Providers (Optional for development)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""

# OpenAI (Optional for development)
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-3.5-turbo"

# Zoom API (Optional for development)
ZOOM_ACCOUNT_ID=""
ZOOM_CLIENT_ID=""
ZOOM_CLIENT_SECRET=""

# Sentry (Optional for development)
NEXT_PUBLIC_SENTRY_DSN=""
SENTRY_AUTH_TOKEN=""
SENTRY_ORG=""
SENTRY_PROJECT="ict-portal"

# File Storage - Local for Development
STORAGE_TYPE="local"
S3_BUCKET=""
S3_REGION=""
S3_ACCESS_KEY_ID=""
S3_SECRET_ACCESS_KEY=""
S3_ENDPOINT=""

# Application Settings
TIMEZONE="Africa/Harare"
NEXT_PUBLIC_TIMEZONE="Africa/Harare"
```

### **Important Notes:**
- Replace `your_password` with your actual PostgreSQL password
- The `DATABASE_URL` format is: `postgresql://username:password@host:port/database`
- Default PostgreSQL port is `5432`
- Default username is usually `postgres`

---

## 🔧 **Step 4: Initialize Database Schema**

### **Generate Prisma Client**
```bash
pnpm prisma generate
```

### **Run Database Migrations**
```bash
# This will create all tables and schema
pnpm prisma migrate dev
```

### **Verify Database Connection**
```bash
# Check database connection
pnpm prisma db pull

# View database in Prisma Studio
pnpm prisma studio
```

---

## ✅ **Step 5: Create Test Accounts**

### **Run Test Account Setup**
```bash
# Create admin, educator, and student accounts
pnpm setup:test-accounts
```

### **Verify Accounts Created**
```bash
# Open Prisma Studio to view created users
pnpm prisma studio
```

---

## 🧪 **Step 6: Test Database Connection**

### **Start Development Server**
```bash
pnpm dev
```

### **Test Database Operations**
1. Open http://localhost:3000
2. Try to register a new user
3. Login with test accounts
4. Create resources, news articles, forum posts
5. Check that data persists in the database

---

## 🔍 **Step 7: Verify Configuration**

### **Check Database Configuration**
```bash
# Verify Prisma schema
cat prisma/schema.prisma | grep -A 5 "datasource db"

# Check environment variables
echo $DATABASE_URL
```

### **Expected Output:**
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

### **Check Application Configuration**
```bash
# Verify config file
cat lib/config.ts | grep -A 10 "serverConfig"
```

---

## 🛠️ **Troubleshooting**

### **Common Issues and Solutions**

#### **1. PostgreSQL Not Found**
```bash
# Add PostgreSQL to PATH
# Windows: Add C:\Program Files\PostgreSQL\14\bin to PATH
# Or use full path
"C:\Program Files\PostgreSQL\14\bin\psql" -U postgres
```

#### **2. Connection Refused**
```bash
# Check if PostgreSQL service is running
# Windows Services: Look for "postgresql-x64-14"
# Or start manually:
net start postgresql-x64-14
```

#### **3. Authentication Failed**
```bash
# Check password in .env.local
# Verify username and database name
# Test connection manually:
psql -U postgres -d ict_portal -h localhost
```

#### **4. Database Does Not Exist**
```sql
-- Connect to PostgreSQL and create database
psql -U postgres
CREATE DATABASE ict_portal;
```

#### **5. Migration Issues**
```bash
# Reset database (WARNING: Deletes all data)
pnpm prisma migrate reset

# Or create new migration
pnpm prisma migrate dev --name fix-connection
```

---

## 📋 **Verification Checklist**

- [ ] PostgreSQL is installed and running
- [ ] Database `ict_portal` exists
- [ ] `.env.local` file is created with correct `DATABASE_URL`
- [ ] Prisma client is generated (`pnpm prisma generate`)
- [ ] Database migrations are applied (`pnpm prisma migrate dev`)
- [ ] Test accounts are created (`pnpm setup:test-accounts`)
- [ ] Development server starts without errors (`pnpm dev`)
- [ ] Database operations work (login, create content)

---

## 🎯 **Quick Commands Summary**

```bash
# 1. Install PostgreSQL (download from official site)

# 2. Create database
psql -U postgres -c "CREATE DATABASE ict_portal;"

# 3. Create .env.local with DATABASE_URL

# 4. Setup Prisma
pnpm prisma generate
pnpm prisma migrate dev

# 5. Create test accounts
pnpm setup:test-accounts

# 6. Start development
pnpm dev
```

---

## 📞 **Need Help?**

If you encounter issues:

1. **Check PostgreSQL Service**: Ensure PostgreSQL is running
2. **Verify Connection**: Test database connection manually
3. **Check Environment Variables**: Ensure `.env.local` is correct
4. **Review Logs**: Check terminal output for error messages
5. **Reset Database**: Use `pnpm prisma migrate reset` if needed

**Your local PostgreSQL database is now ready for development! 🚀**
