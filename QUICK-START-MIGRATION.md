# Zimbabwe ICT Portal - Quick Start Migration Guide
**Get Up and Running in 15 Minutes!**

---

## For Users Who Want to Get Started Fast

This is the **shortest path** to get the Zimbabwe ICT Portal running on your new Windows machine.

### Prerequisites (One-Time Setup)

Install these if you haven't already:

1. **Node.js 18+**: https://nodejs.org/ (Download LTS version)
2. **PostgreSQL 16**: https://www.postgresql.org/download/windows/
3. **pnpm**: Open Command Prompt and run:
   ```bash
   npm install -g pnpm
   ```

---

## Method 1: Automated Setup (Recommended)

### Step 1: Copy Project Files
Copy the entire project folder to your new machine.

### Step 2: Open Command Prompt
```bash
cd "C:\path\to\your\project\folder"
```

### Step 3: Run Automated Setup
```bash
node scripts/migrate-setup.js
```

**The script will automatically:**
- ✅ Install all dependencies
- ✅ Create `.env.local` file
- ✅ Generate Prisma Client
- ✅ Run database migrations
- ✅ Seed test data

### Step 4: Configure Database Password

The script will pause and ask you to edit `.env.local`.

**Edit this line:**
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/zimbabwe_ict_portal?schema=public"
```

**Replace `YOUR_PASSWORD`** with your actual PostgreSQL password.

### Step 5: Run Setup Again
```bash
node scripts/migrate-setup.js
```

### Step 6: Start the Server
```bash
pnpm dev
```

### Step 7: Open Browser
Go to: http://localhost:3000

### Step 8: Login
```
Email: admin@ict.gov.zw
Password: admin123
```

**✅ Done! You're ready to use the system.**

---

## Method 2: Manual Setup (5 Commands)

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Create Database
Open pgAdmin or psql and run:
```sql
CREATE DATABASE zimbabwe_ict_portal;
```

### 3. Create Environment File
```bash
copy .env.example .env.local
```

Then edit `.env.local` and set your PostgreSQL password in `DATABASE_URL`.

### 4. Run Migrations
```bash
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
```

### 5. Start Server
```bash
pnpm dev
```

Open http://localhost:3000 and login with:
- Email: `admin@ict.gov.zw`
- Password: `admin123`

---

## What You Get Out of the Box

### ✅ 3 Test Accounts Ready to Use

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@ict.gov.zw | admin123 |
| Educator | educator@ict.gov.zw | educator123 |
| Student | student@ict.gov.zw | student123 |

### ✅ Sample Data Included

- **8 Learning Resources** (courses and materials)
- **5 News Articles** (ICT updates)
- **5 Forum Discussions** (community topics)
- **3 Scheduled Webinars** (upcoming events)

### ✅ All Features Working

- 📚 Learning Resources & Courses
- 📰 News & Updates
- 💬 Discussion Forum
- 👥 Study Groups with Chat
- 🤖 AI Learning Assistant
- 📊 Analytics & Progress Tracking
- 🎓 Webinar Management
- 💡 Innovation Lab

---

## Common Issues & Quick Fixes

### Issue: "Port 3000 already in use"

**Fix:**
```bash
npx kill-port 3000
# Then try again:
pnpm dev
```

### Issue: "Database connection failed"

**Checklist:**
1. Is PostgreSQL service running? (Check Services)
2. Does database `zimbabwe_ict_portal` exist?
3. Is password correct in `.env.local`?
4. Can you connect via pgAdmin?

**Quick Test:**
```bash
psql -U postgres -d zimbabwe_ict_portal
```

If this works, your database is fine. Check `.env.local` file.

### Issue: "Module not found"

**Fix:**
```bash
rm -rf node_modules
pnpm install
```

### Issue: "Login not working"

**Fix:**
```bash
# Re-seed the database
npx prisma db seed
```

Make sure you're using exactly:
- Email: `admin@ict.gov.zw`
- Password: `admin123`

---

## Quick Commands Reference

```bash
# Start development server
pnpm dev

