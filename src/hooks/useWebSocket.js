import { useState, useEffect } from "react";
import { WS_URL } from '../config'
export function useWebSocket(token, onAuthError) {
    const [lastMessage, setLastMessage] = useState(null);
    useEffect(() => {
        if (!token) return
        let path = `${WS_URL}/ws?token=${token}`
        const ws = new WebSocket(path);
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            setLastMessage(data)
        }
        ws.onerror = (err) => {
            console.log('Websocket error:', err)
        }
        ws.onclose = (event) => {
            if (event.code === 1008) {
                onAuthError?.()
            }
        }
        return () => {
            ws.close();
        }
    }, [token, onAuthError])
    return lastMessage
}

