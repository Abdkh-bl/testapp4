// Shared helper for future PHP API requests.
// Custom headers are merged without losing the default Content-Type.
const API = {
    async request(url, options = {}) {
        const { headers: customHeaders = {}, ...rest } = options;

        const response = await fetch(url, {
            credentials: 'same-origin',
            ...rest,
            headers: { 'Content-Type': 'application/json', ...customHeaders }
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.status === 204 ? null : response.json();
    }
};
