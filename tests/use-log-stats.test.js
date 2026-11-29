import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, waitFor, cleanup } from '@testing-library/react'
import { useLogStats } from '../src/hooks/useLogStats'
import { DEFAULT_STATS_RANGE, STATS_RANGES } from '../src/lib/logStats'

const sixHours = STATS_RANGES.find((range) => range.key === '6h')
const requestedUrls = () => globalThis.fetch.mock.calls.map(([url]) => url)

describe('useLogStats', () => {
    beforeEach(() => {
        globalThis.fetch = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ data: [] }) })
    })

    afterEach(cleanup)

    function setup() {
        return renderHook(({ range, refreshKey }) => useLogStats('token', range, refreshKey), {
            initialProps: { range: DEFAULT_STATS_RANGE, refreshKey: null },
        })
    }

    it('defaults to the last hour', async () => {
        const { result } = setup()
        await waitFor(() => expect(result.current.series).not.toBeNull())
        expect(requestedUrls()).toEqual([expect.stringContaining('minutes=60')])
    })

    it('shows loading and refetches when the range changes', async () => {
        const { result, rerender } = setup()
        await waitFor(() => expect(result.current.series).not.toBeNull())

        rerender({ range: sixHours, refreshKey: null })
        expect(result.current.series).toBeNull()

        await waitFor(() => expect(result.current.series).not.toBeNull())
        expect(requestedUrls().at(-1)).toContain('minutes=360')
        expect(result.current.series.length).toBe(73)
    })

    it('keeps the selected range and the old series when an alert triggers a refetch', async () => {
        const { result, rerender } = setup()
        rerender({ range: sixHours, refreshKey: null })
        await waitFor(() => expect(result.current.series).not.toBeNull())

        rerender({ range: sixHours, refreshKey: { service: 'api' } })
        expect(result.current.series).not.toBeNull()

        await waitFor(() => expect(requestedUrls().at(-1)).toContain('minutes=360'))
        expect(requestedUrls()).toHaveLength(3)
    })
})
