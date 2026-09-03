import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, cleanup } from '@testing-library/react'
import AlertRulesPage from '../src/pages/AlertRulesPage'

function mockFetchOnce(status, body) {
    globalThis.fetch = vi.fn().mockResolvedValue({
        ok: status >= 200 && status < 300,
        status,
        json: async () => body,
    })
}

describe('AlertRulesPage auth-failure handling', () => {
    beforeEach(() => {
        vi.restoreAllMocks()
    })

    afterEach(() => {
        cleanup()
    })

    it('calls onAuthError when fetching rules returns 401', async () => {
        mockFetchOnce(401, { error: 'token expired' })
        const onAuthError = vi.fn()

        render(<AlertRulesPage token="bad-token" onAuthError={onAuthError} />)

        await waitFor(() => expect(onAuthError).toHaveBeenCalledTimes(1))
    })

    it('does not call onAuthError when fetching rules fails with a non-401 error', async () => {
        mockFetchOnce(500, { error: 'server error' })
        const onAuthError = vi.fn()

        render(<AlertRulesPage token="token" onAuthError={onAuthError} />)

        await screen.findByRole('heading', { name: 'Alert Rules' })
        await new Promise((resolve) => setTimeout(resolve, 0))
        expect(onAuthError).not.toHaveBeenCalled()
    })
})
