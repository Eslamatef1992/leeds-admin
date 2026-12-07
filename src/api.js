export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const TOKEN_KEY = 'leeds_admin_token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

export const fileUrl = (u) => (!u ? '' : /^https?:\/\//.test(u) ? u : `${API_URL}${u}`);

export async function api(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${API_URL}/api${path}`, {
    method, headers, body: form || (body !== undefined ? JSON.stringify(body) : undefined),
  });
  if (res.status === 401 && token) {
    setToken(null);
    window.location.href = '/login';
    return;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export async function uploadFile(file) {
  const form = new FormData();
  form.append('file', file);
  return api('/admin/upload', { method: 'POST', form });
}
