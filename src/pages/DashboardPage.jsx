import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getLogs } from "../api/logs";
import { useWebSocket } from "../hooks/useWebSocket";
import { useDebounce } from "../hooks/useDebounce";
import { useThrottle } from "../hooks/useThrottle";
import { useDashboardStats } from "../hooks/useDashboardStats";
import { useNow } from "../hooks/useNow";
import { useNewRows } from "../hooks/useNewRows";
import { useLogStats } from "../hooks/useLogStats";
import LogsOverTimeChart from "../components/LogsOverTimeChart";
import { DEFAULT_STATS_RANGE } from "../lib/logStats";
import AlertBanner from "../components/AlertBanner";
import ConnectionStatus from "../components/ConnectionStatus";
import DemoTools from "../components/DemoTools";
import HeaderSlot from "../components/HeaderSlot";
import RelativeTime from "../components/RelativeTime";
import SummaryCards from "../components/SummaryCards";
import EmptyState from "../components/EmptyState";
import LevelBadge from "../components/LevelBadge";
import LevelFilter from "../components/LevelFilter";
import PageHeader from "../components/PageHeader";
import Skeleton from "../components/Skeleton";
import Spinner from "../components/Spinner";
import { cardClasses, inputClasses, secondaryButtonClasses } from "../lib/ui";

// Shared by the column header, skeleton rows and log rows so they stay aligned
const columnClasses =
    "grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 px-4 sm:grid-cols-[5.5rem_10rem_minmax(0,1fr)_5rem]"

const dividerClasses = "border-zinc-200 dark:border-zinc-800"

// Identifies what the user asked to see, so loading shows on page/filter
// changes but not on background refetches triggered by WebSocket messages
const getQueryKey = (page, service, level) => JSON.stringify([page, service.trim(), level])

