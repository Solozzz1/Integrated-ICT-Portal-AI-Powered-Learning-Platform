# Zoom Meetings Guide
## Zimbabwe ICT Portal - Meeting Scheduling & Management

This guide explains how educators and admins can schedule meetings and how all users can join them.

---

## 🎯 **Overview**

The Zimbabwe ICT Portal integrates with Zoom to provide virtual learning sessions. The system supports:

- **Meeting Scheduling**: Admins and Educators can create meetings
- **Meeting Management**: Edit, reschedule, and cancel meetings
- **Public Access**: All authenticated users can view and join meetings
- **Notifications**: Automatic notifications when meetings are scheduled

---

## 👥 **User Roles & Permissions**

### **Admin (ADMIN)**
- ✅ Schedule new meetings
- ✅ View all meetings
- ✅ Edit any meeting
- ✅ Reschedule any meeting
- ✅ Cancel any meeting
- ✅ Start meetings as host
- ✅ Join meetings as participant

### **Educator (EDUCATOR)**
- ✅ Schedule new meetings
- ✅ View all meetings
- ✅ Edit own meetings
- ✅ Reschedule own meetings
- ✅ Cancel own meetings
- ✅ Start own meetings as host
- ✅ Join other meetings as participant

### **Student (STUDENT)**
- ✅ View all meetings
- ✅ Join meetings as participant
- ❌ Cannot schedule meetings
- ❌ Cannot edit meetings

---

## 📅 **How to Schedule a Meeting (Admin & Educator)**

### **Step 1: Access Meeting Management**
1. Login to your account
2. Navigate to **Admin Dashboard** → **Zoom Meetings**
3. Or go directly to: `http://localhost:3000/admin/zoom`

### **Step 2: Create New Meeting**
1. Click the **"Schedule Meeting"** button
2. Fill in the meeting details:
   - **Meeting Topic** (required): e.g., "Python Programming Workshop"
   - **Description** (optional): Brief description of the session
   - **Start Date & Time** (required): Must be in the future
   - **Duration** (required): 15-480 minutes (default: 60 minutes)
3. Click **"Schedule Meeting"**

### **Step 3: Meeting Created**
- Meeting is saved to the database
- Zoom meeting is created (if Zoom credentials are configured)
- All users receive notifications about the new meeting
- Meeting appears in the meetings list

---

## 🔧 **Meeting Management Features**

### **View Meetings**
- All scheduled meetings are displayed in a list
- Shows meeting topic, date, time, duration, and timezone
- Displays meeting ID and host information

### **Copy Join URL**
- Click **"Copy Join URL"** to copy the meeting link
- Share with participants via email, chat, or other channels

### **Join Meeting**
- Click **"Join Meeting"** to open the Zoom meeting in a new tab
- Available to all authenticated users

### **Start as Host**
- Click **"Start as Host"** to start the meeting
- Only available to the meeting host (creator)
- Opens the Zoom meeting with host controls

### **Reschedule Meeting**
- Click **"Reschedule"** button
- Enter new date and time (format: YYYY-MM-DDTHH:mm)
- Meeting is updated in the database and Zoom

### **Cancel Meeting**
- Click **"Cancel"** button
- Confirm cancellation
- Meeting is removed from the database and Zoom

---

## 👨‍🎓 **How to Join a Meeting (All Users)**

### **Method 1: Via Webinars Page**
1. Login to your account
2. Navigate to **Webinars** from the main menu
3. Or go directly to: `http://localhost:3000/webinars`
4. Browse upcoming meetings
5. Click **"Join Webinar"** button
6. Meeting opens in a new tab

### **Method 2: Via Direct Link**
1. Get the meeting join URL from the host
2. Click the link or paste it in your browser
3. Zoom will open automatically

### **Method 3: Via Meeting ID**
1. Open Zoom app or website
2. Click "Join Meeting"
3. Enter the Meeting ID provided by the host
4. Enter your name and join

---

## 📊 **Meeting Statistics**

The meeting management dashboard displays:

- **Total Meetings**: Number of scheduled sessions
- **This Week**: Upcoming meetings in the next 7 days
- **Total Duration**: Sum of all meeting durations in minutes

---

## 🔔 **Notifications**

When a meeting is scheduled:
- All users receive a notification
- Notification includes meeting topic, date, and time
- Users can click the notification to view meeting details

---

## ⚙️ **Zoom API Configuration**

