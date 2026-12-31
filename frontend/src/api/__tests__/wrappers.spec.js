import { beforeEach, describe, expect, it, vi } from 'vitest';
import { request } from '@/api/client';
import * as membersApi from '../members';
import * as projectsApi from '../projects';
import * as experiencesApi from '../experiences';
import * as skillsApi from '../skills';
import * as authApi from '../auth';

vi.mock('@/api/client', () => ({
  request: vi.fn(),
  resolveAssetUrl: vi.fn((url) => url),
  TOKEN_KEY: 'token',
}));

describe('API wrapper modules', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    request.mockResolvedValue({ ok: true });
  });

  it('members API memanggil endpoint yang benar dan meng-encode slug', async () => {
    await membersApi.getMembers();
    expect(request).toHaveBeenLastCalledWith('/members');

    await membersApi.getMemberBySlug('ahmad alvin');
    expect(request).toHaveBeenLastCalledWith('/members/ahmad%20alvin');

    await membersApi.updateMember(7, { name: 'Baru' });
    expect(request).toHaveBeenLastCalledWith('/members/7', {
      method: 'PUT',
      body: { name: 'Baru' },
    });
  });

  it('projects API mendukung filter owner dan CRUD', async () => {
    await projectsApi.getProjects();
    expect(request).toHaveBeenLastCalledWith('/projects');

    await projectsApi.getProjects('alif');
    expect(request).toHaveBeenLastCalledWith('/projects?owner=alif');

    await projectsApi.getProject(3);
    expect(request).toHaveBeenLastCalledWith('/projects/3');

    await projectsApi.createProject({ title: 'A' });
    expect(request).toHaveBeenLastCalledWith('/projects', { method: 'POST', body: { title: 'A' } });

    await projectsApi.updateProject(3, { title: 'B' });
    expect(request).toHaveBeenLastCalledWith('/projects/3', {
      method: 'PUT',
      body: { title: 'B' },
    });

    await projectsApi.deleteProject(3);
    expect(request).toHaveBeenLastCalledWith('/projects/3', { method: 'DELETE' });
  });

  it('experiences API mendukung filter owner dan CRUD', async () => {
    await experiencesApi.getExperiences();
    expect(request).toHaveBeenLastCalledWith('/experiences');

    await experiencesApi.getExperiences('ismi');
    expect(request).toHaveBeenLastCalledWith('/experiences?owner=ismi');

    await experiencesApi.getExperience(4);
    expect(request).toHaveBeenLastCalledWith('/experiences/4');

    await experiencesApi.createExperience({ role: 'Admin' });
    expect(request).toHaveBeenLastCalledWith('/experiences', {
      method: 'POST',
      body: { role: 'Admin' },
    });

    await experiencesApi.updateExperience(4, { role: 'Lead' });
    expect(request).toHaveBeenLastCalledWith('/experiences/4', {
      method: 'PUT',
      body: { role: 'Lead' },
    });

    await experiencesApi.deleteExperience(4);
    expect(request).toHaveBeenLastCalledWith('/experiences/4', { method: 'DELETE' });
  });

  it('skills API mendukung filter owner dan CRUD', async () => {
    await skillsApi.getSkills();
    expect(request).toHaveBeenLastCalledWith('/skills');

    await skillsApi.getSkills('alvin');
    expect(request).toHaveBeenLastCalledWith('/skills?owner=alvin');

    await skillsApi.getSkill(2);
    expect(request).toHaveBeenLastCalledWith('/skills/2');

    await skillsApi.createSkill({ name: 'Vue' });
    expect(request).toHaveBeenLastCalledWith('/skills', {
      method: 'POST',
      body: { name: 'Vue' },
    });

    await skillsApi.updateSkill(2, { name: 'Vue 3' });
    expect(request).toHaveBeenLastCalledWith('/skills/2', {
      method: 'PUT',
      body: { name: 'Vue 3' },
    });

    await skillsApi.deleteSkill(2);
    expect(request).toHaveBeenLastCalledWith('/skills/2', { method: 'DELETE' });
  });

  it('auth API memanggil endpoint login dan me', async () => {
    await authApi.login('admin', 'rahasia');
    expect(request).toHaveBeenLastCalledWith('/auth/login', {
      method: 'POST',
      body: { username: 'admin', password: 'rahasia' },
    });

    await authApi.me();
    expect(request).toHaveBeenLastCalledWith('/auth/me');
  });
});
