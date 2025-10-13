const { NotificationServiceEnhanced } = require('../lib/notifications-enhanced');

async function testNotifications() {
    console.log('Testing notification system...');

    try {
        // Test 1: Broadcast new resource notification
        console.log('1. Testing new resource notification...');
        const resourceResult = await NotificationServiceEnhanced.broadcastNewResource(
            'Test Learning Resource',
            'Technology',
            'test-resource-id'
        );
        console.log(`✅ Resource notification sent to ${resourceResult} users`);

        // Test 2: Broadcast new news notification
        console.log('2. Testing new news notification...');
        const newsResult = await NotificationServiceEnhanced.broadcastNewNews(
            'Test News Article',
            'This is a test news article to verify email notifications are working properly.',
            'test-news-slug'
        );
        console.log(`✅ News notification sent to ${newsResult} users`);

        console.log('\n🎉 All notification tests completed successfully!');
        console.log('Check your email inbox for the test notifications.');

    } catch (error) {
        console.error('❌ Notification test failed:', error);
        process.exit(1);
    }
}

// Run the test
testNotifications()
    .then(() => {
        console.log('\n✅ Notification system is working correctly!');
        process.exit(0);
    })
    .catch(error => {
        console.error('Test failed:', error);
        process.exit(1);
    });
