import { test, expect, request } from '@playwright/test'

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3001'

test.describe('Admin API smoke - 403 without auth', () => {
    test('users, analytics, settings, health require ADMIN', async () => {
        const api = await request.newContext()
        const endpoints = [
            '/api/users',
            '/api/analytics',
            '/api/admin/settings',
            '/api/admin/system-health',
            '/api/admin/recent-activity'
        ]
        for (const ep of endpoints) {
            const res = await api.get(`${BASE_URL}${ep}`)
            expect(res.status(), ep).toBe(403)
        }
    })
})

test.describe('Admin API smoke - 200 with admin auth', () => {
    test.use({ storageState: 'e2e/.auth/admin.json' })

    test('admin endpoints return 200', async ({ request }) => {
        const okEndpoints = [
            '/api/users',
            '/api/analytics',
            '/api/admin/settings',
            '/api/admin/system-health',
            '/api/admin/recent-activity'
        ]
        for (const ep of okEndpoints) {
            const res = await request.get(`${BASE_URL}${ep}`)
            expect(res.status(), ep).toBe(200)
        }
    })
})


