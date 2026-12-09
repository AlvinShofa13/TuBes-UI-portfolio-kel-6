/**
 * Wrapper fetch untuk semua request API.
 * - Base URL dari VITE_API_URL
 * - Otomatis kirim/parse JSON
 * - Otomatis sisipkan Bearer token jika ada
 * - Lempar Error bila response tidak ok
 */
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
export const TOKEN_KEY = 'token';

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
