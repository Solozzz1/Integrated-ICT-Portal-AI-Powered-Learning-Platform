import { render, screen } from '@testing-library/react'
import { AuthProvider, useAuth } from '@/components/auth/auth-provider'

// Mock NextAuth
jest.mock('next-auth/react', () => ({
    useSession: () => ({
        data: {
            user: {
                id: '1',
                name: 'Test User',
                email: 'test@example.com',
                role: 'STUDENT'
            }
        },
        status: 'authenticated'
    }),
    signIn: jest.fn(),
    signOut: jest.fn(),
    SessionProvider: ({ children }: { children: React.ReactNode }) => children
}))

describe('AuthProvider', () => {
    it('renders children', () => {
        render(
            <AuthProvider>
                <div>Test Child</div>
            </AuthProvider>
        )
        expect(screen.getByText('Test Child')).toBeInTheDocument()
    })

    it('provides auth context', () => {
        const TestComponent = () => {
            const { user } = useAuth()
            return <div>User: {user?.name || 'No User'}</div>
        }

        render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        )

        expect(screen.getByText('User: Test User')).toBeInTheDocument()
    })
})
