# Email Notification System - Setup Guide

## Overview

The Zimbabwe ICT Portal now includes a comprehensive email notification system that sends automated emails to users for:
- 📧 **Password Reset** - Secure password reset via email
- 📚 **New Resources** - Notifications when new learning materials are uploaded
- 📰 **News Updates** - Alerts when new articles are published
- 🎓 **Course Enrollment** - Confirmations when users enroll in courses
- 👋 **Welcome Emails** - Greeting new users when they register

---

## Gmail Setup (Recommended)

### Prerequisites
- A Gmail account
- 2-Factor Authentication enabled on your Gmail account

### Step-by-Step Setup

#### 1. Enable 2-Factor Authentication
1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Click on "2-Step Verification"
3. Follow the prompts to enable 2FA

#### 2. Generate App Password
1. Go to [App Passwords](https://myaccount.google.com/apppasswords)
2. Select "Mail" as the app
3. Select "Other" as the device and enter "Zimbabwe ICT Portal"
4. Click "Generate"
5. **Copy the 16-character password** (you won't see it again!)

#### 3. Configure Environment Variables
Open your `.env` or `.env.local` file and add:

```env
# Email Configuration
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_SECURE="false"
EMAIL_USER="your-email@gmail.com"
EMAIL_PASSWORD="your-16-char-app-password"
EMAIL_FROM="Zimbabwe ICT Portal <your-email@gmail.com>"

# Application Details
APP_NAME="Zimbabwe ICT Portal"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**Important:**
- Replace `your-email@gmail.com` with your actual Gmail address
- Replace `your-16-char-app-password` with the password from step 2
- Use spaces in the app password as shown (e.g., `abcd efgh ijkl mnop`)
- For production, update `NEXT_PUBLIC_APP_URL` to your domain

---

## Alternative Email Providers

### Outlook/Office 365

```env
EMAIL_HOST="smtp-mail.outlook.com"
EMAIL_PORT="587"
EMAIL_SECURE="false"
EMAIL_USER="your-email@outlook.com"
EMAIL_PASSWORD="your-password"
EMAIL_FROM="Zimbabwe ICT Portal <your-email@outlook.com>"
```

### Yahoo Mail

```env
EMAIL_HOST="smtp.mail.yahoo.com"
EMAIL_PORT="587"
EMAIL_SECURE="false"
EMAIL_USER="your-email@yahoo.com"
EMAIL_PASSWORD="your-app-password"
EMAIL_FROM="Zimbabwe ICT Portal <your-email@yahoo.com>"
```

**Note:** Yahoo also requires app passwords. Generate one at [Yahoo Account Security](https://login.yahoo.com/account/security).

### Custom Domain (cPanel/Generic SMTP)

```env
EMAIL_HOST="mail.yourdomain.com"
EMAIL_PORT="587"
EMAIL_SECURE="false"
EMAIL_USER="noreply@yourdomain.com"
EMAIL_PASSWORD="your-password"
EMAIL_FROM="Zimbabwe ICT Portal <noreply@yourdomain.com>"
```

---

## Testing the Email System

### 1. Test Password Reset

1. Go to `/forgot-password`
2. Enter your email address
3. Click "Send Reset Link"
4. Check your inbox for the reset email
5. Click the link and reset your password

### 2. Test New Resource Notification

1. Login as an admin or educator
2. Upload a new resource and set status to "published"
3. All active users will receive an email notification

### 3. Test News Notification

1. Login as an admin
2. Create and publish a new article
3. All active users will receive an email notification

---

## Features

### Password Reset
- Secure token-based reset system
- Tokens expire after 1 hour
- Email contains direct reset link
- Beautiful HTML email template

### Resource Notifications
- Automatically sent when new resources are published
- Includes resource title and category
- Direct link to view the resource
- Sent to all active users

### News Notifications
- Sent when news articles are published
- Includes article title and excerpt
- Direct link to read full article
- Sent to all active users

### Enrollment Confirmations
- Sent immediately upon course enrollment
- Includes course title
- Direct link to start learning

### Welcome Emails
- Sent to new users upon registration
- Introduces platform features
- Direct link to dashboard

---

## Email Templates

All emails use professional, responsive HTML templates with:
- Zimbabwe ICT Portal branding
- Gradient header with portal logo
- Clear call-to-action buttons
- Mobile-friendly design
- Unsubscribe footer (for notifications)

---

## Troubleshooting

### Emails Not Sending

**1. Check Environment Variables**
```bash
# Verify .env file has correct values
cat .env | grep EMAIL
```

**2. Check Gmail Settings**
- Ensure 2FA is enabled
- Verify app password is correct (no typos)
- Check "Less secure app access" is NOT required (use app password instead)

**3. Check Console Logs**
- Look for email error messages in terminal
- Common errors:
  - "Invalid login" - Wrong email or password
  - "Connection timeout" - Check EMAIL_HOST and EMAIL_PORT
  - "Unauthorized" - App password not generated correctly

**4. Test SMTP Connection**
Create a test file `test-email.ts`:

```typescript
import { EmailService } from "@/lib/email"

async function testEmail() {
    const success = await EmailService.sendEmail({
        to: "your-test-email@example.com",
        subject: "Test Email",
        html: "<h1>This is a test</h1>"
    })

    console.log("Email sent:", success)
}

testEmail()
```

### Emails Going to Spam

1. **Use a verified domain** - Gmail addresses may be flagged
2. **Set up SPF records** - For custom domains
3. **Set up DKIM** - For custom domains
4. **Avoid spam triggers** - Don't use all caps, excessive exclamation marks
5. **Test with different providers** - Yahoo, Outlook, Gmail

### Rate Limiting

Gmail has sending limits:
- **Free Gmail**: 500 emails/day
- **Google Workspace**: 2000 emails/day

For high-volume sending:
- Consider SendGrid, Mailgun, or AWS SES
- Implement batch processing with delays
- Add queue system for large broadcasts

---

## Security Best Practices

1. **Never commit `.env` files** - Add to `.gitignore`
2. **Use app passwords** - Never use actual Gmail password
3. **Rotate passwords regularly** - Generate new app passwords periodically
4. **Limit email sending** - Implement rate limiting for user-triggered emails
5. **Validate email addresses** - Check format before sending
6. **Use HTTPS** - Always use secure URLs in production

---

## Production Deployment

### Recommended: Use a Dedicated Email Service

For production, consider using:
- **SendGrid** - 100 free emails/day, easy setup
- **Mailgun** - 5,000 free emails/month
- **AWS SES** - $0.10 per 1,000 emails
- **Postmark** - Excellent deliverability

### Environment Variables for Production

```env
EMAIL_HOST="smtp.sendgrid.net"
EMAIL_PORT="587"
EMAIL_SECURE="false"
EMAIL_USER="apikey"
EMAIL_PASSWORD="your-sendgrid-api-key"
EMAIL_FROM="Zimbabwe ICT Portal <noreply@ict.gov.zw>"
APP_NAME="Zimbabwe ICT Portal"
NEXT_PUBLIC_APP_URL="https://ict.gov.zw"
```

---

## API Reference

### EmailService Methods

#### `sendEmail(options: EmailOptions)`
Send a custom email

```typescript
await EmailService.sendEmail({
    to: "user@example.com",
    subject: "Custom Email",
    html: "<h1>Hello World</h1>"
})
```

#### `sendPasswordResetEmail(email: string, token: string)`
Send password reset email

```typescript
await EmailService.sendPasswordResetEmail(
    "user@example.com",
    "reset-token-here"
)
```

#### `sendWelcomeEmail(email: string, name: string)`
Send welcome email to new users

```typescript
await EmailService.sendWelcomeEmail(
    "newuser@example.com",
    "John Doe"
)
```

#### `sendNewResourceEmail(email, name, resourceTitle, category)`
Send new resource notification

```typescript
await EmailService.sendNewResourceEmail(
    "user@example.com",
    "Jane Smith",
    "Python Programming 101",
    "Programming"
)
```

#### `sendNewNewsEmail(email, name, title, excerpt, slug)`
Send news article notification

```typescript
await EmailService.sendNewNewsEmail(
    "user@example.com",
    "John Doe",
    "New ICT Policy Announced",
    "The government has announced...",
    "new-ict-policy-2024"
)
```

---

## Support

For issues or questions:
- Check the troubleshooting section above
- Review server logs for detailed error messages
- Contact the development team

---

**Last Updated:** 2025-01-10
