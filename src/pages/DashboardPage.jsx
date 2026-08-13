import { useEffect, useState } from "react";
import { getLogs } from "../api/logs";
import { useWebSocket } from "../hooks/useWebSocket";

function DashboardPage({ token }) {
    const [logs, setLogs] = useState([]);
    const [total, setTotal] = useState(0);
    const alert = useWebSocket(token);
    useEffect(() => {
        const fetchLogs = async () => {
            const result = await getLogs(token);
            setLogs(result.data)
            setTotal(result.total)
        }
        fetchLogs()
    }, [token, alert])

    return (
        <div>
            <h1>Dashboard</h1>
            <p>Total logs: {total}</p>
            <ul>
                {logs.map((log) => (
                    <li key={log.id}>
                        {log.service} - {log.level} - {log.message}
                    </li>
                ))}
            </ul>
            {alert && <div style={{ background: 'red', color: 'white', padding: '10px' }}>
                🚨 {alert.service} - {alert.level} (count: {alert.count}/{alert.threshold})
            </div>}
        </div>
    )
}

export default DashboardPage