### **Required Environment Variables**
```env
ZOOM_ACCOUNT_ID="your-zoom-account-id"
ZOOM_CLIENT_ID="your-zoom-client-id"
ZOOM_CLIENT_SECRET="your-zoom-client-secret"
TIMEZONE="Africa/Harare"
```

### **Without Zoom Credentials**
If Zoom credentials are not configured:
- Meetings are still saved to the database
- Placeholder URLs are generated
- System functions normally for testing
- Real Zoom meetings are not created

### **With Zoom Credentials**
When properly configured:
- Real Zoom meetings are created via API
- Actual join and start URLs are generated
- Meetings appear in Zoom dashboard
- Full Zoom functionality is available

---

## 🧪 **Testing the Feature**

### **Test as Educator**
1. Login with educator credentials:
   - Email: `john.mukamuri@ictportal.co.zw`
   - Password: `Educator123!@#`
2. Navigate to `/admin/zoom`
3. Create a test meeting
4. Verify meeting appears in the list
5. Test join URL and start URL

### **Test as Student**
1. Login with student credentials:
   - Email: `student1@ictportal.co.zw`
   - Password: `Student123!@#`
2. Navigate to `/webinars`
3. Verify you can see scheduled meetings
4. Test join meeting functionality
5. Verify you cannot access `/admin/zoom` (should redirect)

### **Test as Admin**
1. Login with admin credentials:
   - Email: `admin@ictportal.co.zw`
   - Password: `Admin123!@#`
2. Navigate to `/admin/zoom`
3. Create, edit, reschedule, and cancel meetings
4. Verify all management features work

---

## 🚨 **Troubleshooting**

### **Cannot Access Meeting Management**
- **Issue**: Redirected to login page
- **Solution**: Ensure you're logged in as ADMIN or EDUCATOR

### **Meeting Creation Fails**
- **Issue**: Error when creating meeting
- **Solution**: 
  - Check Zoom credentials in `.env.local`
  - Verify start time is in the future
  - Ensure topic is at least 5 characters

### **Join URL Not Working**
- **Issue**: Join URL doesn't open Zoom
- **Solution**:
  - Check if Zoom credentials are configured
  - Verify meeting hasn't been cancelled
  - Try copying URL and pasting in browser

### **Notifications Not Received**
- **Issue**: Users don't receive meeting notifications
- **Solution**:
  - Check notification service configuration
  - Verify email settings (if using email notifications)
  - Check browser notification permissions

---

## 📋 **API Endpoints**

### **Create Meeting**
- **Endpoint**: `POST /api/zoom/create-meeting`
- **Auth**: Required (ADMIN or EDUCATOR)
- **Body**:
  ```json
  {
    "topic": "Meeting Topic",
    "description": "Optional description",
    "startTime": "2025-10-15T14:00:00",
    "duration": 60,
    "hostId": "user-id"
  }
  ```

### **List Meetings**
- **Endpoint**: `GET /api/zoom/meetings`
- **Auth**: Required (ADMIN or EDUCATOR)
- **Response**: Array of meetings

### **Update Meeting**
- **Endpoint**: `PATCH /api/zoom/meetings/[id]`
- **Auth**: Required (ADMIN or EDUCATOR)
- **Body**:
  ```json
  {
    "scheduledFor": "2025-10-16T15:00:00"
  }
  ```

### **Delete Meeting**
- **Endpoint**: `DELETE /api/zoom/meetings/[id]`
- **Auth**: Required (ADMIN or EDUCATOR)

### **List Public Webinars**
- **Endpoint**: `GET /api/webinars`
- **Auth**: Required (any authenticated user)
- **Query Params**: `category`, `status`, `upcoming`

---

## ✅ **Feature Checklist**

- [x] Admins can schedule meetings
- [x] Educators can schedule meetings
- [x] All users can view meetings
- [x] All users can join meetings
- [x] Hosts can start meetings
- [x] Meetings can be rescheduled
- [x] Meetings can be cancelled
- [x] Meeting statistics displayed
- [x] Notifications sent on creation
- [x] Zoom API integration
- [x] Fallback for missing credentials
- [x] Role-based access control
- [x] Public webinars page

---

## 🎉 **Summary**

The Zoom meeting feature is fully functional with:
- ✅ **Educator Access**: Educators can schedule and manage meetings
- ✅ **Student Access**: Students can view and join meetings
- ✅ **Admin Control**: Admins have full management capabilities
- ✅ **Public Viewing**: All users can see upcoming meetings
- ✅ **Secure**: Role-based access control enforced
- ✅ **Flexible**: Works with or without Zoom credentials

**The feature is ready for production use! 🚀**
