# Zimbabwe ICT Portal - System Manual
**Complete User & Administrator Guide**
**Version:** 1.0
**Date:** 2025-10-06

---

## Table of Contents

### Getting Started
1. [Introduction](#1-introduction)
2. [System Requirements](#2-system-requirements)
3. [User Roles](#3-user-roles)
4. [Getting Started](#4-getting-started)

### User Features
5. [Student Features](#5-student-features)
6. [Educator Features](#6-educator-features)
7. [Admin Features](#7-admin-features)

### Core Modules
8. [Learning Resources](#8-learning-resources)
9. [News & Updates](#9-news--updates)
10. [Discussion Forum](#10-discussion-forum)
11. [Study Groups](#11-study-groups)
12. [AI Learning Assistant](#12-ai-learning-assistant)
13. [Webinars & Meetings](#13-webinars--meetings)

### Advanced Features
14. [Innovation Lab](#14-innovation-lab)
15. [Analytics & Reports](#15-analytics--reports)
16. [Notifications](#16-notifications)
17. [Profile Management](#17-profile-management)

### Administration
18. [User Management](#18-user-management)
19. [Content Management](#19-content-management)
20. [System Settings](#20-system-settings)

### Appendix
21. [FAQ](#21-faq)
22. [Troubleshooting](#22-troubleshooting)
23. [Keyboard Shortcuts](#23-keyboard-shortcuts)
24. [API Documentation](#24-api-documentation)

---

## 1. Introduction

### 1.1 What is Zimbabwe ICT Portal?

The Zimbabwe ICT Portal is a comprehensive digital learning platform designed to:
- Provide access to ICT education resources
- Facilitate online learning and collaboration
- Connect students, educators, and industry professionals
- Promote digital literacy across Zimbabwe
- Foster innovation and technology skills development

### 1.2 Key Features

**For Students:**
- 📚 Access to courses and learning materials
- 💬 AI-powered learning assistant
- 👥 Study groups and peer collaboration
- 🎯 Progress tracking and achievements
- 📰 Stay updated with ICT news

**For Educators:**
- 📤 Upload and manage learning resources
- 👨‍🏫 Create and host webinars
- 📊 Track student progress
- 💡 Share knowledge through forums
- 🎓 Manage student enrollments

**For Administrators:**
- 👤 User management
- 📝 Content moderation
- 📈 Analytics and reporting
- ⚙️ System configuration
- 🔒 Security and access control

### 1.3 System Overview

```
┌─────────────────────────────────────────────────────────┐
│               Zimbabwe ICT Portal                        │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Learning Resources  │  Discussion Forum  │  News        │
│  Study Groups        │  AI Assistant      │  Webinars    │
│  Innovation Lab      │  Progress Tracking │  Analytics   │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 2. System Requirements

### 2.1 For Users (Accessing the Platform)

**Minimum Requirements:**
- **Browser**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Internet**: 2 Mbps minimum (5 Mbps recommended)
- **Screen**: 1024x768 minimum resolution
- **JavaScript**: Must be enabled

**Recommended for Best Experience:**
- **Browser**: Latest version of Chrome or Edge
- **Internet**: 10 Mbps or higher
- **Screen**: 1920x1080 or higher
- **Device**: Desktop or laptop (tablets supported, mobile responsive)

### 2.2 For Administrators (Hosting the Platform)

See [DATABASE_MIGRATION_GUIDE.md](DATABASE_MIGRATION_GUIDE.md) for complete setup requirements.

**Production Server Requirements:**
- **OS**: Windows Server 2019+, Ubuntu 20.04+, or similar
- **RAM**: 4GB minimum (8GB recommended)
- **Storage**: 50GB minimum SSD
- **Database**: PostgreSQL 14+ (100GB+ for production)
- **Node.js**: v18.0.0 or higher

---

## 3. User Roles

### 3.1 Student (STUDENT)

**Permissions:**
- ✅ View learning resources
- ✅ Enroll in courses
- ✅ Join study groups
- ✅ Participate in forums
- ✅ Use AI assistant
- ✅ Track personal progress
- ❌ Cannot upload resources
- ❌ Cannot manage users
- ❌ Cannot moderate content

**Dashboard Access:** `/dashboard`

### 3.2 Educator (EDUCATOR)

**Permissions:**
- ✅ All student permissions, plus:
- ✅ Upload learning resources
- ✅ Create courses and modules
- ✅ Host webinars
- ✅ Moderate forum discussions
- ✅ View student analytics
- ✅ Create study groups
- ❌ Cannot manage users (except in own groups)
- ❌ Cannot access admin settings

**Dashboard Access:** `/educator`

### 3.3 Administrator (ADMIN)

**Permissions:**
- ✅ All educator permissions, plus:
- ✅ Full user management
- ✅ Content management and moderation
- ✅ System configuration
- ✅ Analytics and reporting
- ✅ News article creation
- ✅ Access all system features

**Dashboard Access:** `/admin`

### 3.4 Guest (GUEST)

**Permissions:**
- ✅ View public pages
- ✅ Browse news articles
- ❌ Cannot access courses or resources
- ❌ Cannot participate in forums
- ❌ Cannot use AI assistant

---

## 4. Getting Started

### 4.1 Registration

1. **Navigate to Registration Page**:
   - Visit: `http://your-portal.com/login`
   - Click "Sign up here" below the login form

2. **Fill Registration Form**:
   ```
   Full Name: [Your full name]
   Email: [Your email address]
   Password: [8+ chars, uppercase, lowercase, number]
   Confirm Password: [Same as above]
   Role: [Select: Student or Educator]
   Department: [Optional]
   Phone: [Optional]
   ```

3. **Submit Registration**:
   - Click "Create Account"
   - Wait for success message
   - You'll be redirected to login page

4. **First Login**:
   - Use your email and password to login
   - Complete your profile (recommended)
   - Explore the dashboard

### 4.2 Login

1. **Access Login Page**: Navigate to `/login`
2. **Enter Credentials**:
   - Email address
   - Password
3. **Click "Sign In"**
4. **Dashboard loads** based on your role

**Test Accounts (Development):**
```
Admin:
  Email: admin@ict.gov.zw
  Password: admin123

Educator:
  Email: educator@ict.gov.zw
  Password: educator123

Student:
  Email: student@ict.gov.zw
  Password: student123
```

### 4.3 Password Reset

1. Click "Forgot your password?" on login page
2. Enter your email address
3. Click "Send Reset Link"
4. Check your email for reset instructions
5. Click the reset link
6. Enter new password
7. Login with new password

### 4.4 First-Time Setup

After first login:

1. **Complete Your Profile**:
   - Click your name (top-right)
   - Select "Profile"
   - Add profile picture
   - Fill in bio and interests
   - Set learning goals

2. **Explore Features**:
   - Browse learning resources
   - Join a study group
   - Ask the AI assistant a question
   - Check the news feed

3. **Customize Settings**:
   - Set notification preferences
   - Choose your learning topics
   - Customize dashboard widgets

---

## 5. Student Features

### 5.1 Student Dashboard

**Access:** `/dashboard`

**Dashboard Sections:**

1. **Stats Overview**:
   - Courses enrolled
   - Courses completed
   - Study hours this week
   - Achievement points

2. **Tabs**:
   - Overview (default view)
   - Courses (your enrollments)
   - Progress (learning analytics)
   - Achievements (earned badges)
   - News (latest updates)

3. **Widgets**:
   - Recent activity
   - Upcoming events
   - Learning progress chart
   - Study group updates
   - Recommended courses

### 5.2 Enrolling in Courses

1. **Browse Resources**: Navigate to `/resources`

2. **Search for Courses**:
   - Use search bar
   - Filter by category
   - Filter by difficulty level
   - Sort by newest/downloads

3. **View Course Details**:
   - Click on a course card
   - Read description and prerequisites
   - Check course modules
   - Review learning outcomes

4. **Enroll**:
   - Click "Enroll Now" button
   - Enrollment confirmed
   - Course appears in your dashboard

5. **Start Learning**:
   - Access course from dashboard
   - Complete modules in order
   - Track your progress

### 5.3 Study Groups

**Creating a Study Group:**

1. Navigate to `/study-groups`
2. Click "Create Study Group"
3. Fill in details:
   ```
   Group Name: [e.g., "Web Development Study Group"]
   Description: [Purpose and goals]
   Topic: [Main subject area]
   Max Members: [2-100, default 10]
   Privacy: [Public/Private]
   ```
4. Click "Create Group"
5. Invite members or wait for join requests

**Joining a Study Group:**

1. Navigate to `/study-groups`
2. Browse available groups
3. Click on a group to view details
4. Click "Join Group" button
5. Start collaborating!

**Group Features:**
- **Overview Tab**: Group info, members, next meeting
- **Members Tab**: List of all members, roles
- **Meetings Tab**: Scheduled sessions
- **Chat Tab**: Real-time group messaging

### 5.4 Progress Tracking

**View Your Progress:**

1. Go to Dashboard
2. Click "Progress" tab
3. See:
   - Course completion percentages
   - Time spent learning
   - Modules completed
   - Learning streak
   - Goals progress

**Set Learning Goals:**

1. Dashboard → "Goals" section
2. Click "New Goal"
3. Define goal:
   ```
   Title: [e.g., "Complete Python Course"]
   Target Date: [Select date]
   Category: [Course/Skill/Project/Certification]
   Priority: [Low/Medium/High]
   ```
4. Track progress automatically

### 5.5 Achievements

**Earning Achievements:**

Achievements are earned by:
- Completing courses (100% progress)
- Study streaks (7+ consecutive days)
- Forum participation (helpful replies)
- Study group leadership
- High quiz scores

**View Achievements:**

1. Dashboard → "Achievements" tab
2. See:
   - Total achievement points
   - Badges earned
   - Progress toward next achievement
   - Leaderboard position (optional)

**Achievement Categories:**
- 🎯 Learning (course completion)
- 🔥 Participation (engagement)
- 🏆 Milestones (major accomplishments)
- ⭐ Special (unique achievements)

---

## 6. Educator Features

### 6.1 Educator Dashboard

**Access:** `/educator`

**Dashboard Sections:**

1. **Educator Stats**:
   - Total students
   - Active courses
   - Resources uploaded
   - Webinars hosted

2. **Tabs**:
   - Overview (stats and analytics)
   - Students (enrolled learners)
   - Resources (your content)
   - Analytics (detailed metrics)
   - News (ICT updates)

3. **Quick Actions**:
   - Upload Resource
   - Create Webinar
   - View Analytics
   - Manage Students

### 6.2 Uploading Resources

1. **Navigate**: Educator Dashboard → "Upload Resource"

2. **Fill Resource Form**:
   ```
   Title: [Resource name]
   Description: [What students will learn]
   Category: [Select category]
   File URL: [Upload or link to file]
   File Type: [PDF/Video/Document]
   Tags: [Keywords for search]
   Difficulty: [Beginner/Intermediate/Advanced]
   Duration: [Estimated time to complete]
   Status: [Draft/Published/Review]
   ```

3. **Add Course Details** (for courses):
   ```
   Prerequisites: [Required knowledge]
   Learning Outcomes: [What students will achieve]
   Is Course: [Yes/No checkbox]
   ```

4. **Create Modules** (if course):
   - Click "Add Module"
   - Define module title and content
   - Set module order
   - Specify duration

5. **Submit**:
   - Click "Upload Resource"
   - Resource published or sent for review

### 6.3 Managing Students

**View Enrolled Students:**

1. Educator Dashboard → "Students" tab
2. See list of all students in your courses
3. Filter by:
   - Course
   - Progress status
   - Enrollment date

**Student Analytics:**
- Completion rates
- Time spent on modules
- Quiz scores
- Last accessed date
- Learning progress charts

### 6.4 Creating Webinars

1. **Navigate**: Educator Dashboard → "Create Webinar"

2. **Fill Webinar Form**:
   ```
   Topic: [Webinar title]
   Description: [What will be covered]
   Scheduled Date/Time: [Select from calendar]
   Duration: [15-480 minutes]
   Max Participants: [Default 100]
   Category: [General/Training/Workshop]
   ```

3. **Zoom Integration** (if configured):
   - Auto-generates Zoom meeting
   - Provides join URL
   - Sends calendar invites

4. **Submit & Promote**:
   - Click "Create Webinar"
   - Share join link with students
   - Webinar appears in upcoming events

### 6.5 Forum Moderation

**Moderator Permissions:**
- Pin important discussions
- Lock threads to prevent replies
- Edit any post/reply
- Delete inappropriate content

**Moderation Actions:**

1. View Forum: `/forum`
2. Click on any post
3. Click "⋮" menu (top-right)
4. Select action:
   - **Pin Post**: Makes it stick to top
   - **Lock Post**: Prevents new replies
   - **Edit**: Modify content
   - **Delete**: Remove post (careful!)

---

## 7. Admin Features

### 7.1 Admin Dashboard

**Access:** `/admin`

**Dashboard Overview:**

1. **System Stats**:
   - Total users (by role)
   - Active sessions
   - Resources count
   - Forum posts count

2. **Quick Actions**:
   - User Management
   - News Management
   - Resource Management
   - System Health
   - Analytics Dashboard

3. **Recent Activity**:
   - New user registrations
   - Recent content uploads
   - System errors
   - Security alerts

### 7.2 User Management

**Access:** `/admin/users`

**User List Features:**
- Search by name or email
- Filter by role (Admin/Educator/Student)
- Filter by status (Active/Inactive)
- Pagination (20 users per page)

**User Actions:**

1. **View User Details**:
   - Click on user row
   - See full profile
   - View activity history
   - Check enrollment data

2. **Edit User**:
   - Click "Edit" button
   - Modify:
     - Name
     - Email
     - Role (promote/demote)
     - Active status
     - Password (reset)
   - Click "Save Changes"

3. **Create User**:
   - Click "Add User" button
   - Fill form:
     ```
     Name: [Full name]
     Email: [Unique email]
     Password: [8+ chars, complex]
     Role: [ADMIN/EDUCATOR/STUDENT]
     Status: [Active/Inactive]
     ```
   - Click "Create User"

4. **Delete User**:
   - Click "Delete" button
   - Confirm deletion
   - **Warning**: Cannot delete last admin!

### 7.3 News Management

**Access:** `/admin/news`

**Creating News Articles:**

1. Click "Create News Article"
2. Fill news form:
   ```
   Title: [Article headline]
   Content: [Rich text editor - full HTML]
   Excerpt: [Short summary, 500 chars max]
   Category: [Policy/Education/Technology/Innovation]
   Tags: [Keywords, max 10]
   Image URL: [Featured image]
   Featured: [Yes/No checkbox]
   SEO Title: [60 chars max]
   SEO Description: [160 chars max]
   Published: [Yes/No]
   ```

3. **Rich Text Editor Features**:
   - Bold, italic, underline
   - Headings (H1-H6)
   - Lists (bulleted, numbered)
   - Links and images
   - Code blocks
   - Quotes

4. **Preview & Publish**:
   - Preview before publishing
   - Save as draft
   - Publish immediately

**Managing Articles:**
- Edit existing articles
- Archive old content
- View analytics (views, reads)
- Featured articles appear first

### 7.4 Resource Management

**Access:** `/admin/resources`

**Review Submissions:**

1. View resources with status "Review"
2. Check content quality:
   - Title and description accurate
   - File accessible
   - Category appropriate
   - Tags relevant

3. Take action:
   - **Approve**: Change status to "Published"
   - **Request Changes**: Comment and set back to "Draft"
   - **Reject**: Delete resource

**Delete Resources:**
- Click "Delete" on resource
- Confirm action
- **Warning**: This removes resource for all enrolled students!

---

## 8. Learning Resources

### 8.1 Browsing Resources

**Access:** `/resources`

**Page Features:**

1. **Search Bar**:
   - Type keywords
   - Searches title, description, category, tags
   - Real-time results

2. **Filters**:
   - Category (Web Dev, Programming, Security, etc.)
   - File Type (PDF, Video, Document)
   - Status (Published only for students)
   - Difficulty (Beginner/Intermediate/Advanced)

3. **Sorting**:
   - Newest first (default)
   - Most downloads
   - Alphabetical

4. **Resource Cards Display**:
   - Title
   - Category badge
   - Download count
   - File type icon
   - Short description

### 8.2 Viewing Resource Details

Click on any resource to see:

**Resource Information:**
- Full description
- Prerequisites
- Learning outcomes
- Difficulty level
- Estimated duration
- Tags

**Course Modules** (if applicable):
- Module list
- Module descriptions
- Completion status

**Actions:**
- Download file
- Enroll in course
- Add to favorites (future)
- Share resource

### 8.3 Course Progress

**Tracking Progress:**

1. Enroll in course
2. Access course from dashboard
3. Complete modules in sequence
4. Progress auto-tracked:
   - Percentage complete
   - Modules finished
   - Time spent
   - Last accessed

**Completion:**
- Reach 100% progress
- Earn achievement
- Certificate generated (future)
- Move to "Completed" section

---

## 9. News & Updates

### 9.1 News Feed

**Access:** `/news`

**Features:**

1. **Article List**:
   - Featured articles at top
   - Latest articles first
   - Category badges
   - Excerpt preview
   - View count

2. **Categories**:
   - All (default)
   - Policy
   - Education
   - Technology
   - Innovation

3. **Pagination**:
   - 12 articles per page
   - Page navigation at bottom

### 9.2 Reading Articles

**Article Page:**

1. **Header**:
   - Full title
   - Category and tags
   - Author name
   - Publication date
   - View count

2. **Content**:
   - Formatted HTML
   - Images and media
   - Code blocks (if any)
   - Proper typography

3. **Related Articles**:
   - Similar content suggestions
   - Same category articles

---

## 10. Discussion Forum

### 10.1 Forum Overview

**Access:** `/forum`

**Features:**

1. **Post List**:
   - Pinned posts at top
   - Locked posts marked
   - Reply count
   - Like count
   - View count
   - Last activity timestamp

2. **Categories**:
   - All Discussions
   - Questions
   - Announcements
   - General

3. **Sorting**:
   - Recent Activity (default)
   - Most Liked
   - Most Replied
   - Newest

### 10.2 Creating Posts

1. **Click "New Post"** button

2. **Fill Post Form**:
   ```
   Title: [Your question or topic, 3-200 chars]
   Content: [Detailed description, 1-50,000 chars]
   Category: [Select appropriate category]
   Tags: [Keywords, max 10, 30 chars each]
   ```

3. **Submit Post**:
   - Click "Create Post"
   - Post appears in forum
   - Notification sent to followers

### 10.3 Replying to Posts

1. Click on any post to view
2. Read original post and replies
3. Scroll to reply box at bottom
4. Type your reply (1-10,000 chars)
5. Click "Post Reply"
6. Reply appears below post
7. Author gets notified

**Threaded Replies:**
- Click "Reply" on specific comment
- Creates nested conversation
- Easier to follow discussions

### 10.4 Liking & Engagement

**Like Posts:**
- Click ❤️ icon on any post
- Like count increments
- Unlike by clicking again

**Like Replies:**
- Click ❤️ icon on replies
- Shows appreciation
- Helps identify helpful answers

**Post Views:**
- Auto-tracked when viewing
- Shows popularity
- Helps identify hot topics

---

## 11. Study Groups

### 11.1 Study Groups Overview

**Access:** `/study-groups`

**What are Study Groups?**
- Collaborative learning spaces
- Group chat functionality
- Scheduled meetings
- Member management
- Role-based permissions

### 11.2 Creating Study Groups

1. Click "Create Study Group"

2. Fill Group Details:
   ```
   Name: [Group name, 3-100 chars]
   Description: [Purpose and goals, 10-500 chars]
   Topic: [Main subject, 1-50 chars]
   Max Members: [2-100, default 10]
   Privacy: [Public or Private]
   ```

3. Submit:
   - You become group owner
   - Group appears in listings
   - Share with friends

### 11.3 Group Roles

**Owner:**
- Created the group
- Full control
- Can change settings
- Can promote/demote members
- Cannot leave (unless sole member)

**Moderator:**
- Promoted by owner
- Can schedule meetings
- Can remove members
- Cannot change group settings

**Member:**
- Regular participant
- Can chat
- Can attend meetings
- Can leave anytime

### 11.4 Group Features

**Chat Tab:**
- Real-time messaging
- Message history
- Member notifications
- Max 2000 chars per message

**Meetings Tab:**
- Schedule study sessions
- Title and description
- Date/time picker
- Zoom URL (optional)
- Duration (15-480 mins)
- Notifications sent

**Settings** (Owner only):
- Change group name
- Update description
- Adjust max members
- Change privacy

**Members Tab:**
- View all members
- See roles
- Join date
- Last active

### 11.5 Leaving Groups

**As Member:**
1. Open group page
2. Click "Leave Group" button
3. Confirm action
4. Removed from group

**As Owner:**
- Cannot leave if other members exist
- Must transfer ownership first
- Or remove all members
- Then can leave (deletes group)

---

## 12. AI Learning Assistant

### 12.1 AI Assistant Overview

**Two Interfaces:**

1. **Chat Widget** (Quick Access):
   - Floating button (bottom-right)
   - Available on all dashboards
   - Quick questions
   - Minimizable
   - Conversation saved

2. **Full AI Assistant Page**:
   - Access: `/ai-assistant`
   - Full-screen interface
   - Conversation management
   - Quick action buttons
   - Complete chat history

### 12.2 Using the Chat Widget

1. **Open Widget**:
   - Click chat button (bottom-right)
   - Widget expands

2. **Ask Questions**:
   - Type in message box
   - Max 500 characters
   - Press Enter or click Send
   - AI responds in ~2-5 seconds

3. **Widget Controls**:
   - Minimize: Click minimize button
   - Close: Click X button
   - Full Page: Click "Open Full AI Assistant"

4. **Conversation Persists**:
   - Continues across page navigations
   - Saved for future reference

### 12.3 Full AI Assistant Page

**Features:**

1. **Conversation Sidebar**:
   - Recent conversations (last 5)
   - Click to load conversation
   - "New Chat" button
   - Date and message count

2. **Quick Actions** (Pre-defined prompts):
   - Course Recommendations
   - Coding Help
   - Cybersecurity Tips
   - Career Guidance

3. **Main Chat Area**:
   - Full message history
   - User messages (right, blue)
   - AI messages (left, gray)
   - Timestamp on each
   - Copy, like/dislike buttons

4. **Input Area**:
   - Large text box
   - Max 2000 characters
   - Send button
   - Disabled while AI typing

### 12.4 AI Capabilities

**What AI Can Help With:**
- ✅ Course recommendations
- ✅ Programming explanations
- ✅ Cybersecurity advice
- ✅ Career guidance (Zimbabwe ICT sector)
- ✅ Study tips
- ✅ Technology concepts
- ✅ Learning path suggestions

**What AI Cannot Do:**
- ❌ Access your personal data
- ❌ Enroll you in courses
- ❌ Grade assignments
- ❌ Provide official certifications
- ❌ Give financial advice

### 12.5 AI Best Practices

**Getting Better Answers:**

1. **Be Specific**:
   - ❌ "Help with coding"
   - ✅ "Explain Python loops with examples"

2. **Provide Context**:
   - ❌ "Which course?"
   - ✅ "I'm a beginner interested in web development. Which course should I start with?"

3. **Follow Up**:
   - Ask clarifying questions
   - Build on previous conversation
   - AI remembers recent context

4. **Use Quick Actions**:
   - Pre-written effective prompts
   - Good starting points
   - Can modify after sending

---

## 13. Webinars & Meetings

### 13.1 Webinar List

**Access:** `/webinars` or Dashboard → "Upcoming Events"

**Features:**
- Upcoming webinars
- Past webinars (recordings)
- Host information
- Participant count
- Date and time
- Duration

### 13.2 Joining Webinars

1. **Find Webinar**:
   - Browse webinar list
   - Click on webinar card

2. **Register**:
   - Click "Register" button
   - Confirmation message
   - Added to your schedule

3. **Join Meeting**:
   - Click "Join" button (when live)
   - Redirects to Zoom
   - Enter meeting with one click

4. **Participate**:
   - Video on/off
   - Microphone on/off
   - Chat with participants
   - Raise hand for questions

### 13.3 Hosting Webinars (Educators)

1. **Create Webinar**:
   - Educator Dashboard → "Create Webinar"
   - Fill details (topic, date, duration)
   - Zoom auto-configured

2. **Start Webinar**:
   - Click "Start" button
   - Opens Zoom with host controls
   - Participants join via link

3. **Manage Session**:
   - Share screen
   - Enable/disable participant features
   - Record session
   - End meeting

---

## 14. Innovation Lab

### 14.1 Project Submission

**Access:** `/innovation`

**Submitting a Project:**

1. Click "Submit Project"

2. Fill Project Form:
   ```
   Title: [Project name]
   Description: [What it does]
   Category: [Mobile/Web/IoT/AI/Blockchain/Other]
   Tags: [Keywords]
   GitHub URL: [Repository link]
   Demo URL: [Live demo]
   Team Members: [Collaborators]
   Budget: [Estimated cost]
   Timeline: [Duration]
   Requirements: [What you need]
   Deliverables: [What you'll produce]
   ```

3. Submit:
   - Status: "Draft" initially
   - Can edit before final submission
   - Click "Submit for Review"

**Project Status Flow:**
```
Draft → Submitted → Under Review → Approved/Rejected
      → In Development → Completed
```

### 14.2 Project Collaboration

**Finding Mentors:**
- Browse available mentors
- Request mentorship
- Get expert guidance

**Team Management:**
- Invite team members
- Assign roles
- Track contributions

**Project Updates:**
- Post progress updates
- Share milestones
- Upload deliverables

---

## 15. Analytics & Reports

### 15.1 Student Analytics

**Access:** Dashboard → "Progress" tab

**Metrics Available:**
- Total courses enrolled
- Courses completed
- Average completion rate
- Total study time
- Learning streak
- Achievement points
- Progress by category

**Visualizations:**
- Progress bar charts
- Time spent graphs
- Completion pie charts
- Goal tracking

### 15.2 Educator Analytics

**Access:** Educator Dashboard → "Analytics" tab

**Metrics:**
- Total students
- Active enrollments
- Resource downloads
- Average completion rate
- Student engagement

**Student Insights:**
- Top performers
- Students needing help
- Drop-off points in courses
- Popular resources

### 15.3 Admin Analytics

**Access:** `/admin/analytics`

**System Metrics:**
- Total users (by role)
- New registrations (trends)
- Active users (DAU/MAU)
- Resource uploads
- Forum activity
- Webinar attendance

**Reports:**
- User growth over time
- Content engagement
- System health
- Export as CSV/PDF

---

## 16. Notifications

### 16.1 Notification Types

**Course Updates:**
- New module added
- Course completion
- Certificate available

**Achievements:**
- New badge earned
- Milestone reached
- Leaderboard position

**Forum Activity:**
- Reply to your post
- Post liked
- Mentioned in discussion

**Study Groups:**
- New message in group
- Meeting scheduled
- Member joined/left

**System:**
- Password changed
- Profile updated
- Security alerts

### 16.2 Managing Notifications

**View Notifications:**
- Click bell icon (top-right)
- Dropdown shows recent (5)
- "View All" for complete list

**Mark as Read:**
- Click on notification
- Auto-marked as read
- Badge count decreases

**Notification Settings:**
- Profile → Settings → Notifications
- Enable/disable by type:
  - ✅ Email notifications
  - ✅ In-app notifications
  - ✅ Push notifications (future)

---

## 17. Profile Management

### 17.1 Viewing Profile

**Access:**
- Click your name (top-right)
- Select "Profile"
- Or visit `/profile`

**Profile Sections:**

1. **Basic Info**:
   - Name
   - Email
   - Role badge
   - Join date
   - Profile picture

2. **Bio**:
   - About yourself
   - Interests
   - Skills

3. **Stats** (Student):
   - Courses completed
   - Achievement points
   - Study hours
   - Rank/level

4. **Links**:
   - LinkedIn
   - GitHub
   - Portfolio

### 17.2 Editing Profile

1. Click "Edit Profile" button

2. Update Fields:
   ```
   Name: [Your full name]
   Bio: [About you]
   Interests: [Tags/topics]
   Skill Level: [Beginner/Intermediate/Advanced]
   Learning Goals: [Your goals]
   Time Zone: [Africa/Harare]
   Profile Image: [Upload or URL]
   LinkedIn: [Profile URL]
   GitHub: [Username or URL]
   Portfolio: [Website URL]
   ```

3. Save Changes:
   - Click "Save Profile"
   - Success message shown
   - Profile updated

### 17.3 Changing Password

1. Profile → "Change Password"

2. Enter:
   ```
   Current Password: [Your current password]
   New Password: [8+ chars, complex]
   Confirm New Password: [Same as above]
   ```

3. Click "Update Password"

4. **Security Requirements:**
   - Min 8 characters
   - At least 1 uppercase letter
   - At least 1 lowercase letter
   - At least 1 number

---

## 18. User Management

### 18.1 User Roles & Permissions

See [Section 3: User Roles](#3-user-roles) for detailed breakdown.

**Changing User Roles:**

1. Admin Dashboard → Users
2. Find user
3. Click "Edit"
4. Change "Role" dropdown
5. Save changes
6. User's dashboard changes on next login

### 18.2 Deactivating Users

**Deactivate:**
- Admin → Users → Edit User
- Uncheck "Active" checkbox
- Save
- User cannot login
- Data preserved

**Reactivate:**
- Same process, check "Active"
- User can login again

**Delete:**
- Permanently removes user
- Deletes all associated data
- Cannot be undone
- Use deactivate instead if unsure

---

## 19. Content Management

### 19.1 Content Moderation

**Review Queue:**
- Admin Dashboard → "Content Review"
- Shows pending resources, posts
- Approve/reject/request changes

**Moderation Actions:**

**For Resources:**
- Approve → Published
- Reject → Notify uploader
- Request Changes → Back to draft

**For Forum Posts:**
- Pin → Stays at top
- Lock → No more replies
- Delete → Remove content
- Edit → Fix issues

### 19.2 Featured Content

**Featuring News:**
- Admin → News → Edit Article
- Check "Featured" box
- Featured articles appear first
- Max 3 featured recommended

**Promoting Resources:**
- Set status to "Published"
- Add comprehensive tags
- Upload high-quality content
- Popular resources rise naturally

---

## 20. System Settings

### 20.1 Configuration

**Access:** Admin Dashboard → Settings

**General Settings:**
- Site name
- Site description
- Contact email
- Support URL
- Terms of Service
- Privacy Policy

**Upload Settings:**
- Max file size (default 10MB)
- Allowed file types
- Upload directory

**Email Settings:**
- SMTP server
- Email templates
- Notification frequency

**Security Settings:**
- Session timeout
- Password requirements
- Two-factor authentication (future)

### 20.2 System Health

**Monitoring:**
- Database connection status
- API response times
- Error logs
- Disk usage
- Memory usage

**Maintenance:**
- Clear cache
- Optimize database
- Backup data
- Update system

---

## 21. FAQ

### General Questions

**Q: How do I reset my password?**
A: Click "Forgot password" on login page, enter your email, and follow the reset link sent to your inbox.

**Q: Can I enroll in multiple courses?**
A: Yes! There's no limit to course enrollments.

**Q: Are certificates provided?**
A: Certificate generation is planned for future releases.

**Q: Is the AI assistant free?**
A: Yes, for all registered users. OpenAI API costs are covered by the platform.

### Student Questions

**Q: How do I track my progress?**
A: Go to Dashboard → Progress tab to see all your course progress, achievements, and study hours.

**Q: Can I download resources?**
A: Yes, click the download button on any resource detail page.

**Q: How do I join a study group?**
A: Go to `/study-groups`, browse groups, and click "Join Group" on any public group.

### Educator Questions

**Q: How do I upload a course?**
A: Educator Dashboard → Upload Resource, fill the form, check "Is Course", and add modules.

**Q: Can I see student progress?**
A: Yes, Educator Dashboard → Students tab shows all enrolled students and their progress.

**Q: How do I host a webinar?**
A: Create a webinar from your dashboard. If Zoom is configured, a meeting is auto-created.

### Admin Questions

**Q: How do I add an admin user?**
A: Admin → Users → Create User, select role "ADMIN", and save.

**Q: Can I delete the last admin?**
A: No, the system prevents deleting the last admin account for security.

**Q: How do I moderate content?**
A: Use the moderation tools in Forum and News sections to pin, lock, edit, or delete content.

---

## 22. Troubleshooting

### Login Issues

**Problem:** "Invalid email or password"

**Solutions:**
1. Check Caps Lock is off
2. Verify email is correct
3. Try password reset
4. Contact admin if persists

**Problem:** "Account is inactive"

**Solution:**
- Contact administrator
- Your account may have been deactivated
- Admin can reactivate in User Management

### Upload Issues

**Problem:** "File too large"

**Solution:**
- Max file size is 10MB by default
- Compress file or split into parts
- Contact admin to increase limit

**Problem:** "Invalid file type"

**Solution:**
- Check allowed file types: PDF, video, documents
- Convert to supported format
- Contact admin for exceptions

### Performance Issues

**Problem:** Slow loading

**Solutions:**
1. Check internet connection (min 2 Mbps)
2. Clear browser cache
3. Try different browser
4. Close unnecessary tabs
5. Contact admin if system-wide

**Problem:** AI responses slow

**Solutions:**
- OpenAI API may be experiencing delays
- Wait a few seconds longer
- Try again if timeout occurs
- Check system status

### Browser Compatibility

**Recommended Browsers:**
- ✅ Chrome 90+ (best experience)
- ✅ Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+

**Enable JavaScript:**
- Required for full functionality
- Check browser settings
- Allow JavaScript for this site

---

## 23. Keyboard Shortcuts

### Global Shortcuts

```
Ctrl + / : Search site
Ctrl + K : AI Assistant
Ctrl + N : Notifications
Ctrl + D : Dashboard
Esc      : Close modals
```

### Forum Shortcuts

```
N : New post
R : Reply to post
L : Like post
↑ : Previous post
↓ : Next post
```

### Editor Shortcuts

```
Ctrl + B : Bold
Ctrl + I : Italic
Ctrl + U : Underline
Ctrl + K : Insert link
Ctrl + Enter : Submit
```

---

## 24. API Documentation

### 24.1 Public API Endpoints

**Base URL:** `https://your-domain.com/api`

**Authentication:**
- Required for most endpoints
- Uses NextAuth session cookies
- Include credentials in requests

**Common Endpoints:**

```
GET  /api/resources          - List resources
GET  /api/resources/:id      - Get resource details
POST /api/resources          - Create resource (Educator+)

GET  /api/news               - List news articles
GET  /api/news/:id           - Get article details
POST /api/news               - Create article (Admin)

GET  /api/forum/posts        - List forum posts
POST /api/forum/posts        - Create post
POST /api/forum/replies      - Reply to post

POST /api/chat               - Send AI message
GET  /api/chat/conversations - List conversations

GET  /api/study-groups       - List study groups
POST /api/study-groups       - Create group
POST /api/study-groups/:id/join - Join group
```

### 24.2 Response Format

**Success Response:**
```json
{
  "data": { ... },
  "success": true
}
```

**Error Response:**
```json
{
  "error": "Error message",
  "details": { ... },
  "success": false
}
```

**Status Codes:**
- 200: Success
- 400: Bad Request (validation error)
- 401: Unauthorized (not logged in)
- 403: Forbidden (insufficient permissions)
- 404: Not Found
- 500: Server Error

---

## Appendix A: Glossary

**Enrollment:** Registering for a course to access its content
**Module:** A section or chapter within a course
**Achievement:** A badge earned for completing specific tasks
**Study Group:** A collaborative learning space with chat and meetings
**Webinar:** An online seminar or workshop
**AI Assistant:** AI-powered chatbot for learning support
**Moderator:** User with elevated permissions in forums or groups
**Dashboard:** Personalized homepage showing user's data and activities
**Resource:** Learning material (course, video, PDF, etc.)

---

## Appendix B: Contact & Support

**Technical Support:**
- Email: support@ict.gov.zw
- Phone: +263 XXX XXXX
- Hours: Mon-Fri, 8am-5pm CAT

**Report Issues:**
- Use "Report Bug" in Help menu
- Include screenshot if possible
- Describe steps to reproduce

**Feature Requests:**
- Email: feedback@ict.gov.zw
- Include detailed description
- Explain use case

**Emergency Contact:**
- System outages
- Security concerns
- Critical bugs

---

**System Manual Version:** 1.0
**Last Updated:** 2025-10-06
**Zimbabwe ICT Portal**
