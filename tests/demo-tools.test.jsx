import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import DemoTools from '../src/components/DemoTools'
import { DEMO_LEVELS, DEMO_SERVICES, buildRandomMix, buildTestLogs } from '../src/lib/demoLogs'

const response = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body })
const accepted = () => response(202, { message: 'create log success' })
const bodies = () => globalThis.fetch.mock.calls.map(([, options]) => JSON.parse(options.body))

const button = (name) => screen.getByRole('button', { name, hidden: true })
const field = (name) => screen.getByLabelText(name)
const status = () => screen.getByRole('status', { hidden: true }).textContent

describe('demo log builders', () => {
    const now = Date.parse('2026-01-10T12:00:00Z')

    it('stamps every test log with the current time', () => {
        const logs = buildTestLogs({ service: 'auth-service', level: 'warn', count: 3, now })
        expect(logs).toHaveLength(3)
        expect(new Set(logs.map((log) => log.timestamp))).toEqual(new Set(['2026-01-10T12:00:00.000Z']))
        expect(logs.every((log) => log.service === 'auth-service' && log.level === 'warn' && log.message)).toBe(true)
    })

    it.each([[50, 10], [10, 10], [0, 1], [-3, 1]])('limits a count of %i to %i', (count, expected) => {
        expect(buildTestLogs({ service: 'auth-service', level: 'info', count })).toHaveLength(expected)
    })

    it.each([0, 0.5, 0.999999])('keeps a random mix in the allowed values (random = %s)', (value) => {
        const logs = buildRandomMix({ now, random: () => value })
        expect(logs).toHaveLength(20)
        for (const log of logs) {
            expect(DEMO_SERVICES).toContain(log.service)
            expect(DEMO_LEVELS).toContain(log.level)
            const age = now - Date.parse(log.timestamp)
            expect(age).toBeGreaterThanOrEqual(0)
            expect(age).toBeLessThanOrEqual(30 * 60 * 1000)
        }
    })
})

describe('DemoTools', () => {
    beforeEach(() => {
        globalThis.fetch = vi.fn().mockImplementation(async () => accepted())
    })

    afterEach(cleanup)

    it('defaults to 5 payment-service errors and posts them as the backend expects', async () => {
        render(<DemoTools token="token" />)
        expect([field('Service').value, field('Level').value, field('Count').value]).toEqual(['payment-service', 'error', '5'])

        fireEvent.click(button('Send test logs'))
        await waitFor(() => expect(status()).toBe('Sent 5 logs'))

        const [url, options] = globalThis.fetch.mock.calls[0]
        expect(url).toMatch(/\/logs$/)
        expect(options.method).toBe('POST')
        expect(options.headers).toMatchObject({ Authorization: 'Bearer token', 'Content-Type': 'application/json' })
        expect(bodies()).toHaveLength(5)
        expect(Object.keys(bodies()[0]).sort()).toEqual(['level', 'message', 'service', 'timestamp'])
        expect(bodies()[0].timestamp).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/)
    })

    it('sends one request at a time and disables the controls meanwhile', async () => {
        const pending = []
        globalThis.fetch = vi.fn().mockImplementation(() => new Promise((resolve) => pending.push(resolve)))
        render(<DemoTools token="token" />)

        fireEvent.click(button('Random mix (20 logs)'))
        for (let sent = 1; sent <= 20; sent++) {
            await waitFor(() => expect(globalThis.fetch).toHaveBeenCalledTimes(sent))
            expect(status()).toBe(`Sending ${sent} of 20…`)
            expect(button('Send test logs').disabled).toBe(true)
            expect(button(/Sending/).disabled).toBe(true)
            expect(field('Service').disabled).toBe(true)
            pending[sent - 1](accepted())
        }

        await waitFor(() => expect(status()).toBe('Sent 20 logs'))
        expect(button('Random mix (20 logs)').disabled).toBe(false)
    })

    it('calls onAuthError on 401 and stops sending', async () => {
        globalThis.fetch = vi.fn().mockResolvedValue(response(401, { error: 'token expired' }))
        const onAuthError = vi.fn()
        render(<DemoTools token="bad" onAuthError={onAuthError} />)

        fireEvent.click(button('Send test logs'))
        await waitFor(() => expect(onAuthError).toHaveBeenCalledTimes(1))
        expect(globalThis.fetch).toHaveBeenCalledTimes(1)
    })

    it('reports how far it got when another error occurs', async () => {
        globalThis.fetch = vi.fn()
            .mockResolvedValueOnce(accepted())
            .mockResolvedValue(response(400, { error: 'bad timestamp' }))
        const onAuthError = vi.fn()
        render(<DemoTools token="token" onAuthError={onAuthError} />)

        fireEvent.click(button('Send test logs'))
        await waitFor(() => expect(status()).toBe('Sent 1 of 5 logs. Failed: bad timestamp'))
        expect(onAuthError).not.toHaveBeenCalled()
        expect(button('Send test logs').disabled).toBe(false)
    })

    it('stops sending once it is removed from the page', async () => {
        const pending = []
        globalThis.fetch = vi.fn().mockImplementation(() => new Promise((resolve) => pending.push(resolve)))
        const { unmount } = render(<DemoTools token="token" />)

        fireEvent.click(button('Send test logs'))
        unmount()
        pending[0](accepted())
        await new Promise((resolve) => setTimeout(resolve, 20))

        expect(globalThis.fetch).toHaveBeenCalledTimes(1)
    })
})

