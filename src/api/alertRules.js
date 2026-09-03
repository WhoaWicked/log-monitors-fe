export async function getAlertRules(token) {
    const response = await fetch('http://localhost:3000/alert-rules', {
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
    const response = await fetch('http://localhost:3000/alert-rules', {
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


