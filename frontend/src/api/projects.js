import { request } from './client';

export const getProjects = (memberSlug) =>
  request(memberSlug ? `/projects?member=${encodeURIComponent(memberSlug)}` : '/projects');
export const getProject = (id) => request(`/projects/${id}`);
export const createProject = (payload) => request('/projects', { method: 'POST', body: payload });
export const updateProject = (id, payload) => request(`/projects/${id}`, { method: 'PUT', body: payload });
export const deleteProject = (id) => request(`/projects/${id}`, { method: 'DELETE' });