describe('DemoTools random count', () => {
    beforeEach(() => {
        globalThis.fetch = vi.fn().mockImplementation(async () => accepted())
    })

    afterEach(cleanup)

    const choose = (name, value) => fireEvent.change(field(name), { target: { value } })

    it('offers 20, 50, 100 and 200, starting at 20', () => {
        render(<DemoTools token="token" />)
        expect(field('Random count').value).toBe('20')
        expect([...field('Random count').options].map((option) => option.value)).toEqual(['20', '50', '100', '200'])
    })

    it.each(['50', '100', '200'])('sends %s random logs and names that number on the button', async (size) => {
        const onSent = vi.fn()
        render(<DemoTools token="token" onSent={onSent} />)
        choose('Random count', size)

        fireEvent.click(button(`Random mix (${size} logs)`))
        await waitFor(() => expect(status()).toBe(`Sent ${size} logs`), { timeout: 10000 })

        expect(globalThis.fetch).toHaveBeenCalledTimes(Number(size))
        await waitFor(() => expect(onSent).toHaveBeenCalledTimes(1))
    })

    it('keeps the two counts independent', async () => {
        render(<DemoTools token="token" />)
        choose('Count', '2')
        choose('Random count', '50')
        expect([field('Count').value, field('Random count').value]).toEqual(['2', '50'])

        fireEvent.click(button('Send test logs'))
        await waitFor(() => expect(status()).toBe('Sent 2 logs'))

        fireEvent.click(button('Random mix (50 logs)'))
        await waitFor(() => expect(status()).toBe('Sent 50 logs'), { timeout: 5000 })
        expect(globalThis.fetch).toHaveBeenCalledTimes(52)
    })

    it('disables every button and select while sending', async () => {
        globalThis.fetch = vi.fn().mockImplementation(() => new Promise(() => {}))
        const { container } = render(<DemoTools token="token" />)

        fireEvent.click(button('Send test logs'))
        await waitFor(() => expect(status()).toBe('Sending 1 of 5…'))

        const controls = [...container.querySelectorAll('button, select')]
        expect(controls).toHaveLength(6)
        expect(controls.every((control) => control.disabled)).toBe(true)
    })
})

describe('DemoTools refresh request', () => {
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

    beforeEach(() => {
        globalThis.fetch = vi.fn().mockImplementation(async () => accepted())
    })

    afterEach(cleanup)

    it.each([
        ['Send test logs', 'Sent 5 logs'],
        ['Random mix (20 logs)', 'Sent 20 logs'],
    ])('asks once after "%s", leaving the backend time to save', async (name, message) => {
        const onSent = vi.fn()
        render(<DemoTools token="token" onSent={onSent} />)

        fireEvent.click(button(name))
        await waitFor(() => expect(status()).toBe(message))
        expect(onSent).not.toHaveBeenCalled()

        await waitFor(() => expect(onSent).toHaveBeenCalledTimes(1))
    })

    it('asks after a partial failure, because some logs were saved', async () => {
        globalThis.fetch = vi.fn()
            .mockResolvedValueOnce(accepted())
            .mockResolvedValue(response(500, { error: 'boom' }))
        const onSent = vi.fn()
        render(<DemoTools token="token" onSent={onSent} />)

        fireEvent.click(button('Send test logs'))
        await waitFor(() => expect(onSent).toHaveBeenCalledTimes(1))
    })

    it.each([401, 500])('does not ask when nothing was saved (%i)', async (code) => {
        globalThis.fetch = vi.fn().mockResolvedValue(response(code, { error: 'nope' }))
        const onSent = vi.fn()
        render(<DemoTools token="token" onSent={onSent} />)

        fireEvent.click(button('Send test logs'))
        await wait(700)
        expect(onSent).not.toHaveBeenCalled()
    })

    it('does not ask after being removed from the page', async () => {
        const onSent = vi.fn()
        const { unmount } = render(<DemoTools token="token" onSent={onSent} />)

        fireEvent.click(button('Send test logs'))
        await waitFor(() => expect(status()).toBe('Sent 5 logs'))
        unmount()
        await wait(700)
        expect(onSent).not.toHaveBeenCalled()
    })
})