# Stop server
Ctrl + C

# View database
npx prisma studio

# Reset database (WARNING: Deletes all data!)
npx prisma migrate reset

# Re-seed test data
npx prisma db seed

# Build for production
pnpm build

# Run tests
pnpm test
```

---

## Next Steps After Setup

### 1. Explore the Admin Dashboard
Login as admin and visit: http://localhost:3000/admin

- Manage users
- Create news articles
- View analytics

### 2. Try the AI Assistant
Click the chat icon (bottom-right) or visit: http://localhost:3000/ai-assistant

**Note:** Requires OpenAI API key in `.env.local`

### 3. Join a Study Group
Visit: http://localhost:3000/study-groups

- Browse available groups
- Join or create your own
- Use group chat

### 4. Upload a Resource (as Educator)
Login as educator@ict.gov.zw and:
- Go to educator dashboard
- Click "Upload Resource"
- Fill in details and submit

### 5. Read the Full Manual
For detailed instructions: [SYSTEM_MANUAL.md](SYSTEM_MANUAL.md)

---

## Optional: Enable AI Assistant

### Get OpenAI API Key
1. Go to: https://platform.openai.com/api-keys
2. Create account or login
3. Click "Create new secret key"
4. Copy the key (starts with `sk-`)

### Add to .env.local
```env
OPENAI_API_KEY="sk-your-actual-key-here"
OPENAI_MODEL="gpt-3.5-turbo"
```

### Restart Server
```bash
# Stop with Ctrl+C, then:
pnpm dev
```

**✅ AI Assistant now fully functional!**

---

## Optional: Enable Zoom Integration

### Get Zoom Credentials
1. Go to: https://marketplace.zoom.us/develop/create
2. Create "Server-to-Server OAuth" app
3. Add scopes: meeting:write, meeting:read
4. Copy Account ID, Client ID, Client Secret

### Add to .env.local
```env
ZOOM_ACCOUNT_ID="your-account-id"
ZOOM_CLIENT_ID="your-client-id"
ZOOM_CLIENT_SECRET="your-client-secret"
```

### Restart Server
```bash
pnpm dev
```

**✅ Webinars now auto-create Zoom meetings!**

---

## Production Deployment (Future)

When ready to deploy to production:

1. Create production database
2. Copy environment variables (NOT the .env.local file!)
3. Change `NEXTAUTH_URL` to your domain
4. Set `NODE_ENV="production"`
5. Build: `pnpm build`
6. Start: `pnpm start`

For detailed production setup, see: [DATABASE_MIGRATION_GUIDE.md](DATABASE_MIGRATION_GUIDE.md)

---

## Need Help?

### Documentation
- **Quick Start**: You're reading it! ✓
- **Full Migration Guide**: [DATABASE_MIGRATION_GUIDE.md](DATABASE_MIGRATION_GUIDE.md)
- **System Manual**: [SYSTEM_MANUAL.md](SYSTEM_MANUAL.md)
- **Migration Checklist**: [MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md)

### Troubleshooting
1. Check error message carefully
2. Look in [DATABASE_MIGRATION_GUIDE.md](DATABASE_MIGRATION_GUIDE.md) troubleshooting section
3. Verify PostgreSQL is running
4. Check `.env.local` values
5. Try automated setup script

---

## Success Checklist

- [ ] Node.js installed
- [ ] PostgreSQL installed and running
- [ ] pnpm installed
- [ ] Database created
- [ ] Dependencies installed
- [ ] .env.local configured
- [ ] Migrations run
- [ ] Database seeded
- [ ] Dev server started
- [ ] Can access http://localhost:3000
- [ ] Can login with test account
- [ ] Dashboard loads correctly

**✅ All checked? Congratulations! You're all set!**

---

**Zimbabwe ICT Portal**
**Quick Start Guide v1.0**
**Total Setup Time: 15-20 minutes**
