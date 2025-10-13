const nodemailer = require('nodemailer');

// Test email configuration
async function testEmailConfig() {
    console.log('Testing email configuration...');

    // Check environment variables
    const emailHost = process.env.EMAIL_HOST || 'smtp.gmail.com';
    const emailPort = parseInt(process.env.EMAIL_PORT || '587', 10);
    const emailSecure = process.env.EMAIL_SECURE === 'true';
    const emailUser = process.env.EMAIL_USER || '';
    const emailPassword = process.env.EMAIL_PASSWORD || '';
    const emailFrom = process.env.EMAIL_FROM || emailUser;

    console.log('Email Configuration:');
    console.log(`- Host: ${emailHost}`);
    console.log(`- Port: ${emailPort}`);
    console.log(`- Secure: ${emailSecure}`);
    console.log(`- User: ${emailUser}`);
    console.log(`- From: ${emailFrom}`);
    console.log(`- Password: ${emailPassword ? '[SET]' : '[NOT SET]'}`);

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

        // Send test email
        console.log('Sending test email...');
        const testEmail = {
            from: `"Zimbabwe ICT Portal" <${emailFrom}>`,
            to: emailUser, // Send to self
            subject: 'Email System Test - Zimbabwe ICT Portal',
            html: `
                <h2>Email System Test</h2>
                <p>This is a test email to verify that the email notification system is working correctly.</p>
                <p><strong>Timestamp:</strong> ${new Date().toISOString()}</p>
                <p><strong>Configuration:</strong></p>
                <ul>
                    <li>Host: ${emailHost}</li>
                    <li>Port: ${emailPort}</li>
                    <li>Secure: ${emailSecure}</li>
                </ul>
                <p>If you receive this email, the notification system is properly configured!</p>
            `,
            text: `Email System Test - This is a test email to verify that the email notification system is working correctly. Timestamp: ${new Date().toISOString()}`
        };

        const result = await transporter.sendMail(testEmail);
        console.log('✅ Test email sent successfully!');
        console.log(`Message ID: ${result.messageId}`);

        return true;

    } catch (error) {
        console.error('❌ Email test failed:', error.message);

        if (error.code === 'EAUTH') {
            console.log('Authentication failed. Please check:');
            console.log('1. EMAIL_USER is your full Gmail address');
            console.log('2. EMAIL_PASSWORD is your Gmail App Password (not regular password)');
            console.log('3. 2-Factor Authentication is enabled on your Gmail account');
        } else if (error.code === 'ECONNECTION') {
            console.log('Connection failed. Please check:');
            console.log('1. EMAIL_HOST is correct (smtp.gmail.com)');
            console.log('2. EMAIL_PORT is correct (587 for STARTTLS, 465 for SSL)');
            console.log('3. Network connectivity');
        }

        return false;
    }
}

// Run the test
testEmailConfig()
    .then(success => {
        if (success) {
            console.log('\n🎉 Email system is working correctly!');
            process.exit(0);
        } else {
            console.log('\n❌ Email system needs configuration.');
            process.exit(1);
        }
    })
    .catch(error => {
        console.error('Test failed:', error);
        process.exit(1);
    });
