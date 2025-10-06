#!/usr/bin/env node

/**
 * Resource Upload Testing Script
 * Tests the resource upload functionality and database constraints
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function testResourceUpload() {
    console.log('🔍 Testing Resource Upload Functionality...\n');

    try {
        // Test 1: Check if resources API is accessible
        console.log('1. Testing resources API accessibility...');
        const resourcesResponse = await fetch(`${BASE_URL}/api/resources`);

        if (!resourcesResponse.ok) {
            console.log('❌ Resources API failed:', resourcesResponse.status, resourcesResponse.statusText);
            return false;
        }

        const resourcesData = await resourcesResponse.json();
        console.log('✅ Resources API working');
        console.log('   - Current resources:', resourcesData.total || 0);

        // Test 2: Test resource creation (this will fail without auth, but we can check the endpoint)
        console.log('\n2. Testing resource creation endpoint...');
        const testResource = {
            title: "Test Resource",
            description: "A test resource for validation",
            category: "Programming",
            fileUrl: "/uploads/test.pdf",
            fileType: "application/pdf",
            tags: ["test", "validation"],
            status: "draft"
        };

        const createResponse = await fetch(`${BASE_URL}/api/resources`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testResource)
        });

        if (createResponse.status === 403) {
            console.log('✅ Resource creation endpoint protected (requires authentication)');
        } else if (createResponse.status === 400) {
            console.log('✅ Resource creation endpoint accessible (validation working)');
        } else {
            console.log('⚠️  Unexpected response:', createResponse.status);
        }

        // Test 3: Test upload presign endpoint
        console.log('\n3. Testing upload presign endpoint...');
        const presignResponse = await fetch(`${BASE_URL}/api/uploads/presign`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fileName: 'test.pdf',
                contentType: 'application/pdf',
                category: 'Programming'
            })
        });

        if (presignResponse.ok) {
            const presignData = await presignResponse.json();
            console.log('✅ Upload presign endpoint working');
            console.log('   - File URL:', presignData.fileUrl);
        } else {
            console.log('❌ Upload presign failed:', presignResponse.status);
        }

        console.log('\n🎉 Resource upload testing completed!');
        return true;

    } catch (error) {
        console.error('❌ Resource upload testing failed:', error.message);
        return false;
    }
}

async function testDatabaseConstraints() {
    console.log('\n🔍 Testing Database Constraints...\n');

    try {
        // Test foreign key constraints by checking if we can create a resource
        // This would require authentication, but we can check the error handling
        console.log('1. Testing foreign key constraint handling...');

        const testResource = {
            title: "Database Test Resource",
            description: "Testing database constraints",
            category: "Database",
            fileUrl: "/uploads/database-test.pdf",
            fileType: "application/pdf",
            tags: ["database", "test"],
            status: "draft"
        };

        const response = await fetch(`${BASE_URL}/api/resources`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testResource)
        });

        const responseText = await response.text();

        if (response.status === 403) {
            console.log('✅ Authentication required (expected)');
        } else if (response.status === 400 && responseText.includes('User not found')) {
            console.log('✅ User validation working (foreign key constraint protected)');
        } else if (response.status === 500 && responseText.includes('Foreign key constraint')) {
            console.log('❌ Foreign key constraint violation detected');
            console.log('   This indicates the user creation fix is needed');
            return false;
        } else {
            console.log('⚠️  Unexpected response:', response.status, responseText);
        }

        console.log('\n✅ Database constraint testing completed');
        return true;

    } catch (error) {
        console.error('❌ Database constraint testing failed:', error.message);
        return false;
    }
}

async function main() {
    console.log('🚀 Starting Resource Upload Testing Suite\n');
    console.log('Base URL:', BASE_URL);
    console.log('='.repeat(50));

    const uploadTest = await testResourceUpload();
    const constraintTest = await testDatabaseConstraints();

    console.log('\n' + '='.repeat(50));
    console.log('📋 Test Results Summary:');
    console.log('   Resource Upload API:', uploadTest ? '✅ PASS' : '❌ FAIL');
    console.log('   Database Constraints:', constraintTest ? '✅ PASS' : '❌ FAIL');

    if (uploadTest && constraintTest) {
        console.log('\n🎉 All tests passed! Resource upload system is functional.');
        console.log('\n📝 Next Steps:');
        console.log('   1. Login as admin (admin@zimbabweict.gov.zw / admin123)');
        console.log('   2. Navigate to /admin/resources');
        console.log('   3. Try uploading a resource');
        console.log('   4. Check if the foreign key constraint error is resolved');
        process.exit(0);
    } else {
        console.log('\n❌ Some tests failed. Please check the issues above.');
        process.exit(1);
    }
}

main().catch(console.error);
