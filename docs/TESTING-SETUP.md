# Testing Setup Guide
## Creating Admin and Educator Accounts for Realistic Testing

This guide will walk you through setting up the database and creating test accounts for comprehensive testing of the Zimbabwe ICT Portal.

---

## 🚀 **Step 1: Environment Setup**

### 1.1 Create Environment File
Create a `.env.local` file in your project root:

```bash
# Copy the template
cp env.template .env.local
```

### 1.2 Configure Database
Update your `.env.local` file with your database configuration:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/ict_portal"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-super-secret-key-here"

# OAuth Providers (Optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"

# OpenAI (Optional)
OPENAI_API_KEY="your-openai-api-key"
OPENAI_MODEL="gpt-3.5-turbo"

# Zoom API (Optional)
ZOOM_ACCOUNT_ID="your-zoom-account-id"
ZOOM_CLIENT_ID="your-zoom-client-id"
ZOOM_CLIENT_SECRET="your-zoom-client-secret"

# Sentry (Optional)
NEXT_PUBLIC_SENTRY_DSN="your-sentry-dsn"
SENTRY_AUTH_TOKEN="your-sentry-auth-token"
SENTRY_ORG="your-sentry-org"
SENTRY_PROJECT="ict-portal"

# File Storage
STORAGE_TYPE="local"
S3_BUCKET="your-s3-bucket"
S3_REGION="your-s3-region"
S3_ACCESS_KEY_ID="your-s3-access-key"
S3_SECRET_ACCESS_KEY="your-s3-secret-key"

# Application Settings
TIMEZONE="Africa/Harare"
NEXT_PUBLIC_TIMEZONE="Africa/Harare"
```

---

## 🗄️ **Step 2: Database Setup**

### 2.1 Install Dependencies
```bash
pnpm install
```

### 2.2 Set up PostgreSQL Database
Create a new PostgreSQL database:

```sql
-- Connect to PostgreSQL
psql -U postgres

-- Create database
CREATE DATABASE ict_portal;

-- Create user (optional)
CREATE USER ict_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE ict_portal TO ict_user;
```

### 2.3 Run Database Migrations
```bash
# Generate Prisma client
pnpm prisma generate

# Run migrations
pnpm prisma migrate dev

# This will create all the necessary tables
```

---

## 👥 **Step 3: Create Test Accounts**

### 3.1 Method 1: Using the Custom Script
```bash
# Run the test account creation script
npx ts-node prisma/create-test-accounts.ts
```

### 3.2 Method 2: Using Prisma Studio
```bash
# Open Prisma Studio
pnpm prisma studio

# Navigate to http://localhost:5555
# Click on "User" table
# Click "Add record" to create new users
```

### 3.3 Method 3: Using the API
Start the development server and use the API:

```bash
# Start development server
pnpm dev

# Use the API to create users (requires admin authentication)
```

---

## 🔑 **Step 4: Test Account Credentials**

After running the setup, you'll have the following test accounts:

### **Admin Account**
- **Email:** `admin@ictportal.co.zw`
- **Password:** `Admin123!@#`
- **Role:** `ADMIN`
- **Permissions:** Full system access, user management, content management

### **Educator Accounts**
- **Email:** `john.mukamuri@ictportal.co.zw`
- **Password:** `Educator123!@#`
- **Role:** `EDUCATOR`
- **Permissions:** Create content, manage resources, moderate forum

- **Email:** `sarah.mutasa@ictportal.co.zw`
- **Password:** `Educator123!@#`
- **Role:** `EDUCATOR`

- **Email:** `tendai.chigwada@ictportal.co.zw`
- **Password:** `Educator123!@#`
- **Role:** `EDUCATOR`

### **Student Accounts**
- **Email:** `student1@ictportal.co.zw`
- **Password:** `Student123!@#`
- **Role:** `STUDENT`
- **Permissions:** Access resources, participate in forum, use AI assistant

- **Email:** `student2@ictportal.co.zw`
- **Password:** `Student123!@#`
- **Role:** `STUDENT`

- **Email:** `student3@ictportal.co.zw`
- **Password:** `Student123!@#`
- **Role:** `STUDENT`

---

## 🧪 **Step 5: Testing Scenarios**

### 5.1 Admin Testing
1. **Login as Admin:**
   - Go to `/login`
   - Use admin credentials
   - Verify admin dashboard access

2. **User Management:**
   - Navigate to `/admin/users`
   - Test user creation, editing, role changes
   - Test user activation/deactivation

3. **Content Management:**
   - Navigate to `/admin/resources`
   - Test file upload and resource management
   - Navigate to `/admin/news`
   - Test news article creation and management

4. **System Administration:**
   - Navigate to `/admin/analytics`
   - Check system statistics
   - Navigate to `/admin/files`
   - Test file management

### 5.2 Educator Testing
1. **Login as Educator:**
   - Use educator credentials
   - Verify access to content creation features

