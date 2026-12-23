const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

async function fetchJson(path, options = {}) {
  const { method = 'GET', body } = options;
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(payload.message || `Permintaan gagal (${res.status})`);
    error.status = res.status;
    throw error;
  }

  return payload.data;
}

export function getDitoProjects(params = {}) {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.category && params.category !== 'Semua') query.set('category', params.category);

  const qs = query.toString();
  return fetchJson(`/dito/projects${qs ? `?${qs}` : ''}`);
}

export function getDitoProjectById(id) {
  return fetchJson(`/dito/projects/${encodeURIComponent(id)}`);
}

export function createDitoProject(data) {
  return fetchJson('/dito/projects', { method: 'POST', body: data });
}

export function updateDitoProject(id, data) {
  return fetchJson(`/dito/projects/${encodeURIComponent(id)}`, { method: 'PUT', body: data });
}

export function deleteDitoProject(id) {
  return fetchJson(`/dito/projects/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function getDitoMessages() {
  return fetchJson('/dito/messages');
}

export function sendDitoMessage(data) {
  return fetchJson('/dito/messages', { method: 'POST', body: data });
}

export function markDitoMessageRead(id, read = true) {
  return fetchJson(`/dito/messages/${encodeURIComponent(id)}/read`, {
    method: 'PATCH',
    body: { read },
  });
}

export function deleteDitoMessage(id) {
  return fetchJson(`/dito/messages/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
