import { test, expect } from '@playwright/test'

const BASE_URL = 'http://localhost:3001'

test.describe('Database Integration Tests', () => {

    test('Can fetch resources from database', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/resources?limit=10`)
        expect(response.status()).toBe(200)

        const data = await response.json()
        expect(data).toHaveProperty('resources')
        expect(data).toHaveProperty('total')
        expect(Array.isArray(data.resources)).toBe(true)
    })

    test('Can filter resources by category', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/resources?category=programming`)
        expect(response.status()).toBe(200)

        const data = await response.json()
        expect(data).toHaveProperty('resources')
    })

    test('Can search resources', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/resources?q=python`)
        expect(response.status()).toBe(200)

        const data = await response.json()
        expect(data).toHaveProperty('resources')
    })

    test('Can fetch news posts from database', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/news?limit=10&page=1`)
        expect(response.status()).toBe(200)

        const data = await response.json()
        expect(data).toHaveProperty('news')
        expect(data).toHaveProperty('total')
        expect(Array.isArray(data.news)).toBe(true)
    })

    test('Can fetch published news only', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/news?published=true`)
        expect(response.status()).toBe(200)

        const data = await response.json()
        expect(Array.isArray(data.news)).toBe(true)
    })

    test('Can fetch forum posts from database', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/forum/posts`)
        expect(response.status()).toBe(200)

        const data = await response.json()
        expect(data).toHaveProperty('posts')
        expect(Array.isArray(data.posts)).toBe(true)
    })

    test('Can filter forum posts by category', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/forum/posts?category=discussions`)
        expect(response.status()).toBe(200)

        const data = await response.json()
        expect(data).toHaveProperty('posts')
    })

    test('Can search forum posts', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/forum/posts?search=javascript`)
        expect(response.status()).toBe(200)

        const data = await response.json()
        expect(data).toHaveProperty('posts')
    })

    test('Pagination works for resources', async ({ request }) => {
        const page1 = await request.get(`${BASE_URL}/api/resources?limit=5&offset=0`)
        const page2 = await request.get(`${BASE_URL}/api/resources?limit=5&offset=5`)

        expect(page1.status()).toBe(200)
        expect(page2.status()).toBe(200)

        const data1 = await page1.json()
        const data2 = await page2.json()

        expect(data1.resources.length).toBeLessThanOrEqual(5)
        expect(data2.resources.length).toBeLessThanOrEqual(5)
    })

    test('Pagination works for news', async ({ request }) => {
        const page1 = await request.get(`${BASE_URL}/api/news?limit=5&page=1`)
        const page2 = await request.get(`${BASE_URL}/api/news?limit=5&page=2`)

        expect(page1.status()).toBe(200)
        expect(page2.status()).toBe(200)

        const data1 = await page1.json()
        const data2 = await page2.json()

        expect(data1.news.length).toBeLessThanOrEqual(5)
        expect(data2.news.length).toBeLessThanOrEqual(5)
        expect(data1.page).toBe(1)
        expect(data2.page).toBe(2)
    })

    test('Sorting works for resources', async ({ request }) => {
        const newest = await request.get(`${BASE_URL}/api/resources?sort=newest&limit=10`)
        const popular = await request.get(`${BASE_URL}/api/resources?sort=downloads&limit=10`)

        expect(newest.status()).toBe(200)
        expect(popular.status()).toBe(200)

        const newestData = await newest.json()
        const popularData = await popular.json()

        expect(newestData.resources).toBeDefined()
        expect(popularData.resources).toBeDefined()
    })
})

test.describe('API Data Validation', () => {

    test('Resource objects have correct structure', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/resources?limit=1`)
        const data = await response.json()

        if (data.resources.length > 0) {
            const resource = data.resources[0]
            expect(resource).toHaveProperty('id')
            expect(resource).toHaveProperty('title')
            expect(resource).toHaveProperty('category')
        }
    })

    test('News objects have correct structure', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/news?limit=1`)
        const data = await response.json()

        if (data.news.length > 0) {
            const newsPost = data.news[0]
            expect(newsPost).toHaveProperty('id')
            expect(newsPost).toHaveProperty('title')
            expect(newsPost).toHaveProperty('content')
        }
    })

    test('Forum post objects have correct structure', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/api/forum/posts`)
        const data = await response.json()

        if (data.posts.length > 0) {
            const post = data.posts[0]
            expect(post).toHaveProperty('id')
            expect(post).toHaveProperty('title')
            expect(post).toHaveProperty('content')
            expect(post).toHaveProperty('author')
        }
    })
})
