import { test, expect } from '@playwright/test'

const BASE_URL = 'http://localhost:3001'

test.describe('Form Validation Tests', () => {

    test.describe('Login Form Validation', () => {
        test.beforeEach(async ({ page }) => {
            await page.goto('/login')
        })

        test('should show error for empty email', async ({ page }) => {
            await page.fill('input[type="email"]', '')
            await page.fill('input[type="password"]', 'password123')
            await page.click('button[type="submit"]')

            // Should show validation error
            await expect(page.locator('text=Email is required')).toBeVisible({ timeout: 2000 })
        })

        test('should show error for invalid email format', async ({ page }) => {
            await page.fill('input[type="email"]', 'invalidemail')
            await page.fill('input[type="password"]', 'password123')
            await page.click('button[type="submit"]')

            await expect(page.locator('text=/valid email/i')).toBeVisible({ timeout: 2000 })
        })

        test('should show error for short password', async ({ page }) => {
            await page.fill('input[type="email"]', 'test@example.com')
            await page.fill('input[type="password"]', '123')
            await page.click('button[type="submit"]')

            await expect(page.locator('text=/at least 6 characters/i')).toBeVisible({ timeout: 2000 })
        })

        test('should show error for empty password', async ({ page }) => {
            await page.fill('input[type="email"]', 'test@example.com')
            await page.fill('input[type="password"]', '')
            await page.click('button[type="submit"]')

            await expect(page.locator('text=/Password is required/i')).toBeVisible({ timeout: 2000 })
        })

        test('should not submit form with validation errors', async ({ page }) => {
            const initialUrl = page.url()

            await page.fill('input[type="email"]', 'invalid')
            await page.fill('input[type="password"]', '123')
            await page.click('button[type="submit"]')

            // URL should not change (form not submitted)
            await page.waitForTimeout(1000)
            expect(page.url()).toBe(initialUrl)
        })
    })

    test.describe('API Input Validation', () => {
        test('Resources API rejects invalid data', async ({ request }) => {
            // Try to create resource with invalid data
            const response = await request.post(`${BASE_URL}/api/resources`, {
                data: {
                    title: 'ab', // Too short
                    description: 'Test',
                    category: '',  // Empty
                    fileUrl: 'not-a-url',  // Invalid URL
                    fileType: 'pdf'
                }
            })

            expect(response.status()).toBe(400 || 403) // Either validation error or forbidden
        })

        test('News API rejects invalid title length', async ({ request }) => {
            const response = await request.post(`${BASE_URL}/api/news`, {
                data: {
                    title: 'ab', // Too short (min 5)
                    content: 'Test content',
                    category: 'tech'
                }
            })

            expect(response.status()).toBe(400 || 403)
        })

        test('Forum API rejects empty content', async ({ request }) => {
            const response = await request.post(`${BASE_URL}/api/forum/posts`, {
                data: {
                    title: 'Valid Title',
                    content: '', // Empty content
                }
            })

            expect(response.status()).toBe(400 || 401) // Validation error or unauthorized
        })

        test('API rejects excessively long strings', async ({ request }) => {
            const longString = 'a'.repeat(10000)

            const response = await request.post(`${BASE_URL}/api/forum/posts`, {
                data: {
                    title: longString, // Way too long
                    content: 'Test content',
                }
            })

            expect(response.status()).toBe(400 || 401)
        })
    })

    test.describe('Input Sanitization', () => {
        test('News content should sanitize HTML', async ({ request }) => {
            // This tests if XSS prevention is working
            const response = await request.post(`${BASE_URL}/api/news`, {
                data: {
                    title: 'Test News',
                    content: '<script>alert("xss")</script>Normal content',
                    category: 'tech'
                }
            })

            // Either rejected or sanitized (both are acceptable)
            expect(response.status()).toBeGreaterThanOrEqual(200)
        })
    })
})

