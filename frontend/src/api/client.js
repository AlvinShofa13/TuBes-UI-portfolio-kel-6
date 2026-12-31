/**
 * Wrapper fetch untuk semua request API.
 * - Base URL dari VITE_API_URL
 * - Otomatis kirim/parse JSON
 * - Otomatis sisipkan Bearer token jika ada
 * - Lempar Error bila response tidak ok
 * - Helper upload multipart dan resolusi URL aset backend (/uploads/...)
 */
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const API_ORIGIN = BASE_URL.replace(/\/api\/?$/, '');
export const TOKEN_KEY = 'token';

export function resolveAssetUrl(url) {
  if (!url) return '';
  const value = String(url).trim();
  if (!value) return '';
  if (/^(https?:|data:|blob:)/i.test(value)) return value;
  if (value.startsWith('/uploads/')) return `${API_ORIGIN}${value}`;
  return value;
}

export async function request(path, { method = 'GET', body, headers = {} } = {}) {
  const token = localStorage.getItem(TOKEN_KEY);

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(json.message || `Request gagal (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return json.data;
}

export async function uploadFile(file) {
  const token = localStorage.getItem(TOKEN_KEY);
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${BASE_URL}/uploads`, {
    method: 'POST',
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: formData,
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(json.message || `Upload gagal (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return json.data;
}