2. **Resource Management:**
   - Navigate to `/admin/resources`
   - Test resource creation and editing
   - Test resource publishing workflow

3. **Forum Moderation:**
   - Navigate to `/forum`
   - Test post creation and moderation
   - Test reply functionality

4. **Zoom Integration:**
   - Navigate to `/admin/zoom`
   - Test meeting creation and management

### 5.3 Student Testing
1. **Login as Student:**
   - Use student credentials
   - Verify limited access to admin features

2. **Resource Access:**
   - Navigate to `/resources`
   - Test resource browsing and downloading
   - Test search and filtering

3. **Forum Participation:**
   - Navigate to `/forum`
   - Test post creation and replies
   - Test threaded discussions

4. **AI Assistant:**
   - Navigate to `/ai-assistant`
   - Test conversation functionality
   - Test conversation history

---

## 🔧 **Step 6: Manual Account Creation**

If you need to create additional accounts manually:

### 6.1 Using Prisma Studio
```bash
# Start Prisma Studio
pnpm prisma studio

# Navigate to User table
# Click "Add record"
# Fill in the required fields:
# - email: unique email address
# - name: display name
# - passwordHash: use bcrypt hash
# - role: ADMIN, EDUCATOR, or STUDENT
# - isActive: true/false
```

### 6.2 Using Database Query
```sql
-- Connect to your database
-- Insert a new user (password needs to be hashed)
INSERT INTO "User" (
  id,
  email,
  name,
  "passwordHash",
  role,
  "isActive",
  "createdAt"
) VALUES (
  'cuid-generated-id',
  'newuser@example.com',
  'New User Name',
  '$2a$10$hashedpassword', -- Use bcrypt hash
  'STUDENT',
  true,
  NOW()
);
```

### 6.3 Using the API
```bash
# Create a new user via API (requires admin authentication)
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-admin-token" \
  -d '{
    "email": "newuser@example.com",
    "name": "New User",
    "password": "SecurePassword123!",
    "role": "STUDENT"
  }'
```

---

## 🛠️ **Step 7: Troubleshooting**

### Common Issues and Solutions

#### 7.1 Database Connection Issues
```bash
# Check if PostgreSQL is running
sudo service postgresql status

# Restart PostgreSQL
sudo service postgresql restart

# Check database connection
psql -h localhost -U username -d ict_portal
```

#### 7.2 Migration Issues
```bash
# Reset database (WARNING: This will delete all data)
pnpm prisma migrate reset

# Generate new migration
pnpm prisma migrate dev --name fix-issue

# Check migration status
pnpm prisma migrate status
```

#### 7.3 Authentication Issues
```bash
# Check NextAuth configuration
# Verify NEXTAUTH_SECRET is set
# Check NEXTAUTH_URL matches your domain

# Clear NextAuth sessions
# Delete cookies and restart browser
```

#### 7.4 Permission Issues
```bash
# Check file permissions
chmod 755 uploads/
chown -R www-data:www-data uploads/

# Check database permissions
GRANT ALL PRIVILEGES ON DATABASE ict_portal TO your_user;
```

---

## 📋 **Step 8: Testing Checklist**

### Pre-Testing Checklist
- [ ] Database is running and accessible
- [ ] Environment variables are configured
- [ ] Dependencies are installed
- [ ] Migrations are up to date
- [ ] Test accounts are created

### Admin Testing Checklist
- [ ] Can login with admin credentials
- [ ] Can access admin dashboard
- [ ] Can manage users (create, edit, delete)
- [ ] Can manage resources (upload, edit, delete)
- [ ] Can manage news articles
- [ ] Can access analytics dashboard
- [ ] Can manage system settings

### Educator Testing Checklist
- [ ] Can login with educator credentials
- [ ] Can access resource management
- [ ] Can create and edit content
- [ ] Can moderate forum posts
- [ ] Can create Zoom meetings
- [ ] Cannot access user management (should be restricted)

### Student Testing Checklist
- [ ] Can login with student credentials
- [ ] Can browse and download resources
- [ ] Can participate in forum discussions
- [ ] Can use AI assistant
- [ ] Cannot access admin features (should be restricted)
- [ ] Can view news articles

---

## 🎯 **Quick Start Commands**

```bash
# 1. Install dependencies
pnpm install

# 2. Set up environment
cp env.template .env.local
# Edit .env.local with your database URL

# 3. Set up database
pnpm prisma generate
pnpm prisma migrate dev

# 4. Create test accounts
npx ts-node prisma/create-test-accounts.ts

# 5. Start development server
pnpm dev

# 6. Open in browser
# http://localhost:3000
```

---

## 📞 **Support**

If you encounter any issues during setup:

1. Check the troubleshooting section above
2. Verify all environment variables are set correctly
3. Ensure PostgreSQL is running and accessible
4. Check the console for error messages
5. Review the logs in your terminal

**The Zimbabwe ICT Portal is now ready for comprehensive testing! 🚀**
