import { request } from './client';

export const getMembers = () => request('/members');
export const getMemberBySlug = (slug) => request(`/members/${encodeURIComponent(slug)}`);
export const updateMember = (id, payload) => request(`/members/${id}`, { method: 'PUT', body: payload });
