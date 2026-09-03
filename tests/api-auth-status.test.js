import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getLogs } from '../src/api/logs'
import { getAlertRules, createAlertRule } from '../src/api/alertRules'

function mockFetchOnce(status, body) {
    globalThis.fetch = vi.fn().mockResolvedValue({
        ok: status >= 200 && status < 300,
        status,
        json: async () => body,
    })
}

describe('API 401 status propagation', () => {
    beforeEach(() => {
        vi.restoreAllMocks()
    })

    it('getLogs attaches status 401 to the thrown error', async () => {
        mockFetchOnce(401, { error: 'token expired' })
        await expect(getLogs('bad-token')).rejects.toMatchObject({ status: 401 })
    })

    it('getAlertRules attaches status 401 to the thrown error', async () => {
        mockFetchOnce(401, { error: 'token expired' })
        await expect(getAlertRules('bad-token')).rejects.toMatchObject({ status: 401 })
    })

    it('createAlertRule attaches status 401 to the thrown error', async () => {
        mockFetchOnce(401, { error: 'token expired' })
        await expect(
            createAlertRule('bad-token', { service: 'a', level: 'error', threshold: 1, window_seconds: 60 })
        ).rejects.toMatchObject({ status: 401 })
    })

    it('getLogs attaches a non-401 status without special auth meaning', async () => {
        mockFetchOnce(500, { error: 'server error' })
        await expect(getLogs('token')).rejects.toMatchObject({ status: 500 })
    })
})
