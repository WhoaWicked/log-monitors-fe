import { useEffect, useState } from "react"
import { createAlertRule, getAlertRules } from "../api/alertRules";
import EmptyState from "../components/EmptyState";
import LevelBadge from "../components/LevelBadge";
import PageHeader from "../components/PageHeader";
import Skeleton from "../components/Skeleton";
import Spinner from "../components/Spinner";
import { cardClasses, inputClasses, labelClasses, primaryButtonClasses } from "../lib/ui";

// Tighter side padding on small screens so all four columns fit without scrolling
const cellPaddingClasses = "px-2 first:pl-4 sm:px-4"
const headerCellClasses = `${cellPaddingClasses} py-2.5 font-medium`
const cellClasses = `${cellPaddingClasses} py-3`

function AlertRulesPage({ token, onAuthError }) {
    const [rules, setRules] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [service, setService] = useState('');
    const [level, setLevel] = useState('');
    const [threshold, setThreshold] = useState('');
    const [windowSeconds, setWindowSeconds] = useState('');

    useEffect(() => {
        const fetchAlertRules = async () => {
            try {
                const result = await getAlertRules(token);
                setRules(result.data);
            } catch (err) {
                if (err.status === 401) {
                    onAuthError?.()
                }
            }
            setIsLoading(false)
        }
        fetchAlertRules();
    }, [token, onAuthError])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSubmitting(true)
        try {
            const ruleData = {
                service,
                level,
                threshold: Number(threshold),
                window_seconds: Number(windowSeconds),
            }
            const response = await createAlertRule(token, ruleData)
            alert(response.message)
            const result = await getAlertRules(token); // ดึง list ใหม่
            setRules(result.data);
        } catch (err) {
            if (err.status === 401) {
                onAuthError?.()
                return
            }
            alert(err.message);
        }
        setIsSubmitting(false)
    }

    const showEmpty = !isLoading && rules.length === 0;

    return (
        <div className="space-y-6">
            <PageHeader title="Alert Rules" description="Rules that decide when a service triggers an alert." />

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div className={`${cardClasses} overflow-hidden`}>
                    {isLoading && (
                        <p role="status" className="sr-only">
                            Loading alert rules…
                        </p>
                    )}

                    {showEmpty ? (
                        <EmptyState
                            title="No alert rules yet"
                            description="Create your first rule with the New rule form."
                        />
                    ) : (
                        <div className="overflow-x-auto">
                            <table aria-busy={isLoading} className="w-full text-left text-sm">
                                <thead className="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                                    <tr>
                                        <th className={headerCellClasses}>Service</th>
                                        <th className={headerCellClasses}>Level</th>
                                        <th className={headerCellClasses}>Threshold</th>
                                        <th className={headerCellClasses}>Window (s)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                                    {isLoading
                                        ? Array.from({ length: 4 }, (_, index) => (
                                            <tr key={index} aria-hidden="true">
                                                {['w-28', 'w-14', 'w-10', 'w-10'].map((width, column) => (
                                                    <td key={column} className={`${cellPaddingClasses} py-3.5`}>
                                                        <Skeleton className={width} />
                                                    </td>
                                                ))}
                                            </tr>
                                        ))
                                        : rules.map((rule) => (
                                            <tr key={rule.id} className="transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                                                <td className={`${cellClasses} font-medium text-zinc-700 dark:text-zinc-300`}>{rule.service}</td>
                                                <td className={cellClasses}>
                                                    <LevelBadge level={rule.level} />
                                                </td>
                                                <td className={`${cellClasses} text-zinc-600 tabular-nums dark:text-zinc-400`}>{rule.threshold}</td>
                                                <td className={`${cellClasses} text-zinc-600 tabular-nums dark:text-zinc-400`}>{rule.window_seconds}</td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <form onSubmit={handleSubmit} className={`${cardClasses} space-y-4 p-5`}>
                    <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">New rule</h2>
                    <div className="space-y-1.5">
                        <label htmlFor="rule-service" className={labelClasses}>
                            Service
                        </label>
                        <input
                            id="rule-service"
                            type="text"
                            value={service}
                            onChange={(e) => setService(e.target.value)}
                            placeholder="e.g. api-gateway"
                            className={inputClasses}
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label htmlFor="rule-level" className={labelClasses}>
                            Level
                        </label>
                        <input
                            id="rule-level"
                            type="text"
                            value={level}
                            onChange={(e) => setLevel(e.target.value)}
                            placeholder="e.g. error"
                            className={inputClasses}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <label htmlFor="rule-threshold" className={labelClasses}>
                                Threshold
                            </label>
                            <input
                                id="rule-threshold"
                                type="text"
                                inputMode="numeric"
                                value={threshold}
                                onChange={(e) => setThreshold(e.target.value)}
                                placeholder="e.g. 10"
                                className={inputClasses}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label htmlFor="rule-window" className={labelClasses}>
                                Window (s)
                            </label>
                            <input
                                id="rule-window"
                                type="text"
                                inputMode="numeric"
                                value={windowSeconds}
                                onChange={(e) => setWindowSeconds(e.target.value)}
                                placeholder="e.g. 60"
                                className={inputClasses}
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`${primaryButtonClasses} w-full`}
                    >
                        {isSubmitting && <Spinner />}
                        {isSubmitting ? 'Creating…' : 'Create rule'}
                    </button>
                </form>
            </div>
        </div>
    )
}

export default AlertRulesPage
