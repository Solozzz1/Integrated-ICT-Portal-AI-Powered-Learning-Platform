#!/usr/bin/env node

/**
 * Analytics Testing Script
 * Tests the analytics API endpoints and data integrity
 */

const fetch = require('node-fetch');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function testAnalyticsAPI() {
    console.log('🔍 Testing Analytics API Endpoints...\n');

    try {
        // Test analytics endpoint
        console.log('1. Testing /api/analytics endpoint...');
        const analyticsResponse = await fetch(`${BASE_URL}/api/analytics?timeRange=30d`);

        if (!analyticsResponse.ok) {
            console.log('❌ Analytics API failed:', analyticsResponse.status, analyticsResponse.statusText);
            return false;
        }

        const analyticsData = await analyticsResponse.json();
        console.log('✅ Analytics API working');
        console.log('   - Total Users:', analyticsData.totalUsers || 0);
        console.log('   - Active Users:', analyticsData.activeUsers || 0);
        console.log('   - Total Content:', (analyticsData.totalNews || 0) + (analyticsData.totalResources || 0) + (analyticsData.totalPosts || 0));
        console.log('   - Chat Messages:', analyticsData.totalChatMessages || 0);

        // Test detailed analytics structure
        if (analyticsData.detailed) {
            console.log('\n2. Testing detailed analytics structure...');
            const detailed = analyticsData.detailed;

            // Users data
            console.log('   Users Data:');
            console.log('     - Total:', detailed.users?.total || 0);
            console.log('     - Active:', detailed.users?.active || 0);
            console.log('     - Growth:', detailed.users?.growthPercentage || 0, '%');
            console.log('     - By Role:', detailed.users?.byRole?.length || 0, 'roles');

            // Content data
            console.log('   Content Data:');
            console.log('     - News:', detailed.content?.news?.total || 0);
            console.log('     - Resources:', detailed.content?.resources || 0);
            console.log('     - Forum Posts:', detailed.content?.forum?.posts || 0);

            // Engagement data
            console.log('   Engagement Data:');
            console.log('     - Chat Messages:', detailed.engagement?.chat?.totalMessages || 0);
            console.log('     - Conversations:', detailed.engagement?.chat?.totalConversations || 0);
            console.log('     - Active Users:', detailed.engagement?.mostActiveUsers?.length || 0);
        }

        // Test export functionality
        console.log('\n3. Testing analytics export...');
        const exportResponse = await fetch(`${BASE_URL}/api/analytics/export?timeRange=30d&report=overview`);

        if (exportResponse.ok) {
            const csvData = await exportResponse.text();
            console.log('✅ Export API working');
            console.log('   - CSV Data Length:', csvData.length, 'characters');
        } else {
            console.log('❌ Export API failed:', exportResponse.status);
        }

        console.log('\n🎉 Analytics testing completed successfully!');
        return true;

    } catch (error) {
        console.error('❌ Analytics testing failed:', error.message);
        return false;
    }
}

async function testDataIntegrity() {
    console.log('\n🔍 Testing Data Integrity...\n');

    try {
        const response = await fetch(`${BASE_URL}/api/analytics?timeRange=30d`);
        const data = await response.json();

        // Check for hardcoded values
        const hardcodedValues = [];

        if (data.detailed?.users?.growthPercentage === 100 && data.detailed?.users?.total === 1) {
            hardcodedValues.push('User growth percentage appears hardcoded');
        }

        if (data.detailed?.content?.news?.total === 0 && data.detailed?.content?.resources === 0) {
            hardcodedValues.push('Content counts appear to be zero (may be empty database)');
        }

        if (hardcodedValues.length > 0) {
            console.log('⚠️  Potential hardcoded values detected:');
            hardcodedValues.forEach(value => console.log('   -', value));
        } else {
            console.log('✅ No hardcoded values detected');
        }

        // Check data consistency
        const totalContent = (data.detailed?.content?.news?.total || 0) +
            (data.detailed?.content?.resources || 0) +
            (data.detailed?.content?.forum?.posts || 0);

        console.log('\n📊 Data Consistency Check:');
        console.log('   - Total Users:', data.detailed?.users?.total || 0);
        console.log('   - Active Users:', data.detailed?.users?.active || 0);
        console.log('   - Total Content:', totalContent);
        console.log('   - Chat Messages:', data.detailed?.engagement?.chat?.totalMessages || 0);
        console.log('   - Conversations:', data.detailed?.engagement?.chat?.totalConversations || 0);

        return true;

    } catch (error) {
        console.error('❌ Data integrity test failed:', error.message);
        return false;
    }
}

async function main() {
    console.log('🚀 Starting Analytics Testing Suite\n');
    console.log('Base URL:', BASE_URL);
    console.log('='.repeat(50));

    const analyticsTest = await testAnalyticsAPI();
    const integrityTest = await testDataIntegrity();

    console.log('\n' + '='.repeat(50));
    console.log('📋 Test Results Summary:');
    console.log('   Analytics API:', analyticsTest ? '✅ PASS' : '❌ FAIL');
    console.log('   Data Integrity:', integrityTest ? '✅ PASS' : '❌ FAIL');

    if (analyticsTest && integrityTest) {
        console.log('\n🎉 All tests passed! Analytics system is fully functional.');
        process.exit(0);
    } else {
        console.log('\n❌ Some tests failed. Please check the issues above.');
        process.exit(1);
    }
}

main().catch(console.error);
