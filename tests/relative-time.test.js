import { describe, it, expect } from 'vitest'
import { formatRelativeTime } from '../src/lib/time'

const now = Date.parse('2026-01-10T12:00:00Z')
const secondsAgo = (seconds) => new Date(now - seconds * 1000).toISOString()

describe('formatRelativeTime', () => {
    it.each([
        [0, 'just now'],
        [59, 'just now'],
        [60, '1m ago'],
        [3599, '59m ago'],
        [3600, '1h ago'],
        [86399, '23h ago'],
        [86400, '1d ago'],
        [86400 * 45, '45d ago'],
    ])('formats %i seconds ago as "%s"', (seconds, expected) => {
        expect(formatRelativeTime(secondsAgo(seconds), now)).toBe(expected)
    })

    it('treats a timestamp slightly in the future as just now', () => {
        expect(formatRelativeTime(secondsAgo(-30), now)).toBe('just now')
    })

    it('parses the offset and sub-millisecond format sent by the Go backend', () => {
        expect(formatRelativeTime('2026-01-10T18:58:00.123456+07:00', now)).toBe('1m ago')
    })

    it.each([undefined, null, '', 'not a date'])('returns null for %s', (value) => {
        expect(formatRelativeTime(value, now)).toBeNull()
    })
})
