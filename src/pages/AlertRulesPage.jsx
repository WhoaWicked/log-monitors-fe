import { useEffect, useState } from "react"
import { createAlertRule, getAlertRules } from "../api/alertRules";

function AlertRulesPage({ token }) {
    const [rules, setRules] = useState([]);
    const [service, setService] = useState('');
    const [level, setLevel] = useState('');
    const [threshold, setThreshold] = useState('');
    const [windowSeconds, setWindowSeconds] = useState('');

    useEffect(() => {
        const fetchAlertRules = async () => {
            const result = await getAlertRules(token);
            setRules(result.data);
        }
        fetchAlertRules();
    }, [token])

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
            alert(err.message);
        }
    }

    return (
        <div>
            <h1>Alert Rules</h1>
            <ul>
                {rules.map((rule) => (
                    <li key={rule.id}>
                        {rule.service} - {rule.level} - {rule.threshold} - {rule.window_seconds}
                    </li>
                ))}
            </ul>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    placeholder="service"
                />
                <input
                    type="text"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    placeholder="level"
                />
                <input
                    type="text"
                    value={threshold}
                    onChange={(e) => setThreshold(e.target.value)}
                    placeholder="threshold"
                />
                <input type="text"
                    value={windowSeconds}
                    onChange={(e) => setWindowSeconds(e.target.value)}
                    placeholder="window seconds" />
                <button type="submit">Create</button>
            </form>
        </div>
    )
}

export default AlertRulesPage