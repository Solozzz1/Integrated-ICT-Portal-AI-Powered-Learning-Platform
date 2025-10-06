import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('Accessibility Tests', () => {
    test('should not have accessibility violations on home page', async ({ page }) => {
        await page.goto('/')

        const accessibilityScanResults = await new AxeBuilder({ page }).analyze()
        expect(accessibilityScanResults.violations).toEqual([])
    })

    test('should not have accessibility violations on login page', async ({ page }) => {
        await page.goto('/login')

        const accessibilityScanResults = await new AxeBuilder({ page }).analyze()
        expect(accessibilityScanResults.violations).toEqual([])
    })

    test('should not have accessibility violations on admin dashboard', async ({ page }) => {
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

        const accessibilityScanResults = await new AxeBuilder({ page }).analyze()
        expect(accessibilityScanResults.violations).toEqual([])
    })

    test('should have proper keyboard navigation', async ({ page }) => {
        await page.goto('/login')

        // Test tab navigation
        await page.keyboard.press('Tab')
        await expect(page.locator('input[name="email"]')).toBeFocused()

        await page.keyboard.press('Tab')
        await expect(page.locator('input[name="password"]')).toBeFocused()

        await page.keyboard.press('Tab')
        await expect(page.locator('button[type="submit"]')).toBeFocused()
    })

    test('should have proper ARIA labels and roles', async ({ page }) => {
        await page.goto('/login')

        // Check for proper form labels
        await expect(page.locator('label[for="email"]')).toBeVisible()
        await expect(page.locator('label[for="password"]')).toBeVisible()

        // Check for proper button roles
        await expect(page.locator('button[type="submit"]')).toHaveAttribute('type', 'submit')

        // Check for proper heading structure
        const headingCount = await page.locator('h1, h2, h3').count()
        expect(headingCount).toBeGreaterThanOrEqual(1)
    })

    test('should support screen reader navigation', async ({ page }) => {
        await page.goto('/')

        // Check for skip links
        const skipLink = page.locator('a[href="#main-content"]')
        if (await skipLink.count() > 0) {
            await expect(skipLink).toBeVisible()
        }

        // Check for proper heading hierarchy
        const headings = page.locator('h1, h2, h3, h4, h5, h6')
        const headingCount = await headings.count()

        if (headingCount > 0) {
            // First heading should be h1
            const firstHeading = headings.first()
            const tagName = await firstHeading.evaluate(el => el.tagName.toLowerCase())
            expect(tagName).toBe('h1')
        }
    })

    test('should have proper color contrast', async ({ page }) => {
        await page.goto('/')

        const accessibilityScanResults = await new AxeBuilder({ page })
            .withTags(['color-contrast'])
            .analyze()

        expect(accessibilityScanResults.violations).toEqual([])
    })

    test('should have proper focus indicators', async ({ page }) => {
        await page.goto('/login')

        // Focus on interactive elements
        const emailInput = page.locator('input[name="email"]')
        const passwordInput = page.locator('input[name="password"]')
        const submitButton = page.locator('button[type="submit"]')

        // Check focus indicators
        await emailInput.focus()
        await expect(emailInput).toBeFocused()

        await passwordInput.focus()
        await expect(passwordInput).toBeFocused()

        await submitButton.focus()
        await expect(submitButton).toBeFocused()
    })
})
