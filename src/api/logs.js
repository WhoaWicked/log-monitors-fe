export async function getLogs(token) {
    const response = await fetch('http://localhost:3000/logs', {
        headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || 'fetch logs failed');
    }
    return data;
}