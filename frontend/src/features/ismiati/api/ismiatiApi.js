const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

async function apiRequest(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(payload.message || `Gagal memuat data (${res.status})`);
    error.status = res.status;
    throw error;
  }

  return payload.data;
}

function buildQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export function fetchIsmiatiProfile(options = {}) {
  return apiRequest(`/ismiati/profile${buildQuery(options)}`);
}

export function fetchIsmiatiProjects({ q, category, delay, simulateError } = {}) {
  return apiRequest(
    `/ismiati/projects${buildQuery({
      q,
      category,
      delay,
      simulateError: simulateError ? '1' : undefined,
    })}`
  );
}

export function fetchIsmiatiProjectBySlug(slug, options = {}) {
  return apiRequest(`/ismiati/projects/${encodeURIComponent(slug)}${buildQuery(options)}`);
}

export function submitIsmiatiContact(formData, options = {}) {
  return apiRequest(`/ismiati/contact${buildQuery(options)}`, {
    method: 'POST',
    body: formData,
  });
}
