import { request } from './client';

export const getExperiences = (owner) =>
  request(owner ? `/experiences?owner=${encodeURIComponent(owner)}` : '/experiences');
export const getExperience = (id) => request(`/experiences/${id}`);
export const createExperience = (payload) =>
  request('/experiences', { method: 'POST', body: payload });
export const updateExperience = (id, payload) =>
  request(`/experiences/${id}`, { method: 'PUT', body: payload });
export const deleteExperience = (id) =>
  request(`/experiences/${id}`, { method: 'DELETE' });
