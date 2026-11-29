import { describe, it, expect, vi } from 'vitest'
import { getLogStats } from '../src/api/logs'
import { toMinuteSeries } from '../src/lib/logStats'

const now = Date.parse('2026-01-10T12:30:45Z')
const at = (clock) => Date.parse(`2026-01-10T${clock}:00Z`)
const row = (clock, level, count) => ({ bucket: `2026-01-10T${clock}:00Z`, level, count })
const series = (rows, minutes = 5) => toMinuteSeries(rows, { minutes, now })
const point = (result, clock) => result.find((item) => item.time === at(clock))

describe('toMinuteSeries', () => {
    it('returns one zero-filled point per minute, including the partial oldest one', () => {
        const result = series([])
        expect(result.map((item) => item.time)).toEqual(
            ['12:25', '12:26', '12:27', '12:28', '12:29', '12:30'].map(at),
        )
        expect(result[0]).toEqual({ time: at('12:25'), error: 0, warn: 0, info: 0, debug: 0 })
    })

    it('merges the level rows of a minute into one point', () => {
        const result = series([row('12:27', 'error', 3), row('12:27', 'info', 7), row('12:29', 'warn', 1)])
        expect(point(result, '12:27')).toMatchObject({ error: 3, warn: 0, info: 7, debug: 0 })
        expect(point(result, '12:28')).toMatchObject({ error: 0, warn: 0, info: 0, debug: 0 })
        expect(point(result, '12:29')).toMatchObject({ warn: 1 })
    })

    it('reads buckets sent with a timezone offset', () => {
        const result = series([{ bucket: '2026-01-10T19:28:00+07:00', level: 'error', count: 2 }])
        expect(point(result, '12:28').error).toBe(2)
    })

    it('adds up aliases the same way the badges group them', () => {
        const result = series([row('12:28', 'warn', 1), row('12:28', 'WARNING', 2), row('12:28', 'fatal', 4)])
        expect(point(result, '12:28')).toMatchObject({ warn: 3, error: 4 })
    })

    it('extends to a bucket slightly ahead of the local clock', () => {
        const result = series([row('12:32', 'info', 1)])
        expect(result.at(-1)).toMatchObject({ time: at('12:32'), info: 1 })
    })

    it('ignores buckets that are far in the future, too old or unreadable', () => {
        const result = series([
            row('23:59', 'error', 1),
            row('11:00', 'error', 1),
            { bucket: 'nope', level: 'error', count: 1 },
        ])
        expect(result).toHaveLength(6)
        expect(result.every((item) => item.error === 0)).toBe(true)
    })
})

describe('getLogStats', () => {
    it('requests the stats endpoint with the token and window', async () => {
        globalThis.fetch = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ data: [] }) })
        await getLogStats('token', 60)
        const [url, options] = globalThis.fetch.mock.calls[0]
        expect(url).toContain('/logs/stats?minutes=60')
        expect(options.headers.Authorization).toBe('Bearer token')
    })

    it('attaches status 401 to the thrown error', async () => {
        globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 401, json: async () => ({ error: 'expired' }) })
        await expect(getLogStats('bad-token')).rejects.toMatchObject({ status: 401 })
    })
})
