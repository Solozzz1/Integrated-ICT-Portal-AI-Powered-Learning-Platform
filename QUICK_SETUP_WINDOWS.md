# 🚀 Quick Setup Guide for Windows

**IMPORTANT: How to Run Scripts on Windows**

---

## ⚠️ Common Windows Issue

If scripts open in Notepad/IDE instead of executing, you're missing the `node` command!

### ❌ WRONG Way (Opens in Editor)
```powershell
scripts/migrate-setup.js        # Opens file in text editor
.\migrate-setup.js              # Opens file in text editor
migrate-setup.js                # Opens file in text editor
```

### ✅ CORRECT Way (Executes Script)
```powershell
node scripts/migrate-setup.js   # Runs the script
node .\scripts\migrate-setup.js # Also works
```

---

## 🎯 **Recommended Setup Methods for Windows**

### **Method 1: Use Batch File (EASIEST)** ⭐

Double-click this file or run:
```cmd
setup-migration.bat
```
✅ **No need for `node` command - it's built in!**

---

### **Method 2: Use PowerShell Script**

Right-click → "Run with PowerShell" or:
```powershell
.\setup-migration.ps1
```
✅ **Fully automated with interactive prompts**

---

### **Method 3: Use Node.js Script**

```powershell
# MUST use 'node' command:
node scripts/migrate-setup.js
```

---

## 📋 **Complete Setup Instructions**

### **Prerequisites Check**

1. **Install Node.js**
   ```powershell
   # Check if installed:
   node --version
   # Should show: v18.x.x or higher
   ```
   If not installed: https://nodejs.org/

2. **Install pnpm**
   ```powershell
   # Check if installed:
   pnpm --version
   # Should show: 8.x.x or higher
   
   # If not installed:
   npm install -g pnpm
   ```

3. **Install PostgreSQL**
   ```powershell
   # Check if installed:
   psql --version
   # Should show: psql (PostgreSQL) 16.x
   ```
   If not installed: https://www.postgresql.org/download/windows/

4. **Create Database**
   ```powershell
   # Open pgAdmin or run:
   psql -U postgres
   CREATE DATABASE zimbabwe_ict_portal;
   \q
   ```

---

### **Setup Option A: Batch File (Easiest)**

```cmd
# Just double-click:
setup-migration.bat

# Or run in Command Prompt:
cd "C:\path\to\project"
setup-migration.bat
```

**What it does:**
- ✅ Checks prerequisites
- ✅ Installs pnpm if missing
- ✅ Runs the automated setup
- ✅ Starts dev server (optional)

---

### **Setup Option B: PowerShell Script**

```powershell
# Navigate to project:
cd "C:\path\to\project"

# Run PowerShell script:
.\setup-migration.ps1

# If you get execution policy error:
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\setup-migration.ps1
```

**What it does:**
- ✅ Full automation
- ✅ Secure password prompts
- ✅ Database creation (optional)
- ✅ Complete verification

---

### **Setup Option C: Manual with Node Commands**

```powershell
# 1. Navigate to project
cd "C:\path\to\project"

# 2. Install dependencies
pnpm install

# 3. Create environment file
node scripts/setup-env.js

# 4. Edit .env.local
# Open .env.local in text editor
# Update DATABASE_URL with your PostgreSQL password

# 5. Generate Prisma Client
npx prisma generate

# 6. Run migrations
npx prisma migrate deploy

# 7. Seed database
npx prisma db seed

# 8. Start server
pnpm dev
```

---

## 🔑 **All Available Commands (Use with `node`)**

### Setup Commands
```powershell
node scripts/migrate-setup.js        # Full automated setup
node scripts/setup-env.js            # Create .env.local
node scripts/verify-db-config.js     # Verify configuration
node scripts/test-db-connection.js   # Test database
node scripts/setup-test-accounts.js  # Create test accounts
```

### Prisma Commands (No `node` needed)
```powershell
npx prisma generate        # Generate Prisma Client
npx prisma migrate deploy  # Apply all migrations
npx prisma db seed         # Seed database
npx prisma studio          # Open database GUI
npx prisma migrate reset   # Reset database (WARNING)
```

### npm/pnpm Scripts (No `node` needed)
```powershell
pnpm setup:env              # Create .env.local
pnpm migrate:setup          # Automated setup
pnpm migrate:full           # Install + Migrate + Seed
pnpm verify:db-config       # Verify config
pnpm test:db-connection     # Test database
pnpm dev                    # Start dev server
pnpm build                  # Build production
```

---

## 🎯 **Recommended Quick Start**

### **For First-Time Users:**

