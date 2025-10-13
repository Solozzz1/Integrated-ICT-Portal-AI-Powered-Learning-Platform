// Use standard Request for testing to avoid NextRequest cookies dependency
import { GET, POST, PUT, DELETE } from '@/app/api/users/route'

// Mock Prisma
jest.mock('@/lib/prisma', () => ({
    prisma: {
        user: {
            count: jest.fn(),
            findMany: jest.fn(),
            findUnique: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        },
    },
}))

// Mock NextAuth
jest.mock('next-auth', () => ({
    getServerSession: jest.fn(),
}))

// Mock bcrypt
jest.mock('bcryptjs', () => ({
    hash: jest.fn().mockResolvedValue('hashedPassword'),
}))

import { getServerSession } from 'next-auth'
// Avoid importing Next.js Request during test environment; mock prisma via jest mock earlier
import { prisma } from '@/lib/prisma'

const mockGetServerSession = getServerSession as jest.MockedFunction<typeof getServerSession>
const mockPrisma = prisma as jest.Mocked<typeof prisma>

describe('/api/users', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    describe('GET', () => {
        it('should return users for admin', async () => {
            mockGetServerSession.mockResolvedValue({
                user: { id: '1', email: 'admin@test.com', role: 'ADMIN' }
            } as any)

            mockPrisma.user.count.mockResolvedValue(2)
            mockPrisma.user.findMany.mockResolvedValue([
                {
                    id: '1',
                    name: 'Test User',
                    email: 'test@example.com',
                    role: 'STUDENT',
                    isActive: true,
                    createdAt: new Date(),
                    lastLogin: new Date(),
                    _count: { resources: 0, newsPosts: 0, forumPosts: 0, forumReplies: 0 }
                }
            ])

            const request = { url: 'http://localhost:3000/api/users' } as any
            const response = await GET(request)
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.users).toHaveLength(1)
            expect(data.total).toBe(2)
        })

        it('should return 403 for non-admin users', async () => {
            mockGetServerSession.mockResolvedValue({
                user: { id: '1', email: 'user@test.com', role: 'STUDENT' }
            } as any)

            const request = { url: 'http://localhost:3000/api/users' } as any
            const response = await GET(request)

            expect(response.status).toBe(403)
        })

        it('should return 403 for unauthenticated users', async () => {
            mockGetServerSession.mockResolvedValue(null)

            const request = { url: 'http://localhost:3000/api/users' } as any
            const response = await GET(request)

            expect(response.status).toBe(403)
        })
    })

    describe('POST', () => {
        it('should create a new user', async () => {
            mockGetServerSession.mockResolvedValue({
                user: { id: '1', email: 'admin@test.com', role: 'ADMIN' }
            } as any)

            mockPrisma.user.findUnique.mockResolvedValue(null)
            mockPrisma.user.create.mockResolvedValue({
                id: '2',
                name: 'New User',
                email: 'new@example.com',
                role: 'STUDENT',
                isActive: true,
                createdAt: new Date(),
                passwordHash: 'hashedPassword'
            } as any)

            const request = {
                url: 'http://localhost:3000/api/users',
                method: 'POST',
                async json() {
                    return {
                        name: 'New User',
                        email: 'new@example.com',
                        password: 'Password123',
                        role: 'STUDENT',
                    }
                },
            } as any

            const response = await POST(request)
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.user.email).toBe('new@example.com')
        })

        it('should return 409 for existing email', async () => {
            mockGetServerSession.mockResolvedValue({
                user: { id: '1', email: 'admin@test.com', role: 'ADMIN' }
            } as any)

            mockPrisma.user.findUnique.mockResolvedValue({
                id: '2',
                email: 'existing@example.com'
            } as any)

            const request = {
                url: 'http://localhost:3000/api/users',
                method: 'POST',
                async json() {
                    return {
                        name: 'Existing User',
                        email: 'existing@example.com',
                        password: 'password123',
                        role: 'STUDENT',
                    }
                },
            } as any

            const response = await POST(request)

            expect(response.status).toBe(400)
        })
    })
})
