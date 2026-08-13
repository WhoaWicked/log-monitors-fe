import { useState, useEffect } from "react";

export function useWebSocket(token) {
    const [lastMessage, setLastMessage] = useState(null);
    useEffect(() => {
        if (!token) return
        let path = `ws://localhost:3000/ws?token=${token}`
        const ws = new WebSocket(path);
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            setLastMessage(data)
        }
        ws.onerror = (err) => {
            console.log('Websocket error:', err)
        }
        return () => {
            ws.close();
        }
    }, [token])
    return lastMessage
}

