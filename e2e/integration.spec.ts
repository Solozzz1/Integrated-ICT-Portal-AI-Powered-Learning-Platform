import { test, expect } from '@playwright/test'

const BASE_URL = 'http://localhost:3001'

test.describe('End-to-End Integration Tests', () => {

    test('Homepage redirects to login when unauthenticated', async ({ page }) => {
        await page.goto('/')
        await page.waitForURL('**/login')
        expect(page.url()).toContain('/login')
    })

    test('Login page renders correctly', async ({ page }) => {
        await page.goto('/login')

        // Check for Zimbabwe ICT Portal branding
        await expect(page.getByRole('heading', { name: 'Zimbabwe ICT Portal' })).toBeVisible()

        // Check for email and password fields
        const emailField = page.locator('input[type="email"]').first()
        const passwordField = page.locator('input[type="password"]').first()

        await expect(emailField).toBeVisible()
        await expect(passwordField).toBeVisible()

        // Check for Sign In button
        await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
    })

    test('Resources API endpoint is accessible', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/resources`)
        expect(response.status()).toBe(200)

        const data = await response.json()
        expect(data).toHaveProperty('resources')
        expect(data).toHaveProperty('total')
    })

    test('News API endpoint is accessible', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/news`)
        expect(response.status()).toBe(200)

        const data = await response.json()
        expect(data).toHaveProperty('news')
    })

    test('Forum posts API endpoint is accessible', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/forum/posts`)
        expect(response.status()).toBe(200)

        const data = await response.json()
        expect(data).toHaveProperty('posts')
    })

    test('Admin endpoints require authentication', async ({ request }) => {
        const endpoints = [
            '/api/users',
            '/api/analytics',
            '/api/admin/recent-activity',
            '/api/admin/system-health',
            '/api/admin/settings'
        ]

        for (const endpoint of endpoints) {
            const response = await request.get(`${BASE_URL}${endpoint}`)
            expect(response.status()).toBe(403)
        }
    })

    test('Zoom meetings API requires authentication', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/zoom/meetings`)
        expect(response.status()).toBe(403)
    })

    test('Protected routes redirect to login', async ({ page }) => {
        const protectedRoutes = ['/admin', '/resources', '/forum', '/profile']

        for (const route of protectedRoutes) {
            await page.goto(route)
            await page.waitForURL('**/login', { timeout: 5000 })
            expect(page.url()).toContain('/login')
        }
    })
})

test.describe('API Response Structure Validation', () => {
    test('Resources API returns correct structure', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/resources?limit=5`)
        const data = await response.json()

        expect(data.resources).toBeInstanceOf(Array)
        expect(typeof data.total).toBe('number')
    })

    test('News API returns correct structure with pagination', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/news?limit=5&page=1`)
        const data = await response.json()

        expect(data.news).toBeInstanceOf(Array)
        expect(typeof data.total).toBe('number')
        expect(typeof data.page).toBe('number')
        expect(typeof data.limit).toBe('number')
    })

    test('Forum API returns correct structure', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/forum/posts`)
        const data = await response.json()

        expect(data.posts).toBeInstanceOf(Array)
    })
})

test.describe('CORS and Security Headers', () => {
    test('API endpoints handle GET requests properly', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/resources`)
        expect(response.status()).toBe(200)
        expect(response.headers()['content-type']).toContain('application/json')
    })

    test('Protected endpoints return 403 without auth', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/api/news`, {
            data: {
                title: 'Test',
                content: 'Test content'
            }
        })
        expect(response.status()).toBe(403)
    })
})
