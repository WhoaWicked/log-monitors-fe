import { useState, useEffect } from "react";
import { WS_URL } from '../config'
export function useWebSocket(token, onAuthError) {
    const [lastMessage, setLastMessage] = useState(null);
    const [status, setStatus] = useState('connecting'); // 'connecting' | 'open' | 'closed'
    useEffect(() => {
        if (!token) return
        // A replaced socket can close after its successor opens, so only the current one reports status
        let isCurrent = true;
        let path = `${WS_URL}/ws?token=${token}`
        const ws = new WebSocket(path);
        ws.onopen = () => {
            if (isCurrent) setStatus('open')
        }
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            setLastMessage(data)
        }
        ws.onerror = (err) => {
            console.log('Websocket error:', err)
        }
        ws.onclose = (event) => {
            if (isCurrent) setStatus('closed')
            if (event.code === 1008) {
                onAuthError?.()
            }
        }
        return () => {
            isCurrent = false;
            ws.close();
        }
    }, [token, onAuthError])
    return { lastMessage, status }
}

