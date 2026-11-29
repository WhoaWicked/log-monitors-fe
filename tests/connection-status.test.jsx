import { describe, it, expect, afterEach } from 'vitest'
import { act, render, screen, fireEvent, cleanup } from '@testing-library/react'
import ConnectionStatus from '../src/components/ConnectionStatus'

const flash = () => screen.queryByTestId('message-flash')
const ring = () => screen.getByRole('status').querySelector('.animate-ping')
// jsdom has no AnimationEvent, so React listens for the prefixed event name there
const endAnimation = (element) => fireEvent(element, new Event('webkitAnimationEnd', { bubbles: true }))

describe('ConnectionStatus', () => {
    afterEach(cleanup)

    it.each([
        ['open', 'Live', true],
        ['connecting', 'Connecting…', false],
        ['closed', 'Offline', false],
    ])('shows "%s" as %s, with the ring only when connected', (status, label, hasRing) => {
        render(<ConnectionStatus status={status} message={null} />)
        expect(screen.getByRole('status').textContent).toBe(label)
        expect(ring() !== null).toBe(hasRing)
    })

    it('does not flash before a message arrives', () => {
        render(<ConnectionStatus status="open" message={null} />)
        expect(flash()).toBeNull()
    })

    it('flashes once for a new message and then returns to normal', () => {
        const { rerender } = render(<ConnectionStatus status="open" message={null} />)
        const message = { service: 'api' }

        rerender(<ConnectionStatus status="open" message={message} />)
        expect(flash()).not.toBeNull()

        endAnimation(flash())
        expect(flash()).toBeNull()

        // The same message rendering again is not a new one
        rerender(<ConnectionStatus status="open" message={message} />)
        expect(flash()).toBeNull()
    })

    it('starts a fresh flash when a message lands in the same render as the previous one ends', () => {
        const { rerender } = render(<ConnectionStatus status="open" message={null} />)
        rerender(<ConnectionStatus status="open" message={{ count: 1 }} />)
        const first = flash()

        act(() => {
            endAnimation(first)
            rerender(<ConnectionStatus status="open" message={{ count: 2 }} />)
        })

        // Reusing the finished element would leave it stuck, with no animation left to end
        expect(flash()).not.toBe(first)
    })

    it('does not restart the flash during a burst, and flashes again afterwards', () => {
        const { rerender } = render(<ConnectionStatus status="open" message={null} />)
        rerender(<ConnectionStatus status="open" message={{ count: 1 }} />)
        const first = flash()

        rerender(<ConnectionStatus status="open" message={{ count: 2 }} />)
        expect(flash()).toBe(first)

        endAnimation(first)
        rerender(<ConnectionStatus status="open" message={{ count: 3 }} />)
        expect(flash()).not.toBeNull()
    })
})
