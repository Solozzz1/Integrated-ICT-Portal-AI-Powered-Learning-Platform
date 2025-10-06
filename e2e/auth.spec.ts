import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
    test('should display login page for unauthenticated users', async ({ page }) => {
        await page.goto('/login')

        await expect(page).toHaveTitle(/Login/)
        await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible()
        await expect(page.getByRole('textbox', { name: /email/i })).toBeVisible()
        await expect(page.getByRole('textbox', { name: /password/i })).toBeVisible()
        await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
    })

    test('should redirect to dashboard after successful login', async ({ page }) => {
        // Mock successful login
        await page.route('**/api/auth/signin', route => {
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ success: true })
            })
        })

        await page.goto('/login')
        await page.getByRole('textbox', { name: /email/i }).fill('admin@example.com')
        await page.getByRole('textbox', { name: /password/i }).fill('password123')
        await page.getByRole('button', { name: /sign in/i }).click()

        // Should redirect to dashboard
        await expect(page).toHaveURL('/')
    })

    test('should show error for invalid credentials', async ({ page }) => {
        // Mock failed login
        await page.route('**/api/auth/signin', route => {
            route.fulfill({
                status: 401,
                contentType: 'application/json',
                body: JSON.stringify({ error: 'Invalid credentials' })
            })
        })

        await page.goto('/login')
        await page.getByRole('textbox', { name: /email/i }).fill('wrong@example.com')
        await page.getByRole('textbox', { name: /password/i }).fill('wrongpassword')
        await page.getByRole('button', { name: /sign in/i }).click()

        // Should show error message
        await expect(page.getByText(/invalid credentials/i)).toBeVisible()
    })
})

test.describe('Admin Dashboard', () => {
    test('should redirect to login for unauthenticated users', async ({ page }) => {
        await page.goto('/admin')
        await expect(page).toHaveURL('/login')
    })

    test('should display admin dashboard for authenticated admin', async ({ page }) => {
        // Mock authenticated admin session
        await page.route('**/api/auth/session', route => {
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    user: {
                        id: '1',
                        email: 'admin@example.com',
                        name: 'Admin User',
                        role: 'ADMIN'
                    }
                })
            })
        })

        await page.goto('/admin')
        await expect(page.getByRole('heading', { name: /admin dashboard/i })).toBeVisible()
    })
})
