const ENV_BASE = import.meta.env.VITE_API_URL;
const API_BASE = ENV_BASE || (import.meta.env.DEV ? '/api' : 'http://localhost:5000/api');
const TOKEN_KEY = 'jobtrack_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}
export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message = data.message || 'Request failed';
    const details = data.details ? `: ${Array.isArray(data.details) ? data.details.join(', ') : data.details}` : '';
    const error = new Error(message + details);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  register(payload) { return request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }); },
  login(payload) { return request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }); },
  me() { return request('/auth/me'); },
  getBillingStatus() { return request('/billing/status'); },
  createCheckout() { return request('/billing/checkout', { method: 'POST' }); },
  completeDemoPayment() { return request('/billing/demo-complete', { method: 'POST' }); },
  getMeta() { return request('/applications/meta'); },
  getStats() { return request('/applications/stats'); },
  getApplications(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') query.set(k, v);
    });
    const qs = query.toString();
    return request(`/applications${qs ? `?${qs}` : ''}`);
  },
  createApplication(payload) { return request('/applications', { method: 'POST', body: JSON.stringify(payload) }); },
  updateApplication(id, payload) { return request(`/applications/${id}`, { method: 'PUT', body: JSON.stringify(payload) }); },
  deleteApplication(id) { return request(`/applications/${id}`, { method: 'DELETE' }); },
};

export default api;
