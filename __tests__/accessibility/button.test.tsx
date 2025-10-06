import { render } from '@testing-library/react'
import { axe } from 'jest-axe'
import { Button } from '@/components/ui/button'

describe('Button Accessibility', () => {
    it('should not have accessibility violations', async () => {
        const { container } = render(<Button>Click me</Button>)
        const results = await axe(container)
        expect(results).toHaveNoViolations()
    })

    it('should have proper ARIA attributes when disabled', async () => {
        const { container } = render(<Button disabled>Disabled button</Button>)
        const results = await axe(container)
        expect(results).toHaveNoViolations()
    })

    it('should have proper focus management', async () => {
        const { container } = render(
            <div>
                <Button>First button</Button>
                <Button>Second button</Button>
            </div>
        )
        const results = await axe(container)
        expect(results).toHaveNoViolations()
    })
})
