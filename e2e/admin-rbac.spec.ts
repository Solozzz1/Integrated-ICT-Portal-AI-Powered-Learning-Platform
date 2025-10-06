import { test, expect, request } from '@playwright/test'

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3000'

test.describe('Admin RBAC - unauthorized user', () => {
    test('admin APIs should return 403 without session', async () => {
        const api = await request.newContext()

        const analytics = await api.get(`${BASE_URL}/api/analytics`)
        expect(analytics.status()).toBe(403)

        const users = await api.get(`${BASE_URL}/api/users`)
        expect(users.status()).toBe(403)

        const settings = await api.get(`${BASE_URL}/api/admin/settings`)
        expect(settings.status()).toBe(403)

        const health = await api.get(`${BASE_URL}/api/admin/system-health`)
        expect(health.status()).toBe(403)

        const activity = await api.get(`${BASE_URL}/api/admin/recent-activity`)
        expect(activity.status()).toBe(403)
    })

    test('admin pages should not expose admin content without session', async ({ request }) => {
        const adminPage = await request.get(`${BASE_URL}/admin`)
        expect(adminPage.ok()).toBeTruthy()
        const html = await adminPage.text()
        expect(html.toLowerCase()).toContain('access denied')

        const dashboard = await request.get(`${BASE_URL}/admin/dashboard`)
        expect(dashboard.ok()).toBeTruthy()
        const dashHtml = await dashboard.text()
        expect(dashHtml.toLowerCase()).toContain('access denied')

        const analytics = await request.get(`${BASE_URL}/admin/analytics`)
        expect(analytics.ok()).toBeTruthy()
        const analyticsHtml = await analytics.text()
        expect(analyticsHtml.toLowerCase()).toContain('access denied')

        const settings = await request.get(`${BASE_URL}/admin/settings`)
        expect(settings.ok()).toBeTruthy()
        const settingsHtml = await settings.text()
        expect(settingsHtml.toLowerCase()).toContain('access denied')
    })
})


