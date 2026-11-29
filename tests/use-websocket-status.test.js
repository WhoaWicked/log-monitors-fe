import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act, cleanup } from '@testing-library/react'
import { useWebSocket } from '../src/hooks/useWebSocket'

let sockets

class FakeWebSocket {
    constructor() {
        sockets.push(this)
    }
    close() {}
}

describe('useWebSocket connection status', () => {
    beforeEach(() => {
        sockets = []
        vi.stubGlobal('WebSocket', FakeWebSocket)
    })

    afterEach(() => {
        cleanup()
        vi.unstubAllGlobals()
    })

    it('goes from connecting to open to closed', () => {
        const { result } = renderHook(() => useWebSocket('token'))
        expect(result.current.status).toBe('connecting')

        act(() => sockets[0].onopen())
        expect(result.current.status).toBe('open')

        act(() => sockets[0].onclose({ code: 1006 }))
        expect(result.current.status).toBe('closed')
    })

    it('ignores the close of a replaced socket', () => {
        const { result, rerender } = renderHook(
            ({ onAuthError }) => useWebSocket('token', onAuthError),
            { initialProps: { onAuthError: () => {} } },
        )
        act(() => sockets[0].onopen())

        rerender({ onAuthError: () => {} })
        act(() => sockets[1].onopen())
        act(() => sockets[0].onclose({ code: 1005 }))

        expect(result.current.status).toBe('open')
    })

    it('still exposes messages and reports a 1008 close as an auth error', () => {
        const onAuthError = vi.fn()
        const { result } = renderHook(() => useWebSocket('token', onAuthError))

        act(() => sockets[0].onmessage({ data: '{"service":"api"}' }))
        expect(result.current.lastMessage).toEqual({ service: 'api' })

        act(() => sockets[0].onclose({ code: 1008 }))
        expect(onAuthError).toHaveBeenCalledTimes(1)
    })
})