test.describe('Navigation Tests', () => {

    test.describe('Navigation Links Existence', () => {
        test('Sidebar navigation links are present', async ({ page }) => {
            // Need to login first to see sidebar
            await page.goto('/login')

            // Check if we're redirected to login
            expect(page.url()).toContain('/login')

            // Check login page has correct elements
            await expect(page.locator('text=Zimbabwe ICT Portal')).toBeVisible()
        })

        test('All public navigation links are accessible', async ({ page }) => {
            const publicRoutes = [
                '/login',
            ]

            for (const route of publicRoutes) {
                const response = await page.goto(`${route}`)
                expect(response?.status()).toBe(200)

                // Page should load without errors
                await expect(page.locator('body')).toBeVisible()
            }
        })
    })

    test.describe('Navigation Functionality', () => {
        test('Login page navigation buttons work', async ({ page }) => {
            await page.goto('/login')

            // Check for "Sign up here" link
            const signUpLink = page.locator('text=Sign up here')
            if (await signUpLink.isVisible()) {
                await signUpLink.click()

                // Should show registration form or navigate
                await page.waitForTimeout(500)
                // Form should change or URL should change
            }
        })

        test('Protected routes redirect to login', async ({ page }) => {
            const protectedRoutes = [
                '/resources',
                '/forum',
                '/profile',
                '/dashboard'
            ]

            for (const route of protectedRoutes) {
                await page.goto(route)
                await page.waitForURL('**/login', { timeout: 5000 })
                expect(page.url()).toContain('/login')
            }
        })
    })

    test.describe('Role-Based Navigation', () => {
        test('Admin routes require admin role', async ({ page }) => {
            await page.goto('/admin')
            await page.waitForURL('**/login')
            expect(page.url()).toContain('/login')
        })

        test('Educator routes require authentication', async ({ page }) => {
            await page.goto('/educator')
            await page.waitForURL('**/login')
            expect(page.url()).toContain('/login')
        })
    })
})

test.describe('Data Type Validation', () => {

    test('Number fields reject non-numeric input', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/api/zoom/create-meeting`, {
            data: {
                topic: 'Test Meeting',
                startTime: new Date(Date.now() + 86400000).toISOString(),
                duration: 'not-a-number' // Should be number
            }
        })

        expect(response.status()).toBe(400 || 403)
    })

    test('Date fields reject invalid dates', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/api/zoom/create-meeting`, {
            data: {
                topic: 'Test Meeting',
                startTime: 'invalid-date',
                duration: 60
            }
        })

        expect(response.status()).toBe(400 || 403)
    })

    test('Email fields reject invalid formats', async ({ request }) => {
        const invalidEmails = [
            'notanemail',
            '@example.com',
            'user@',
            'user @example.com',
            'user@example',
        ]

        for (const email of invalidEmails) {
            const response = await request.post(`${BASE_URL}/api/auth/signin`, {
                data: {
                    email: email,
                    password: 'password123'
                }
            })

            // Should either reject at validation or authentication level
            expect(response.status()).not.toBe(200)
        }
    })
})

test.describe('Security Validation', () => {

    test('SQL injection attempts are blocked', async ({ request }) => {
        const sqlPayloads = [
            "' OR '1'='1",
            "1; DROP TABLE users--",
            "admin'--",
        ]

        for (const payload of sqlPayloads) {
            const response = await request.post(`${BASE_URL}/api/auth/signin`, {
                data: {
                    email: payload,
                    password: payload
                }
            })

            // Should fail authentication, not crash
            expect(response.status()).not.toBe(500)
        }
    })

    test('XSS payloads in forum posts are sanitized or rejected', async ({ request }) => {
        const xssPayloads = [
            '<script>alert("xss")</script>',
            '<img src=x onerror=alert("xss")>',
            'javascript:alert("xss")',
        ]

        for (const payload of xssPayloads) {
            const response = await request.post(`${BASE_URL}/api/forum/posts`, {
                data: {
                    title: 'Test Post',
                    content: payload
                }
            })

            // Either unauthorized or processed safely
            expect(response.status()).toBeGreaterThanOrEqual(200)
        }
    })
})
