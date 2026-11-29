import { describe, it, expect, afterEach } from 'vitest'
import { renderHook, act, cleanup } from '@testing-library/react'
import { useNewRows } from '../src/hooks/useNewRows'

const rows = (...ids) => ids.map((id) => ({ id }))

function setup() {
    const { result } = renderHook(() => useNewRows())
    const track = (ids, query = 'page1') => act(() => result.current.trackRows(rows(...ids), query))
    const newIds = () => [...result.current.newRowIds]
    return { result, track, newIds }
}

describe('useNewRows', () => {
    afterEach(cleanup)

    it('marks nothing on the first load', () => {
        const { track, newIds } = setup()
        track(['a', 'b'])
        expect(newIds()).toEqual([])
    })

    it('marks only unseen ids when the same query is refreshed', () => {
        const { track, newIds } = setup()
        track(['a', 'b'])
        track(['c', 'a', 'b'])
        expect(newIds()).toEqual(['c'])
    })

    it('marks rows that arrive after an empty result', () => {
        const { track, newIds } = setup()
        track([])
        track(['a'])
        expect(newIds()).toEqual(['a'])
    })

    it('keeps an animating row marked across a quick refetch', () => {
        const { track, newIds } = setup()
        track(['a'])
        track(['b', 'a'])
        track(['c', 'b', 'a'])
        expect(newIds()).toEqual(['b', 'c'])
    })

    it('does not mark rows again once their animation has ended', () => {
        const { result, track, newIds } = setup()
        track(['a'])
        track(['b', 'a'])
        act(() => result.current.clearNewRow('b'))
        track(['b', 'a'])
        expect(newIds()).toEqual([])
    })

    it('treats a page or filter change as a baseline', () => {
        const { track, newIds } = setup()
        track(['a'])
        track(['b', 'a'])
        track(['x', 'y'], 'page2')
        expect(newIds()).toEqual([])
        track(['c', 'b', 'a'], 'page1')
        expect(newIds()).toEqual([])
    })
})
