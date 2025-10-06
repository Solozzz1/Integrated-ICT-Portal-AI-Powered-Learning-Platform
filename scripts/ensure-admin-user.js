#!/usr/bin/env node

/**
 * Ensure Admin User Script
 * Creates an admin user if none exists to prevent foreign key constraint violations
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function ensureAdminUser() {
    console.log('🔍 Checking for admin user...');

    try {
        // Check if any admin users exist
        const adminUsers = await prisma.user.findMany({
            where: { role: 'ADMIN' }
        });

        if (adminUsers.length > 0) {
            console.log('✅ Admin users found:', adminUsers.length);
            adminUsers.forEach(user => {
                console.log(`   - ${user.name || 'No name'} (${user.email})`);
            });
            return;
        }

        console.log('⚠️  No admin users found. Creating default admin user...');

        // Create default admin user
        const hashedPassword = await bcrypt.hash('admin123', 12);

        const adminUser = await prisma.user.create({
            data: {
                email: 'admin@zimbabweict.gov.zw',
                name: 'System Administrator',
                passwordHash: hashedPassword,
                role: 'ADMIN',
                isActive: true,
            }
        });

        console.log('✅ Default admin user created:');
        console.log(`   - Email: ${adminUser.email}`);
        console.log(`   - Name: ${adminUser.name}`);
        console.log(`   - Password: admin123`);
        console.log('   - Role: ADMIN');
        console.log('');
        console.log('⚠️  IMPORTANT: Change the default password after first login!');

    } catch (error) {
        console.error('❌ Error ensuring admin user:', error.message);
        throw error;
    }
}

async function checkDatabaseConnection() {
    try {
        await prisma.$connect();
        console.log('✅ Database connection successful');
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        return false;
    }
}

async function main() {
    console.log('🚀 Ensuring Admin User Exists\n');

    const connected = await checkDatabaseConnection();
    if (!connected) {
        console.log('❌ Cannot proceed without database connection');
        process.exit(1);
    }

    try {
        await ensureAdminUser();
        console.log('\n🎉 Admin user setup completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Failed to ensure admin user:', error.message);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main().catch(console.error);
