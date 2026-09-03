import { useEffect, useState } from "react";
import { getLogs } from "../api/logs";
import { useWebSocket } from "../hooks/useWebSocket";
import { useDebounce } from "../hooks/useDebounce";
import AlertBanner from "../components/AlertBanner";
import { getSeverityStyles } from "../lib/severity";

const inputClasses =
    "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"

const paginationButtonClasses =
    "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus:ring-offset-slate-900 dark:disabled:hover:bg-slate-800"

function DashboardPage({ token, onAuthError }) {
    const [logs, setLogs] = useState([]);
    const [total, setTotal] = useState(0);
    const alert = useWebSocket(token, onAuthError);
    const [page, setPage] = useState(1);
    const [serviceInput, setServiceInput] = useState('');
    const [levelFilter, setLevelFilter] = useState('');
    const debouncedService = useDebounce(serviceInput, 300);
    const limit = 20;
    useEffect(() => {
        let cancelled = false;
        const fetchLogs = async () => {
            try {
                const offset = (page - 1) * limit
                const result = await getLogs(token, { limit, offset, service: debouncedService.trim(), level: levelFilter });

                if (cancelled) return;
                setLogs(result.data)
                setTotal(result.total)
            } catch (err) {
                if (cancelled) return;
                if (err.status === 401) {
                    onAuthError?.()
                }
            }
        }
        fetchLogs()
        return () => {
            cancelled = true;
        }
    }, [token, alert, page, debouncedService, levelFilter, onAuthError])

    const handleServiceChange = (value) => {
        setServiceInput(value);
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

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                    type="text"
                    value={serviceInput}
                    onChange={(e) => handleServiceChange(e.target.value)}
                    placeholder="Search by service..."
                    className={`${inputClasses} sm:max-w-xs`}
                />
                <select
                    value={levelFilter}
                    onChange={(e) => handleLevelChange(e.target.value)}
                    className={`${inputClasses} sm:max-w-40`}
                >
                    <option value="">All levels</option>
                    <option value="error">error</option>
                    <option value="warn">warn</option>
                    <option value="info">info</option>
                    <option value="debug">debug</option>
                </select>
            </div>

            <ul className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950">
                {logs.length === 0 && (
                    <li className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                        No logs match the current filters.
                    </li>
                )}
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

            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                    Page {page} of {Math.max(1, Math.ceil(total / limit))}
                </p>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => setPage((p) => p - 1)}
                        disabled={page <= 1}
                        className={paginationButtonClasses}
                    >
                        Previous
                    </button>
                    <button
                        type="button"
                        onClick={() => setPage((p) => p + 1)}
                        disabled={page * limit >= total}
                        className={paginationButtonClasses}
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    )
}

export default DashboardPage
