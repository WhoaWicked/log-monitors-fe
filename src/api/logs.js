import { API_URL } from '../config'
export async function getLogs(token, { limit = 20, offset = 0, service = '', level = '' } = {}) {
    const params = new URLSearchParams({ limit, offset })
    if (service) params.append('service', service);

    if (level) params.append('level', level)
    const response = await fetch(`${API_URL}/logs?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    if (!response.ok) {
        const error = new Error(data.error || 'fetch logs failed');
        error.status = response.status;
        throw error;
    }
    return data;
}