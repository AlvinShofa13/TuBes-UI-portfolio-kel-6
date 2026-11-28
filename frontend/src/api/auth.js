import { request } from './client';

export const login = (username, password) =>
  request('/auth/login', { method: 'POST', body: { username, password } });

export const me = () => request('/auth/me');
