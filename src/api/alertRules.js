import { API_URL } from '../config'
export async function getAlertRules(token) {
    const response = await fetch(`${API_URL}/alert-rules`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json();
    if (!response.ok) {
        const error = new Error(data.error || 'fetch rules failed')
        error.status = response.status;
        throw error;
    }
    return data;
}

export async function createAlertRule(token, ruleData) {
    const { service, level, threshold, window_seconds } = ruleData;
    const response = await fetch(`${API_URL}/alert-rules`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ service, level, threshold, window_seconds }),
    });
    const data = await response.json();
    if (!response.ok) {
        const error = new Error(data.error || 'create rule failed')
        error.status = response.status;
        throw error;
    }
    return data
}


