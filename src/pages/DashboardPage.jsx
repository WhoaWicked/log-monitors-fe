import { useEffect, useState } from "react";
import { getLogs } from "../api/logs";
import { useWebSocket } from "../hooks/useWebSocket";
import AlertBanner from "../components/AlertBanner";
import { getSeverityStyles } from "../lib/severity";

function DashboardPage({ token }) {
    const [logs, setLogs] = useState([]);
    const [total, setTotal] = useState(0);
    const alert = useWebSocket(token);
    const [page, setPage] = useState(1);
    const [serviceFilter, setServiceFilter] = useState('');
    const [levelFilter, setLevelFilter] = useState('');
    const limit = 20;
    useEffect(() => {
        const fetchLogs = async () => {
            const offset = (page - 1) * limit
            const result = await getLogs(token, { limit, offset, service: serviceFilter, level: levelFilter });
            setLogs(result.data)
            setTotal(result.total)
        }
        fetchLogs()
    }, [token, alert, page, serviceFilter, levelFilter])

    const handleServiceChange = (value) => {
        setServiceFilter(value);
        setPage(1);
    }

    const handleLevelChange = (value) => {
        setLevelFilter(value);
        setPage(1);
    }

    return (
        <div className="space-y-6">
            <div className="flex items-baseline justify-between">
                <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Dashboard</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">Total logs: {total}</p>
            </div>

            <AlertBanner alert={alert} />

            <ul className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950">
                {logs.map((log) => (
                    <li key={log.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                        <span className="w-28 shrink-0 truncate text-slate-500 dark:text-slate-400">
                            {log.service}
                        </span>
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${getSeverityStyles(log.level).badge}`}>
                            {log.level}
                        </span>
                        <span className="truncate font-mono text-slate-700 dark:text-slate-300">
                            {log.message}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default DashboardPage
