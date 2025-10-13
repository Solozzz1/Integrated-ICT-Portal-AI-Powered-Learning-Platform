# 🚀 START HERE - Windows Setup

**Quick Start for New Windows Machine**

---

## ⚠️ IMPORTANT: How to Run Scripts on Windows

### **YOU CANNOT double-click `.js` files!**

On Windows, `.js` files will open in Notepad/your IDE instead of executing.

---

## ✅ **3 EASY WAYS TO SET UP** (Choose One)

### **Option 1: Batch File (EASIEST)** ⭐ RECOMMENDED

```cmd
# Just double-click this file:
setup-migration.bat

# Or run in Command Prompt:
cd "path\to\project"
setup-migration.bat
```

**✅ No `node` command needed!**
**✅ Works by double-clicking!**
**✅ Fully automated!**

---

### **Option 2: PowerShell Script**

```powershell
# Right-click → "Run with PowerShell"
# Or in PowerShell:
cd "path\to\project"
.\setup-migration.ps1
```

**✅ Interactive prompts**
**✅ Secure password handling**
**✅ Database creation included**

---

### **Option 3: Node.js Commands**

```powershell
# MUST use 'node' command:
cd "path\to\project"
node scripts/migrate-setup.js
```

**⚠️ Requires typing `node` before every `.js` file**

---

## 📋 **Before You Start**

1. **Install Node.js 18+**
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **Install pnpm**
   ```powershell
   npm install -g pnpm
   ```

3. **Install PostgreSQL 16**
   - Download: https://www.postgresql.org/download/windows/
   - Remember your password!

4. **Create Database**
   ```sql
   -- In pgAdmin or psql:
   CREATE DATABASE zimbabwe_ict_portal;
   ```

---

## 🎯 **Complete Setup (Step-by-Step)**

### **Step 1: Open Terminal**

Open Command Prompt or PowerShell:
- Press `Win + R`
- Type `cmd` or `powershell`
- Press Enter

### **Step 2: Navigate to Project**

```powershell
cd "C:\Users\SolTech Hub\Desktop\2025\pending projects\Jeffries"
```

### **Step 3: Run Setup**

**Choose ONE of these:**

**A. Batch File (Easiest):**
```cmd
setup-migration.bat
```

**B. PowerShell:**
```powershell
.\setup-migration.ps1
```

**C. Node.js:**
```powershell
node scripts/migrate-setup.js
```

### **Step 4: Follow Prompts**

- Enter your PostgreSQL password when asked
- Wait for completion (20-30 minutes)

### **Step 5: Start Server**

```powershell
pnpm dev
```

### **Step 6: Open Browser**

Go to: `http://localhost:3000`

### **Step 7: Login**

```
Email: admin@ict.gov.zw
Password: admin123
```

---

## 🚨 **If Scripts Don't Work**

### **Problem: Script opens in Notepad**

**Cause:** You're trying to run `.js` files directly

**Solution:** Use `node` command:
```powershell
# ❌ Wrong:
scripts/migrate-setup.js

# ✅ Correct:
node scripts/migrate-setup.js

# ✅ Or use batch file:
setup-migration.bat
```

---

### **Problem: "node is not recognized"**

**Cause:** Node.js not installed or not in PATH

**Solution:**
1. Install Node.js: https://nodejs.org/
2. Restart terminal
3. Try again: `node --version`

---

### **Problem: "pnpm is not recognized"**

**Cause:** pnpm not installed

**Solution:**
```powershell
npm install -g pnpm
```

---

### **Problem: "Database connection failed"**

**Solution:**
1. Check PostgreSQL is running:
   - Open services.msc
   - Find "postgresql-x64-16"
   - Should say "Running"

2. Verify database exists:
   ```powershell
   psql -U postgres -l
   ```

3. Check password in `.env.local`

---

## 📂 **All Available Commands**

### **Setup Commands (Use with `node`):**
```powershell
node scripts/migrate-setup.js        # Full automated setup
node scripts/setup-env.js            # Create .env.local
node scripts/verify-db-config.js     # Verify configuration
node scripts/test-db-connection.js   # Test database
```

### **Database Commands (Use with `npx`):**
```powershell
npx prisma generate        # Generate Prisma Client
npx prisma migrate deploy  # Apply migrations
npx prisma db seed         # Seed database
npx prisma studio          # Open database GUI
```

### **Development Commands (Use with `pnpm`):**
```powershell
pnpm dev          # Start dev server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm test         # Run tests
```

---

## ✅ **Success Checklist**

After setup, verify:

- [ ] PostgreSQL service running
- [ ] Database `zimbabwe_ict_portal` exists
- [ ] `.env.local` file created
- [ ] `node_modules` folder exists
- [ ] `pnpm dev` starts without errors
- [ ] http://localhost:3000 loads
- [ ] Can login with admin@ict.gov.zw / admin123

---

## 🔑 **Test Accounts**

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@ict.gov.zw | admin123 |
| **Educator** | educator@ict.gov.zw | educator123 |
| **Student** | student@ict.gov.zw | student123 |

---

## 📖 **Full Documentation**

For detailed information:

- **Complete Guide:** [WINDOWS_MIGRATION_SETUP.md](WINDOWS_MIGRATION_SETUP.md)
- **Quick Reference:** [MIGRATION_QUICK_REFERENCE.md](MIGRATION_QUICK_REFERENCE.md)
- **Windows Specific:** [QUICK_SETUP_WINDOWS.md](QUICK_SETUP_WINDOWS.md)
- **Troubleshooting:** [SCRIPT_VERIFICATION_REPORT.md](SCRIPT_VERIFICATION_REPORT.md)

---

## 🎉 **You're All Set!**

Once setup completes, you'll have:
- ✅ Complete database (40+ tables)
- ✅ 3 test user accounts
- ✅ 8 sample resources
- ✅ 5 news articles
- ✅ 5 forum posts
- ✅ 3 webinars
- ✅ Fully functional system

**Start developing!**

---

**Last Updated:** October 13, 2025  
**Zimbabwe ICT Portal Migration Team**