function DashboardPage({ token, onAuthError }) {
    const [logs, setLogs] = useState([]);
    const [total, setTotal] = useState(0);
    const [loadedQuery, setLoadedQuery] = useState(null);
    const { lastMessage: alert, status: connectionStatus } = useWebSocket(token, onAuthError);
    // A new key means "fetch fresh data": an alert arrived, or the demo tools asked for it
    const [refreshRequests, setRefreshRequests] = useState(0);
    const refreshKey = useMemo(() => ({ alert, refreshRequests }), [alert, refreshRequests]);
    const requestRefresh = useCallback(() => setRefreshRequests((count) => count + 1), []);
    // Alerts can arrive once per log during an incident, so limit stat refreshes
    const statsRefreshKey = useThrottle(refreshKey, 2000);
    const stats = useDashboardStats(token, statsRefreshKey, onAuthError);
    const [chartRange, setChartRange] = useState(DEFAULT_STATS_RANGE);
    const logStats = useLogStats(token, chartRange, statsRefreshKey, onAuthError);
    const [page, setPage] = useState(1);
    const [serviceInput, setServiceInput] = useState('');
    const [levelFilter, setLevelFilter] = useState('');
    const debouncedService = useDebounce(serviceInput, 300);
    const now = useNow(15000);
    const { newRowIds, trackRows, clearNewRow } = useNewRows();
    const limit = 20;
    useEffect(() => {
        let cancelled = false;
        const fetchLogs = async () => {
            try {
                const offset = (page - 1) * limit
                const result = await getLogs(token, { limit, offset, service: debouncedService.trim(), level: levelFilter });

                if (cancelled) return;
                trackRows(result.data, getQueryKey(page, debouncedService, levelFilter))
                setLogs(result.data)
                setTotal(result.total)
            } catch (err) {
                if (cancelled) return;
                if (err.status === 401) {
                    onAuthError?.()
                }
            }
            setLoadedQuery(getQueryKey(page, debouncedService, levelFilter))
        }
        fetchLogs()
        return () => {
            cancelled = true;
        }
    }, [token, refreshKey, page, debouncedService, levelFilter, onAuthError, trackRows])

    const handleServiceChange = (value) => {
        setServiceInput(value);
        setPage(1);
    }

    const handleLevelChange = (value) => {
        setLevelFilter(value);
        setPage(1);
    }

    const clearFilters = () => {
        handleServiceChange('');
        handleLevelChange('');
    }

    const tableRef = useRef(null);
    const showLevelInTable = (level) => {
        handleLevelChange(level);
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        tableRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }

    const isLoading = loadedQuery !== getQueryKey(page, debouncedService, levelFilter);
    const hasFilters = debouncedService.trim() !== '' || levelFilter !== '';
    const showSkeleton = isLoading && logs.length === 0;
    const showEmpty = !isLoading && logs.length === 0;

    return (
        <div className="space-y-6">
            <HeaderSlot>
                <ConnectionStatus status={connectionStatus} message={alert} />
            </HeaderSlot>

            <PageHeader title="Dashboard" description="Recent logs and live alerts from your services." />

            {/* Development builds only: Vite drops this from production */}
            {import.meta.env.DEV && (
                <DemoTools token={token} onAuthError={onAuthError} onSent={requestRefresh} />
            )}

            <AlertBanner alert={alert} />

            <SummaryCards stats={stats} levelFilter={levelFilter} onSelectLevel={showLevelInTable} />

            <LogsOverTimeChart {...logStats} range={chartRange} onRangeChange={setChartRange} />

            {/* scroll-mt leaves room for the sticky header when a summary card scrolls here */}
            <div ref={tableRef} className={`${cardClasses} scroll-mt-20 overflow-hidden`}>
                <div className={`flex flex-col gap-2 border-b p-3 sm:flex-row sm:flex-wrap sm:items-center ${dividerClasses}`}>
                    <div className="relative sm:w-72">
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400"
                        >
                            <circle cx="11" cy="11" r="7" />
                            <path d="m20 20-3.5-3.5" />
                        </svg>
                        <input
                            type="text"
                            aria-label="Search by service"
                            value={serviceInput}
                            onChange={(e) => handleServiceChange(e.target.value)}
                            placeholder="Search by service..."
                            className={`${inputClasses} pl-9`}
                        />
                    </div>
                    <LevelFilter value={levelFilter} onChange={handleLevelChange} />
                    <div role="status" className="flex items-center gap-2 text-xs text-zinc-500 empty:hidden sm:ml-auto dark:text-zinc-400">
                        {isLoading && (
                            <>
                                <Spinner className="size-3.5 text-brand-500" />
                                Loading logs…
                            </>
                        )}
                    </div>
                </div>

                {!showEmpty && (
                    <div
                        aria-hidden="true"
                        className={`hidden border-b bg-zinc-50 py-2 text-xs font-medium text-zinc-500 sm:grid dark:bg-zinc-900 dark:text-zinc-400 ${columnClasses} ${dividerClasses}`}
                    >
                        <span>Level</span>
                        <span>Service</span>
                        <span>Message</span>
                        <span className="text-right">Time</span>
                    </div>
                )}

                {showSkeleton && (
                    <div aria-hidden="true" className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                        {Array.from({ length: 8 }, (_, index) => (
                            <div key={index} className={`grid gap-y-2 py-3 ${columnClasses}`}>
                                <Skeleton className="w-14" />
                                <Skeleton className="w-24" />
                                <Skeleton className="w-12 justify-self-end sm:order-last" />
                                <Skeleton className="col-span-3 w-3/4 sm:col-span-1" />
                            </div>
                        ))}
                    </div>
                )}

                {showEmpty && (
                    <EmptyState
                        title={hasFilters ? 'No matching logs' : 'No logs yet'}
                        description={hasFilters
                            ? 'No logs match the current filters.'
                            : 'Logs will appear here once your services send them.'}
                    >
                        {hasFilters && (
                            <button type="button" onClick={clearFilters} className={secondaryButtonClasses}>
                                Clear filters
                            </button>
                        )}
                    </EmptyState>
                )}

                {logs.length > 0 && (
                    <ul
                        aria-busy={isLoading}
                        className={`divide-y divide-zinc-100 transition-opacity dark:divide-zinc-800/70 ${isLoading ? 'opacity-50' : ''}`}
                    >
                        {logs.map((log) => (
                            <li
                                key={log.id}
                                onAnimationEnd={(e) => {
                                    if (e.target === e.currentTarget) clearNewRow(log.id)
                                }}
                                className={`grid gap-y-1.5 py-2.5 text-sm transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50 ${columnClasses} ${newRowIds.has(log.id) ? 'animate-row-in motion-reduce:animate-none' : ''}`}
                            >
                                {/* 22px fits the badge exactly and keeps the row height */}
                                <span className="flex h-5.5 items-center">
                                    <LevelBadge level={log.level} compact />
                                </span>
                                <span className="truncate uppercase text-xs font-medium text-slate-700 dark:text-slate-300">
                                    {log.service}
                                </span>
                                {/* Sits beside the service on mobile, moves to the last column from sm up */}
                                <RelativeTime
                                    timestamp={log.timestamp}
                                    now={now}
                                    className="text-right text-xs whitespace-nowrap text-zinc-500 tabular-nums sm:order-last dark:text-zinc-400"
                                />
                                <span
                                    title={log.message}
                                    className="col-span-3 font-mono text-[13px] wrap-break-word text-zinc-600 sm:col-span-1 sm:truncate dark:text-zinc-400"
                                >
                                    {log.message}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}

                <div className={`flex items-center justify-between gap-3 border-t px-4 py-3 ${dividerClasses}`}>
                    <p className="text-sm text-zinc-500 tabular-nums dark:text-zinc-400">
                        Page {page} of {Math.max(1, Math.ceil(total / limit))}
                        {loadedQuery !== null && ` · ${total} ${total === 1 ? 'result' : 'results'}`}
                    </p>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => setPage((p) => p - 1)}
                            disabled={page <= 1}
                            className={secondaryButtonClasses}
                        >
                            Previous
                        </button>
                        <button
                            type="button"
                            onClick={() => setPage((p) => p + 1)}
                            disabled={page * limit >= total}
                            className={secondaryButtonClasses}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default DashboardPage