1. **Open Command Prompt or PowerShell**
   ```powershell
   # Navigate to project
   cd "C:\Users\SolTech Hub\Desktop\2025\pending projects\Jeffries"
   ```

2. **Run Batch File** (Easiest)
   ```cmd
   setup-migration.bat
   ```
   
   OR **Run PowerShell Script**
   ```powershell
   .\setup-migration.ps1
   ```
   
   OR **Run Node.js Script**
   ```powershell
   node scripts/migrate-setup.js
   ```

3. **Follow Prompts**
   - Enter PostgreSQL password when asked
   - Wait for completion

4. **Start Server**
   ```powershell
   pnpm dev
   ```

5. **Open Browser**
   ```
   http://localhost:3000
   ```

6. **Login**
   ```
   Email: admin@ict.gov.zw
   Password: admin123
   ```

---

## 🚨 **Common Errors & Solutions**

### Error: "scripts is not recognized"
**Cause:** Trying to run `.js` file directly
**Solution:** Add `node` before the command
```powershell
# ❌ Wrong:
scripts/migrate-setup.js

# ✅ Correct:
node scripts/migrate-setup.js
```

---

### Error: "node is not recognized"
**Cause:** Node.js not installed or not in PATH
**Solution:**
1. Install Node.js from https://nodejs.org/
2. Restart terminal
3. Verify: `node --version`

---

### Error: "pnpm is not recognized"
**Cause:** pnpm not installed globally
**Solution:**
```powershell
npm install -g pnpm
```

---

### Error: "psql is not recognized"
**Cause:** PostgreSQL not in PATH
**Solution:**
1. Add to PATH: `C:\Program Files\PostgreSQL\16\bin`
2. Restart terminal
3. Or use full path: `"C:\Program Files\PostgreSQL\16\bin\psql" -U postgres`

---

### Error: "Cannot open .js files"
**Cause:** File association issue
**Solution:** Always use `node` command:
```powershell
node path/to/script.js
```

---

### Error: "Database connection failed"
**Solution:**
1. Check PostgreSQL is running (services.msc)
2. Verify database exists: `psql -U postgres -l`
3. Check password in .env.local
4. Ensure database name is `zimbabwe_ict_portal`

---

### Error: "Port 3000 already in use"
**Solution:**
```powershell
# Kill process on port 3000:
npx kill-port 3000

# Or use different port:
pnpm dev -p 3001
```

---

## 📝 **Environment File (.env.local)**

After running setup, edit `.env.local`:

```env
# Required - Update this with your PostgreSQL password:
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/zimbabwe_ict_portal?schema=public"

# Required - Auto-generated, don't change:
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="auto-generated-secure-secret"

# Optional - For AI features:
OPENAI_API_KEY="sk-your-key-here"
OPENAI_MODEL="gpt-3.5-turbo"

# Optional - For webinar features:
ZOOM_ACCOUNT_ID="your-account-id"
ZOOM_CLIENT_ID="your-client-id"
ZOOM_CLIENT_SECRET="your-client-secret"
```

---

## ✅ **Verification Steps**

After setup completes:

```powershell
# 1. Check .env.local exists
dir .env.local

# 2. Check node_modules exists
dir node_modules

# 3. Check Prisma Client generated
dir node_modules\@prisma\client

# 4. Test database connection
node scripts/test-db-connection.js

# 5. Verify configuration
node scripts/verify-db-config.js

# 6. Start development server
pnpm dev
```

Expected output:
```
▲ Next.js 14.2.16
- Local:        http://localhost:3000
✓ Ready in 3.2s
```

---

## 🎉 **Success Checklist**

- [ ] PostgreSQL installed and running
- [ ] Database `zimbabwe_ict_portal` created
- [ ] Node.js and pnpm installed
- [ ] Project dependencies installed
- [ ] .env.local configured with password
- [ ] Prisma Client generated
- [ ] All migrations applied (40+ tables)
- [ ] Database seeded (3 test users)
- [ ] Dev server starts without errors
- [ ] http://localhost:3000 loads
- [ ] Can login with admin@ict.gov.zw / admin123

---

## 📞 **Need Help?**

1. Read full documentation: [WINDOWS_MIGRATION_SETUP.md](WINDOWS_MIGRATION_SETUP.md)
2. Check troubleshooting: [MIGRATION_QUICK_REFERENCE.md](MIGRATION_QUICK_REFERENCE.md)
3. Review script verification: [SCRIPT_VERIFICATION_REPORT.md](SCRIPT_VERIFICATION_REPORT.md)

---

**Remember:** Always use `node` command for `.js` files on Windows!

**Last Updated:** October 13, 2025

