import { useEffect, useState } from "react"
import { createAlertRule, getAlertRules } from "../api/alertRules";
import { getSeverityStyles } from "../lib/severity";

const inputClasses =
    "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"

function AlertRulesPage({ token, onAuthError }) {
    const [rules, setRules] = useState([]);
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
        }
        fetchAlertRules();
    }, [token, onAuthError])

    const handleSubmit = async (e) => {
        e.preventDefault()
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
    }

    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Alert Rules</h1>

            <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                        <tr>
                            <th className="px-4 py-2 font-medium">Service</th>
                            <th className="px-4 py-2 font-medium">Level</th>
                            <th className="px-4 py-2 font-medium">Threshold</th>
                            <th className="px-4 py-2 font-medium">Window (s)</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {rules.map((rule) => (
                            <tr key={rule.id} className="bg-white dark:bg-slate-950">
                                <td className="px-4 py-2 text-slate-700 dark:text-slate-300">{rule.service}</td>
                                <td className="px-4 py-2">
                                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getSeverityStyles(rule.level).badge}`}>
                                        {rule.level}
                                    </span>
                                </td>
                                <td className="px-4 py-2 text-slate-700 dark:text-slate-300">{rule.threshold}</td>
                                <td className="px-4 py-2 text-slate-700 dark:text-slate-300">{rule.window_seconds}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900"
            >
                <input
                    type="text"
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    placeholder="service"
                    className={inputClasses}
                />
                <input
                    type="text"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    placeholder="level"
                    className={inputClasses}
                />
                <input
                    type="text"
                    value={threshold}
                    onChange={(e) => setThreshold(e.target.value)}
                    placeholder="threshold"
                    className={inputClasses}
                />
                <input
                    type="text"
                    value={windowSeconds}
                    onChange={(e) => setWindowSeconds(e.target.value)}
                    placeholder="window seconds"
                    className={inputClasses}
                />
                <button
                    type="submit"
                    className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 sm:col-span-2 dark:focus:ring-offset-slate-900"
                >
                    Create
                </button>
            </form>
        </div>
    )
}

export default AlertRulesPage
