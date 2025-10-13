const nodemailer = require('nodemailer');

// Test email notifications directly
async function testEmailNotifications() {
    console.log('Testing email notification system...');

    // Environment variables are loaded from the shell

    const emailHost = process.env.EMAIL_HOST || 'smtp.gmail.com';
    const emailPort = parseInt(process.env.EMAIL_PORT || '587', 10);
    const emailSecure = process.env.EMAIL_SECURE === 'true';
    const emailUser = process.env.EMAIL_USER || '';
    const emailPassword = process.env.EMAIL_PASSWORD || '';
    const emailFrom = process.env.EMAIL_FROM || emailUser;
    const appName = process.env.APP_NAME || 'Zimbabwe ICT Portal';
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    if (!emailUser || !emailPassword) {
        console.error('❌ Email credentials not configured!');
        console.log('Please set EMAIL_USER and EMAIL_PASSWORD in your .env file');
        return false;
    }

    try {
        // Create transporter
        const transporter = nodemailer.createTransport({
            host: emailHost,
            port: emailPort,
            secure: emailSecure,
            auth: {
                user: emailUser,
                pass: emailPassword,
            },
        });

        // Verify connection
        console.log('Verifying SMTP connection...');
        await transporter.verify();
        console.log('✅ SMTP connection verified successfully!');

        // Test 1: New Resource Notification
        console.log('1. Sending new resource notification...');
        const resourceEmail = {
            from: `${appName} <${emailFrom}>`,
            to: emailUser,
            subject: `📚 New Learning Resource Available! - ${appName}`,
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                        .resource-card { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #667eea; }
                        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>📚 New Learning Resource Available!</h1>
                        </div>
                        <div class="content">
                            <h2>Hello Test User,</h2>
                            <p>A new learning resource has been added to ${appName}:</p>
                            <div class="resource-card">
                                <h3>Test Learning Resource</h3>
                                <p><strong>Category:</strong> Technology</p>
                            </div>
                            <p>Start learning today and expand your knowledge!</p>
                            <a href="${appUrl}/resources" class="button">View Resource</a>
                        </div>
                        <div class="footer">
                            <p>&copy; ${new Date().getFullYear()} ${appName}. All rights reserved.</p>
                            <p><a href="${appUrl}/settings" style="color: #666;">Unsubscribe from notifications</a></p>
                        </div>
                    </div>
                </body>
                </html>
            `,
            text: `New Learning Resource Available - A new Technology resource "Test Learning Resource" has been added to ${appName}. Start learning today and expand your knowledge!`
        };

        const resourceResult = await transporter.sendMail(resourceEmail);
        console.log('✅ Resource notification sent successfully!');
        console.log(`Message ID: ${resourceResult.messageId}`);

        // Test 2: New News Notification
        console.log('2. Sending new news notification...');
        const newsEmail = {
            from: `${appName} <${emailFrom}>`,
            to: emailUser,
            subject: `📰 New Article Published! - ${appName}`,
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                        .news-card { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #667eea; }
                        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>📰 New Article Published!</h1>
                        </div>
                        <div class="content">
                            <h2>Hello Test User,</h2>
                            <p>A new article has been published on ${appName}:</p>
                            <div class="news-card">
                                <h3>Test News Article</h3>
                                <p>This is a test news article to verify email notifications are working properly.</p>
                            </div>
                            <p>Read the full article to stay informed!</p>
                            <a href="${appUrl}/news/test-news-slug" class="button">Read Article</a>
                        </div>
                        <div class="footer">
                            <p>&copy; ${new Date().getFullYear()} ${appName}. All rights reserved.</p>
                            <p><a href="${appUrl}/settings" style="color: #666;">Unsubscribe from notifications</a></p>
                        </div>
                    </div>
                </body>
                </html>
            `,
            text: `New Article Published - A new article "Test News Article" has been published on ${appName}. This is a test news article to verify email notifications are working properly.`
        };

        const newsResult = await transporter.sendMail(newsEmail);
        console.log('✅ News notification sent successfully!');
        console.log(`Message ID: ${newsResult.messageId}`);

        console.log('\n🎉 All email notification tests completed successfully!');
        console.log('Check your email inbox for the test notifications.');

        return true;

    } catch (error) {
        console.error('❌ Email notification test failed:', error.message);
        return false;
    }
}

// Run the test
testEmailNotifications()
    .then(success => {
        if (success) {
            console.log('\n✅ Email notification system is working correctly!');
            process.exit(0);
        } else {
            console.log('\n❌ Email notification system needs configuration.');
            process.exit(1);
        }
    })
    .catch(error => {
        console.error('Test failed:', error);
        process.exit(1);
    });
