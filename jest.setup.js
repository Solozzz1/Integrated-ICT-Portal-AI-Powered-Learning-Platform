import '@testing-library/jest-dom'

// Extend Jest matchers for jest-axe
import { toHaveNoViolations } from 'jest-axe'
expect.extend(toHaveNoViolations)

// Mock Next.js router
jest.mock('next/navigation', () => ({
    useRouter() {
        return {
            push: jest.fn(),
            replace: jest.fn(),
            prefetch: jest.fn(),
            back: jest.fn(),
            forward: jest.fn(),
            refresh: jest.fn(),
        }
    },
    useSearchParams() {
        return new URLSearchParams()
    },
    usePathname() {
        return ''
    },
}))

// Mock Next.js Image component
jest.mock('next/image', () => ({
    __esModule: true,
    default: (props) => {
        // eslint-disable-next-line @next/next/no-img-element
        return <img {...props} />
    },
}))

// Mock environment variables
process.env.NEXTAUTH_URL = 'http://localhost:3000'
process.env.NEXTAUTH_SECRET = 'test-secret'
process.env.DATABASE_URL = "postgresql://postgres:solozzz@localhost:5432/ict_portal?schema=public"

// Mock ESM-only @auth/prisma-adapter to avoid Jest ESM transform issues
jest.mock('@auth/prisma-adapter', () => ({
    PrismaAdapter: () => ({}),
}))

// Mock NextResponse.json to run route handlers in Jest without Next's web runtime
jest.mock('next/server', () => {
    return {
        NextResponse: {
            json: (body, init) => {
                const status = init && typeof init.status === 'number' ? init.status : 200
                return {
                    status,
                    json: async () => body,
                }
            },
        },
    }
})

// Mock fetch globally
global.fetch = jest.fn().mockResolvedValue({ ok: false })

// Mock next-auth/react getSession for environments where it's used directly
jest.mock('next-auth/react', () => {
    const actual = jest.requireActual('next-auth/react')
    return {
        ...actual,
        getSession: jest.fn().mockResolvedValue(null),
    }
})

// Minimal Request polyfill to satisfy Next's server imports under Jest
if (typeof global.Request === 'undefined') {
    // @ts-ignore
    global.Request = function () { }
}

if (typeof global.Response === 'undefined') {
    // @ts-ignore
    global.Response = function () { }
}

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(), // deprecated
        removeListener: jest.fn(), // deprecated
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
    })),
})

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
}))

// Mock ResizeObserver
global.ResizeObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
}))

// Clean up after each test
afterEach(() => {
    jest.clearAllMocks()
})
