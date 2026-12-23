import { request } from './client';

export const getSkills = (owner) =>
  request(owner ? `/skills?owner=${encodeURIComponent(owner)}` : '/skills');
export const getSkill = (id) => request(`/skills/${id}`);
export const createSkill = (payload) => request('/skills', { method: 'POST', body: payload });
export const updateSkill = (id, payload) =>
  request(`/skills/${id}`, { method: 'PUT', body: payload });
export const deleteSkill = (id) => request(`/skills/${id}`, { method: 'DELETE' });
