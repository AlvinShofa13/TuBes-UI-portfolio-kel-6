import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { useMember } from '../useMember';
import { useMemberContent } from '../useMemberContent';
import * as membersApi from '@/api/members';
import * as experiencesApi from '@/api/experiences';
import * as skillsApi from '@/api/skills';

vi.mock('@/api/members', () => ({
  getMemberBySlug: vi.fn(),
}));

vi.mock('@/api/experiences', () => ({
  getExperiences: vi.fn(),
}));

vi.mock('@/api/skills', () => ({
  getSkills: vi.fn(),
}));

const sampleMember = {
  id: 'alif',
  owner: 'alif',
  name: 'Alif Mursalim',
  slug: 'alif',
  projects: [],
  experiences: [],
  skills: [],
};

function mountComposable(composable) {
  let exposed;
  const Host = defineComponent({
    setup() {
      exposed = composable();
      return () => h('div');
    },
  });
  const wrapper = mount(Host);
  return { wrapper, state: exposed };
}

describe('useMember', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('memuat data anggota saat mounted dan mengubah loading menjadi false', async () => {
    let resolveMember;
    membersApi.getMemberBySlug.mockReturnValue(
      new Promise((resolve) => {
        resolveMember = resolve;
      })
    );

    const { state } = mountComposable(() => useMember('alif'));

    expect(membersApi.getMemberBySlug).toHaveBeenCalledWith('alif');
    expect(state.loading.value).toBe(true);
    expect(state.member.value).toBeNull();

    resolveMember(sampleMember);
    await flushPromises();

    expect(state.loading.value).toBe(false);
    expect(state.member.value).toEqual(sampleMember);
    expect(state.error.value).toBeNull();
  });

  it('menyimpan error saat gagal dan bisa pulih lewat reload', async () => {
    membersApi.getMemberBySlug
      .mockRejectedValueOnce(new Error('Server mati'))
      .mockResolvedValueOnce(sampleMember);

    const { state } = mountComposable(() => useMember('alif'));
    await flushPromises();

    expect(state.loading.value).toBe(false);
    expect(state.error.value).toBeInstanceOf(Error);
    expect(state.error.value.message).toBe('Server mati');
    expect(state.member.value).toBeNull();

    await state.reload();
    await flushPromises();

    expect(membersApi.getMemberBySlug).toHaveBeenCalledTimes(2);
    expect(state.error.value).toBeNull();
    expect(state.member.value).toEqual(sampleMember);
  });
});

describe('useMemberContent', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('memuat experiences dan skills secara paralel lalu mengelompokkan skill', async () => {
    experiencesApi.getExperiences.mockResolvedValue([
      { id: 1, role: 'Intern', organization: 'Peruri' },
    ]);
    skillsApi.getSkills.mockResolvedValue([
      { id: 1, name: 'TOGAF ADM', category: 'Domain & Technical Skills', level: 'Mahir' },
      { id: 2, name: 'Kerja Tim', category: 'Core & Soft Skills', level: 'Kuat' },
      { id: 3, name: 'Catatan', category: 'Domain & Technical Skills', level: '' },
      { id: 4, name: 'Tanpa Kategori' },
    ]);

    const { state } = mountComposable(() => useMemberContent('ismi'));
    await flushPromises();

    expect(experiencesApi.getExperiences).toHaveBeenCalledWith('ismi');
    expect(skillsApi.getSkills).toHaveBeenCalledWith('ismi');
    expect(state.loading.value).toBe(false);
    expect(state.error.value).toBe('');
    expect(state.experiences.value).toHaveLength(1);
    expect(state.skills.value).toHaveLength(4);

    expect(state.groupedSkills.value).toEqual([
      {
        category: 'Domain & Technical Skills',
        items: [
          { name: 'TOGAF ADM', level: 'Mahir' },
          { name: 'Catatan', level: '' },
        ],
      },
      {
        category: 'Core & Soft Skills',
        items: [{ name: 'Kerja Tim', level: 'Kuat' }],
      },
      {
        category: 'Technical',
        items: [{ name: 'Tanpa Kategori', level: '' }],
      },
    ]);
  });

  it('mengosongkan data bila API mengembalikan nilai non-array', async () => {
    experiencesApi.getExperiences.mockResolvedValue(null);
    skillsApi.getSkills.mockResolvedValue(undefined);

    const { state } = mountComposable(() => useMemberContent('alif'));
    await flushPromises();

    expect(state.experiences.value).toEqual([]);
    expect(state.skills.value).toEqual([]);
    expect(state.groupedSkills.value).toEqual([]);
  });

  it('menampilkan pesan error dan memulihkan data saat reload', async () => {
    experiencesApi.getExperiences.mockRejectedValueOnce(new Error('Gagal koneksi'));
    skillsApi.getSkills.mockResolvedValue([]);

    const { state } = mountComposable(() => useMemberContent('ismi'));
    await flushPromises();

    expect(state.loading.value).toBe(false);
    expect(state.error.value).toBe('Gagal koneksi');

    experiencesApi.getExperiences.mockResolvedValueOnce([
      { id: 2, role: 'Project Admin', organization: 'INA Digital' },
    ]);
    await state.reload();

    expect(state.error.value).toBe('');
    expect(state.experiences.value).toHaveLength(1);
  });

  it('memakai pesan error default bila error tidak memiliki message', async () => {
    experiencesApi.getExperiences.mockRejectedValue('boom');
    skillsApi.getSkills.mockResolvedValue([]);

    const { state } = mountComposable(() => useMemberContent('ismi'));
    await flushPromises();

    expect(state.error.value).toBe('Gagal memuat data pengalaman dan keahlian.');
  });
});
