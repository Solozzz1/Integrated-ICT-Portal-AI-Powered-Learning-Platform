import { test, expect } from '@playwright/test'

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3001'
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL || 'admin@ictportal.co.zw'
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD || 'Admin123!@#'

async function uiLogin(page: any, email: string, password: string) {
    // Try common login locations/selectors
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' }).catch(() => null)
    if (!page.url().includes('/login')) {
        await page.goto(`${BASE_URL}/auth/login`, { waitUntil: 'domcontentloaded' }).catch(() => null)
    }

    // Flexible field filling (try multiple strategies)
    const emailFilled = await (async () => {
        const candidates = [
            page.getByLabel(/email/i),
            page.locator('input[name="email"]'),
            page.getByPlaceholder(/email/i),
            page.locator('input[type="email"]')
        ]
        for (const c of candidates) {
            if (await c.count()) {
                await c.first().fill(email)
                return true
            }
        }
        return false
    })()

    const passwordFilled = await (async () => {
        const candidates = [
            page.getByLabel(/password/i),
            page.locator('input[name="password"]'),
            page.getByPlaceholder(/password/i),
            page.locator('input[type="password"]')
        ]
        for (const c of candidates) {
            if (await c.count()) {
                await c.first().fill(password)
                return true
            }
        }
        return false
    })()

    expect(emailFilled && passwordFilled).toBeTruthy()

    const submit = page.getByRole('button', { name: /sign in|login|log in|submit/i })
    if (await submit.count()) {
        await submit.first().click()
    } else {
        // Fallback to first button
        await page.locator('button').first().click()
    }

    // Wait for redirect or admin indicator
    await page.waitForLoadState('domcontentloaded')
}

test.describe('Admin authenticated flows (happy path)', () => {
    test('login as admin and access admin pages', async ({ page, context }) => {
        await uiLogin(page, ADMIN_EMAIL, ADMIN_PASSWORD)

        // Visit admin overview
        await page.goto(`${BASE_URL}/admin`, { waitUntil: 'domcontentloaded' })
        const denied = await page.getByText(/access denied/i).count()
        expect(denied).toBeLessThan(1)

        // Sidebar links work
        await page.goto(`${BASE_URL}/admin/dashboard`, { waitUntil: 'domcontentloaded' })
        await expect(page.getByText(/Admin Dashboard/i)).toBeVisible()

        await page.goto(`${BASE_URL}/admin/analytics`, { waitUntil: 'domcontentloaded' })
        await expect(page.getByText(/Analytics Dashboard/i)).toBeVisible()

        await page.goto(`${BASE_URL}/admin/settings`, { waitUntil: 'domcontentloaded' })
        await expect(page.getByText(/System Settings/i)).toBeVisible()

        // Persist session for API tests
        await context.storageState({ path: 'e2e/.auth/admin.json' })
    })
})


