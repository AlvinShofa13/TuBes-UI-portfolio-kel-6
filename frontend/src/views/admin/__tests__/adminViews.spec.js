import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import ui from '@/plugins/ui';
import ExperienceListView from '../ExperienceListView.vue';
import ExperienceFormView from '../ExperienceFormView.vue';
import SkillListView from '../SkillListView.vue';
import SkillFormView from '../SkillFormView.vue';
import ProjectListView from '../ProjectListView.vue';
import ProjectFormView from '../ProjectFormView.vue';
import MemberListView from '../MemberListView.vue';
import ProjectPhotoUploader from '@/components/ProjectPhotoUploader.vue';
import AdminLayout from '@/layouts/AdminLayout.vue';
import LoginView from '../LoginView.vue';
import * as experiencesApi from '@/api/experiences';
import * as skillsApi from '@/api/skills';
import * as projectsApi from '@/api/projects';
import * as membersApi from '@/api/members';
import * as clientApi from '@/api/client';

const routerMock = vi.hoisted(() => ({ push: vi.fn() }));
const routeMock = vi.hoisted(() => ({ query: {} }));
const authMock = vi.hoisted(() => ({ login: vi.fn(), logout: vi.fn() }));

vi.mock('vue-router', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useRouter: () => routerMock,
    useRoute: () => routeMock,
  };
});

vi.mock('@/api/experiences', () => ({
  getExperiences: vi.fn(),
  getExperience: vi.fn(),
  createExperience: vi.fn(),
  updateExperience: vi.fn(),
  deleteExperience: vi.fn(),
}));

vi.mock('@/api/skills', () => ({
  getSkills: vi.fn(),
  getSkill: vi.fn(),
  createSkill: vi.fn(),
  updateSkill: vi.fn(),
  deleteSkill: vi.fn(),
}));

vi.mock('@/api/projects', () => ({
  getProjects: vi.fn(),
  getProject: vi.fn(),
  createProject: vi.fn(),
  updateProject: vi.fn(),
  deleteProject: vi.fn(),
}));

vi.mock('@/api/members', () => ({
  getMembers: vi.fn(),
  getMemberBySlug: vi.fn(),
  updateMember: vi.fn(),
}));

vi.mock('@/api/client', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    uploadFile: vi.fn(),
  };
});

vi.mock('@/composables/useAuth', () => ({
  useAuth: () => ({
    isLoggedIn: true,
    login: authMock.login,
    logout: authMock.logout,
  }),
}));

const mountOptions = {
  global: {
    plugins: [ui],
    stubs: { RouterLink: true, Teleport: true },
  },
};

function fieldByLabel(wrapper, text) {
  const label = wrapper.findAll('label').find((item) => item.text().includes(text));
  if (!label) throw new Error(`Label "${text}" tidak ditemukan`);
  return label.find('input, select, textarea');
}

const sampleExperience = {
  id: 11,
  owner: 'ismi',
  role: 'IT Project Administrator',
  organization: 'Perum Peruri',
  location: 'Jakarta',
  period: '2026 - Sekarang',
  type: 'Magang',
  description: 'Mendukung administrasi proyek IT.',
  responsibilities: ['Menyusun MOM', 'Screening CV'],
  tags: ['IT Project Administration', 'MOM'],
  evidenceImages: [{ src: '/evidence/rapat.jpg', caption: 'Dokumentasi rapat' }],
  current: true,
  sortOrder: 2,
};

const sampleSkill = {
  id: 5,
  owner: 'dito',
  name: 'Laravel',
  category: 'Technical',
  level: 'Intermediate',
  sortOrder: 1,
};

const sampleProject = {
  id: 3,
  owner: 'alvin',
  title: 'Sistem Absensi',
  category: 'Web Development',
  period: '2025',
  role: 'Backend Developer',
  summary: 'Aplikasi absensi.',
  background: 'Manual.',
  objective: 'Digitalisasi.',
  features: ['Login'],
  techStack: ['Laravel'],
  contribution: 'Backend.',
  visualLabel: 'Dashboard',
  imageUrl: '/img/absensi.png',
  repoUrl: 'https://github.com/example/absensi',
  demoUrl: 'https://absensi.example.com',
};

describe('Admin Experience Views', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubGlobal('confirm', vi.fn(() => true));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('ExperienceListView memuat data, memfilter owner, dan menghapus dengan toast', async () => {
    experiencesApi.getExperiences.mockResolvedValue([sampleExperience]);

    const wrapper = mount(ExperienceListView, mountOptions);
    await flushPromises();

    expect(experiencesApi.getExperiences).toHaveBeenCalledWith(undefined);
    expect(wrapper.text()).toContain('IT Project Administrator');
    expect(wrapper.text()).toContain('Perum Peruri');
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);

    const filtered = [{ ...sampleExperience, id: 12, owner: 'alif', role: 'AI Intern' }];
    experiencesApi.getExperiences.mockResolvedValueOnce(filtered);
    await wrapper.find('select').setValue('alif');
    await flushPromises();

    expect(experiencesApi.getExperiences).toHaveBeenLastCalledWith('alif');
    expect(wrapper.text()).toContain('AI Intern');
    expect(wrapper.text()).not.toContain('IT Project Administrator');

    experiencesApi.deleteExperience.mockResolvedValueOnce(null);
    const deleteBtn = wrapper.findAll('button').find((b) => b.text() === 'Hapus');
    await deleteBtn.trigger('click');
    await flushPromises();

    expect(confirm).toHaveBeenCalled();
    expect(experiencesApi.deleteExperience).toHaveBeenCalledWith(12);
    expect(wrapper.findAll('tbody tr')).toHaveLength(0);
    expect(wrapper.text()).toContain('Experience berhasil dihapus.');
  });

  it('ExperienceListView tidak menghapus saat konfirmasi dibatalkan', async () => {
    experiencesApi.getExperiences.mockResolvedValue([sampleExperience]);
    confirm.mockReturnValueOnce(false);

    const wrapper = mount(ExperienceListView, mountOptions);
    await flushPromises();

    const deleteBtn = wrapper.findAll('button').find((b) => b.text() === 'Hapus');
    await deleteBtn.trigger('click');
    await flushPromises();

    expect(experiencesApi.deleteExperience).not.toHaveBeenCalled();
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
  });

  it('ExperienceListView menampilkan error toast saat hapus gagal dan error state saat memuat gagal', async () => {
    experiencesApi.getExperiences
      .mockRejectedValueOnce(new Error('DB mati'))
      .mockResolvedValueOnce([sampleExperience]);

    const wrapper = mount(ExperienceListView, mountOptions);
    await flushPromises();
    expect(wrapper.find('[role="alert"]').text()).toContain('DB mati');

    const retryBtn = wrapper.findAll('button').find((b) => b.text().includes('Coba Lagi'));
    await retryBtn.trigger('click');
    await flushPromises();
    expect(wrapper.text()).toContain('IT Project Administrator');

    experiencesApi.deleteExperience.mockRejectedValueOnce(new Error('Gagal hapus'));
    const deleteBtn = wrapper.findAll('button').find((b) => b.text() === 'Hapus');
    await deleteBtn.trigger('click');
    await flushPromises();

    expect(wrapper.text()).toContain('Gagal hapus');
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
  });

  it('ExperienceListView menampilkan EmptyState saat data kosong', async () => {
    experiencesApi.getExperiences.mockResolvedValueOnce([]);

    const wrapper = mount(ExperienceListView, mountOptions);
    await flushPromises();

    expect(wrapper.text()).toContain('Belum ada experience');
  });

  it('ExperienceFormView memvalidasi field wajib sebelum membuat experience', async () => {
    const wrapper = mount(ExperienceFormView, mountOptions);
    await flushPromises();

    expect(wrapper.text()).toContain('Tambah Experience Baru');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(experiencesApi.createExperience).not.toHaveBeenCalled();
    expect(wrapper.find('.form-error').text()).toContain('Role dan organisasi wajib diisi.');
  });

  it('ExperienceFormView membuat experience dengan payload ter-normalisasi', async () => {
    experiencesApi.createExperience.mockResolvedValueOnce({ id: 99 });

    const wrapper = mount(ExperienceFormView, mountOptions);
    await flushPromises();

    await fieldByLabel(wrapper, 'Pemilik').setValue('ismi');
    await fieldByLabel(wrapper, 'Role / Posisi').setValue('  IT Project Administrator  ');
    await fieldByLabel(wrapper, 'Organisasi / Perusahaan').setValue('  Perum Peruri ');
    await fieldByLabel(wrapper, 'Lokasi').setValue('Jakarta');
    await fieldByLabel(wrapper, 'Periode').setValue('2026 - Sekarang');
    await fieldByLabel(wrapper, 'Tipe').setValue('Magang');
    await fieldByLabel(wrapper, 'Urutan Tampil').setValue('3');
    await fieldByLabel(wrapper, 'Masih berlangsung').setValue(true);
    await fieldByLabel(wrapper, 'Deskripsi').setValue('Mendukung proyek IT.');
    await fieldByLabel(wrapper, 'Tanggung Jawab').setValue('Menyusun MOM\n\nScreening CV\n');
    await fieldByLabel(wrapper, 'Tags').setValue('MOM, Administrasi Proyek');
    await fieldByLabel(wrapper, 'Evidence Images').setValue(
      '/evidence/rapat.jpg | Dokumentasi rapat\n/evidence/notulen.jpg'
    );

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(experiencesApi.createExperience).toHaveBeenCalledWith({
      owner: 'ismi',
      role: 'IT Project Administrator',
      organization: 'Perum Peruri',
      location: 'Jakarta',
      period: '2026 - Sekarang',
      type: 'Magang',
      description: 'Mendukung proyek IT.',
      responsibilities: ['Menyusun MOM', 'Screening CV'],
      tags: ['MOM', 'Administrasi Proyek'],
      evidenceImages: [
        { src: '/evidence/rapat.jpg', caption: 'Dokumentasi rapat' },
        { src: '/evidence/notulen.jpg', caption: '' },
      ],
      current: true,
      sortOrder: 3,
    });
    expect(routerMock.push).toHaveBeenCalledWith({ name: 'admin-experiences' });
  });

  it('ExperienceFormView memakai dropdown tipe dengan opsi yang tersedia', async () => {
    const wrapper = mount(ExperienceFormView, mountOptions);
    await flushPromises();

    const typeSelect = fieldByLabel(wrapper, 'Tipe');
    expect(typeSelect.element.tagName).toBe('SELECT');
    const values = typeSelect.findAll('option').map((option) => option.element.value);
    expect(values).toEqual([
      '',
      'Magang',
      'Organisasi',
      'Full Time',
      'Part Time',
      'Contract',
      'Freelance',
    ]);
  });

  it('ExperienceFormView memetakan tipe lama ke opsi dropdown saat edit', async () => {
    experiencesApi.getExperience.mockResolvedValueOnce({
      ...sampleExperience,
      type: 'Pekerjaan',
    });

    const wrapper = mount(ExperienceFormView, {
      ...mountOptions,
      props: { id: '11' },
    });
    await flushPromises();

    expect(fieldByLabel(wrapper, 'Tipe').element.value).toBe('Full Time');
  });

  it('ExperienceFormView memuat data untuk edit dan memanggil updateExperience', async () => {
    experiencesApi.getExperience.mockResolvedValueOnce(sampleExperience);
    experiencesApi.updateExperience.mockResolvedValueOnce({ ...sampleExperience, role: 'Lead' });

    const wrapper = mount(ExperienceFormView, {
      ...mountOptions,
      props: { id: '11' },
    });
    await flushPromises();

    expect(experiencesApi.getExperience).toHaveBeenCalledWith('11');
    expect(wrapper.text()).toContain('Edit Experience');
    expect(fieldByLabel(wrapper, 'Role / Posisi').element.value).toBe('IT Project Administrator');
    expect(fieldByLabel(wrapper, 'Organisasi / Perusahaan').element.value).toBe('Perum Peruri');
    expect(fieldByLabel(wrapper, 'Tanggung Jawab').element.value).toBe('Menyusun MOM\nScreening CV');
    expect(fieldByLabel(wrapper, 'Tags').element.value).toBe('IT Project Administration, MOM');
    expect(fieldByLabel(wrapper, 'Evidence Images').element.value).toBe(
      '/evidence/rapat.jpg | Dokumentasi rapat'
    );

    await fieldByLabel(wrapper, 'Role / Posisi').setValue('Lead');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(experiencesApi.updateExperience).toHaveBeenCalledTimes(1);
    const [id, payload] = experiencesApi.updateExperience.mock.calls[0];
    expect(id).toBe('11');
    expect(payload.role).toBe('Lead');
    expect(payload.owner).toBe('ismi');
    expect(routerMock.push).toHaveBeenCalledWith({ name: 'admin-experiences' });
  });

  it('ExperienceFormView menampilkan error saat gagal memuat data edit', async () => {
    experiencesApi.getExperience.mockRejectedValueOnce(new Error('Data tidak ditemukan'));

    const wrapper = mount(ExperienceFormView, {
      ...mountOptions,
      props: { id: '404' },
    });
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toContain('Data tidak ditemukan');
  });

  it('ExperienceFormView menampilkan error saat penyimpanan gagal', async () => {
    experiencesApi.createExperience.mockRejectedValueOnce(new Error('Validasi server gagal'));

    const wrapper = mount(ExperienceFormView, mountOptions);
    await flushPromises();

    await fieldByLabel(wrapper, 'Role / Posisi').setValue('Admin');
    await fieldByLabel(wrapper, 'Organisasi / Perusahaan').setValue('PT Contoh');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('.form-error').text()).toContain('Validasi server gagal');
    expect(routerMock.push).not.toHaveBeenCalled();
  });
});

describe('Admin Skill Views', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubGlobal('confirm', vi.fn(() => true));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('SkillListView memuat data, memfilter owner, dan menghapus skill', async () => {
    skillsApi.getSkills.mockResolvedValue([sampleSkill]);

    const wrapper = mount(SkillListView, mountOptions);
    await flushPromises();

    expect(skillsApi.getSkills).toHaveBeenCalledWith(undefined);
    expect(wrapper.text()).toContain('Laravel');
    expect(wrapper.text()).toContain('Intermediate');

    const filtered = [{ ...sampleSkill, id: 6, owner: 'alif', name: 'Python' }];
    skillsApi.getSkills.mockResolvedValueOnce(filtered);
    await wrapper.find('select').setValue('alif');
    await flushPromises();

    expect(skillsApi.getSkills).toHaveBeenLastCalledWith('alif');
    expect(wrapper.text()).toContain('Python');
    expect(wrapper.text()).not.toContain('Laravel');

    skillsApi.deleteSkill.mockResolvedValueOnce(null);
    const deleteBtn = wrapper.findAll('button').find((b) => b.text() === 'Hapus');
    await deleteBtn.trigger('click');
    await flushPromises();

    expect(skillsApi.deleteSkill).toHaveBeenCalledWith(6);
    expect(wrapper.findAll('tbody tr')).toHaveLength(0);
    expect(wrapper.text()).toContain('Skill berhasil dihapus.');
  });

  it('SkillListView menampilkan error state, retry, dan empty state', async () => {
    skillsApi.getSkills
      .mockRejectedValueOnce(new Error('Query gagal'))
      .mockResolvedValueOnce([]);

    const wrapper = mount(SkillListView, mountOptions);
    await flushPromises();
    expect(wrapper.find('[role="alert"]').text()).toContain('Query gagal');

    const retryBtn = wrapper.findAll('button').find((b) => b.text().includes('Coba Lagi'));
    await retryBtn.trigger('click');
    await flushPromises();
    expect(wrapper.text()).toContain('Belum ada skill');
  });

  it('SkillFormView memvalidasi nama skill dan membuat data baru', async () => {
    skillsApi.createSkill.mockResolvedValueOnce({ id: 20 });

    const wrapper = mount(SkillFormView, mountOptions);
    await flushPromises();

    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('.form-error').text()).toContain('Nama skill wajib diisi.');
    expect(skillsApi.createSkill).not.toHaveBeenCalled();

    await fieldByLabel(wrapper, 'Pemilik').setValue('alvin');
    await fieldByLabel(wrapper, 'Nama Skill').setValue('  Node.js ');
    await fieldByLabel(wrapper, 'Kategori').setValue('Technical');
    await fieldByLabel(wrapper, 'Level').setValue('Advanced');
    await fieldByLabel(wrapper, 'Urutan Tampil').setValue('2');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(skillsApi.createSkill).toHaveBeenCalledWith({
      owner: 'alvin',
      name: 'Node.js',
      category: 'Technical',
      level: 'Advanced',
      sortOrder: 2,
    });
    expect(routerMock.push).toHaveBeenCalledWith({ name: 'admin-skills' });
  });

  it('SkillFormView memakai dropdown level dengan opsi baku', async () => {
    const wrapper = mount(SkillFormView, mountOptions);
    await flushPromises();

    const levelSelect = fieldByLabel(wrapper, 'Level');
    expect(levelSelect.element.tagName).toBe('SELECT');
    const values = levelSelect.findAll('option').map((option) => option.element.value);
    expect(values).toEqual(['', 'Beginner', 'Intermediate', 'Advanced', 'Expert']);
  });

  it('SkillFormView memetakan level lama ke opsi dropdown saat edit', async () => {
    skillsApi.getSkill.mockResolvedValueOnce({ ...sampleSkill, level: 'Mahir' });
    skillsApi.updateSkill.mockResolvedValueOnce({ ...sampleSkill, level: 'Advanced' });

    const wrapper = mount(SkillFormView, {
      ...mountOptions,
      props: { id: '5' },
    });
    await flushPromises();

    expect(fieldByLabel(wrapper, 'Level').element.value).toBe('Advanced');

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(skillsApi.updateSkill).toHaveBeenCalledWith(
      '5',
      expect.objectContaining({ level: 'Advanced' })
    );
  });

  it('SkillFormView memuat data edit lalu memanggil updateSkill', async () => {
    skillsApi.getSkill.mockResolvedValueOnce(sampleSkill);
    skillsApi.updateSkill.mockResolvedValueOnce({ ...sampleSkill, name: 'Laravel 11' });

    const wrapper = mount(SkillFormView, {
      ...mountOptions,
      props: { id: '5' },
    });
    await flushPromises();

    expect(skillsApi.getSkill).toHaveBeenCalledWith('5');
    expect(fieldByLabel(wrapper, 'Nama Skill').element.value).toBe('Laravel');
    expect(fieldByLabel(wrapper, 'Level').element.value).toBe('Intermediate');

    await fieldByLabel(wrapper, 'Nama Skill').setValue('Laravel 11');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(skillsApi.updateSkill).toHaveBeenCalledWith('5', {
      owner: 'dito',
      name: 'Laravel 11',
      category: 'Technical',
      level: 'Intermediate',
      sortOrder: 1,
    });
    expect(routerMock.push).toHaveBeenCalledWith({ name: 'admin-skills' });
  });

  it('SkillFormView menampilkan error saat gagal memuat data edit', async () => {
    skillsApi.getSkill.mockRejectedValueOnce(new Error('Skill hilang'));

    const wrapper = mount(SkillFormView, {
      ...mountOptions,
      props: { id: '404' },
    });
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toContain('Skill hilang');
  });
});

describe('Admin Project Views', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubGlobal('confirm', vi.fn(() => true));
    vi.stubGlobal('alert', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('ProjectListView memuat data, memfilter owner, dan menghapus project', async () => {
    projectsApi.getProjects.mockResolvedValue([sampleProject]);

    const wrapper = mount(ProjectListView, mountOptions);
    await flushPromises();

    expect(projectsApi.getProjects).toHaveBeenCalledWith(undefined);
    expect(wrapper.text()).toContain('Sistem Absensi');
    expect(wrapper.text()).toContain('Web Development');

    projectsApi.getProjects.mockResolvedValueOnce([{ ...sampleProject, id: 4, owner: 'alif', title: 'Klasifikasi' }]);
    await wrapper.find('select').setValue('alif');
    await flushPromises();

    expect(projectsApi.getProjects).toHaveBeenLastCalledWith('alif');
    expect(wrapper.text()).toContain('Klasifikasi');
    expect(wrapper.text()).not.toContain('Sistem Absensi');

    projectsApi.deleteProject.mockResolvedValueOnce(null);
    const deleteBtn = wrapper.findAll('button').find((b) => b.text() === 'Hapus');
    await deleteBtn.trigger('click');
    await flushPromises();

    expect(confirm).toHaveBeenCalled();
    expect(projectsApi.deleteProject).toHaveBeenCalledWith(4);
    expect(wrapper.findAll('tbody tr')).toHaveLength(0);
  });

  it('ProjectListView menampilkan error alert saat hapus gagal dan error state saat load gagal', async () => {
    projectsApi.getProjects
      .mockRejectedValueOnce(new Error('Tabel project error'))
      .mockResolvedValueOnce([sampleProject]);

    const wrapper = mount(ProjectListView, mountOptions);
    await flushPromises();
    expect(wrapper.find('[role="alert"]').text()).toContain('Tabel project error');

    await wrapper.find('select').setValue('alvin');
    await flushPromises();
    expect(wrapper.text()).toContain('Sistem Absensi');

    projectsApi.deleteProject.mockRejectedValueOnce(new Error('Foreign key constraint'));
    const deleteBtn = wrapper.findAll('button').find((b) => b.text() === 'Hapus');
    await deleteBtn.trigger('click');
    await flushPromises();

    expect(alert).toHaveBeenCalledWith('Foreign key constraint');
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
  });

  it('ProjectListView menampilkan pesan kosong saat belum ada project', async () => {
    projectsApi.getProjects.mockResolvedValueOnce([]);

    const wrapper = mount(ProjectListView, mountOptions);
    await flushPromises();

    expect(wrapper.text()).toContain('Belum ada project.');
  });

  it('ProjectFormView membuat project dengan array fitur dan tech stack', async () => {
    projectsApi.createProject.mockResolvedValueOnce({ id: 30 });

    const wrapper = mount(ProjectFormView, mountOptions);
    await flushPromises();

    await fieldByLabel(wrapper, 'Pemilik Project').setValue('alvin');
    await fieldByLabel(wrapper, 'Judul Project').setValue('Sistem Absensi');
    await fieldByLabel(wrapper, 'Kategori').setValue('Web Development');
    await fieldByLabel(wrapper, 'Periode').setValue('2025');
    await fieldByLabel(wrapper, 'Peran / Role').setValue('Backend Developer');
    await fieldByLabel(wrapper, 'Tech Stack').setValue('Laravel, MySQL, Vue');
    await fieldByLabel(wrapper, 'Ringkasan (Summary)').setValue('Aplikasi absensi.');
    await fieldByLabel(wrapper, 'Latar Belakang').setValue('Manual.');
    await fieldByLabel(wrapper, 'Tujuan').setValue('Digitalisasi.');
    await fieldByLabel(wrapper, 'Fitur Utama').setValue('Login\nRekap Kehadiran\n');
    await fieldByLabel(wrapper, 'Kontribusi').setValue('Backend.');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(projectsApi.createProject).toHaveBeenCalledWith({
      owner: 'alvin',
      owners: ['alvin'],
      title: 'Sistem Absensi',
      category: 'Web Development',
      period: '2025',
      role: 'Backend Developer',
      summary: 'Aplikasi absensi.',
      background: 'Manual.',
      objective: 'Digitalisasi.',
      features: ['Login', 'Rekap Kehadiran'],
      techStack: ['Laravel', 'MySQL', 'Vue'],
      contribution: 'Backend.',
      visualLabel: '',
      images: [],
      imageUrl: '',
      repoUrl: '',
      demoUrl: '',
    });
    expect(routerMock.push).toHaveBeenCalledWith({ name: 'admin-projects' });
  });

  it('ProjectFormView mendukung banyak anggota dan hingga 5 foto project', async () => {
    projectsApi.createProject.mockResolvedValueOnce({ id: 31 });

    const wrapper = mount(ProjectFormView, mountOptions);
    await flushPromises();

    await fieldByLabel(wrapper, 'Pemilik Project').setValue('alvin');
    await wrapper.find('input[type="checkbox"][value="ismi"]').setValue(true);
    await wrapper.find('input[type="checkbox"][value="dito"]').setValue(true);
    await fieldByLabel(wrapper, 'Judul Project').setValue('Project Kolaborasi');
    await fieldByLabel(wrapper, 'Kategori').setValue('Web Development');
    await fieldByLabel(wrapper, 'Ringkasan (Summary)').setValue('Dikerjakan bersama tim.');

    const uploader = wrapper.findComponent(ProjectPhotoUploader);
    for (const url of [
      'https://drive.google.com/foto-1',
      'https://drive.google.com/foto-2',
      '/uploads/foto-3.jpg',
    ]) {
      await uploader.find('.photo-uploader input[type="url"]').setValue(url);
      await uploader.find('.add-url-btn').trigger('click');
    }
    expect(uploader.text()).toContain('3/5');

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    const payload = projectsApi.createProject.mock.calls[0][0];
    expect(payload.owner).toBe('alvin');
    expect(payload.owners).toEqual(['alvin', 'ismi', 'dito']);
    expect(payload.images).toEqual([
      'https://drive.google.com/foto-1',
      'https://drive.google.com/foto-2',
      '/uploads/foto-3.jpg',
    ]);
    expect(payload.imageUrl).toBe('https://drive.google.com/foto-1');
    expect(wrapper.findAll('.photo-uploader .photo-item')).toHaveLength(4);
  });

  it('ProjectPhotoUploader mengunggah file lewat tombol upload dan menampilkan error upload', async () => {
    clientApi.uploadFile.mockResolvedValueOnce({ url: '/uploads/hasil.jpg' });
    const wrapper = mount(ProjectPhotoUploader, {
      props: { modelValue: [], max: 5 },
      global: { plugins: [ui] },
    });

    const input = wrapper.find('input[type="file"]');
    const file = new File(['img'], 'foto.jpg', { type: 'image/jpeg' });
    Object.defineProperty(input.element, 'files', { value: [file], configurable: true });
    await input.trigger('change');
    await flushPromises();

    expect(clientApi.uploadFile).toHaveBeenCalledWith(file);
    expect(wrapper.emitted('update:modelValue')[0]).toEqual([['/uploads/hasil.jpg']]);

    clientApi.uploadFile.mockRejectedValueOnce(new Error('Ukuran file maksimal 5MB'));
    const input2 = wrapper.find('input[type="file"]');
    Object.defineProperty(input2.element, 'files', { value: [file], configurable: true });
    await input2.trigger('change');
    await flushPromises();
    expect(wrapper.text()).toContain('Ukuran file maksimal 5MB');
  });

  it('ProjectPhotoUploader membatasi maksimal 5 foto', async () => {
    const wrapper = mount(ProjectPhotoUploader, {
      props: {
        modelValue: ['/uploads/1.jpg', '/uploads/2.jpg', '/uploads/3.jpg', '/uploads/4.jpg', '/uploads/5.jpg'],
        max: 5,
      },
      global: { plugins: [ui] },
    });
    expect(wrapper.text()).toContain('5/5');
    expect(wrapper.text()).not.toContain('+ Upload Foto');
    expect(wrapper.find('.url-row').exists()).toBe(false);
  });

  it('ProjectFormView memuat data edit dan memanggil updateProject', async () => {
    projectsApi.getProject.mockResolvedValueOnce(sampleProject);
    projectsApi.updateProject.mockResolvedValueOnce({ ...sampleProject, title: 'Absensi v2' });

    const wrapper = mount(ProjectFormView, {
      ...mountOptions,
      props: { id: '3' },
    });
    await flushPromises();

    expect(projectsApi.getProject).toHaveBeenCalledWith('3');
    expect(wrapper.text()).toContain('Edit Project');
    expect(fieldByLabel(wrapper, 'Judul Project').element.value).toBe('Sistem Absensi');
    expect(fieldByLabel(wrapper, 'Fitur Utama').element.value).toBe('Login');
    expect(fieldByLabel(wrapper, 'Tech Stack').element.value).toBe('Laravel');

    await fieldByLabel(wrapper, 'Judul Project').setValue('Absensi v2');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(projectsApi.updateProject).toHaveBeenCalledTimes(1);
    const [id, payload] = projectsApi.updateProject.mock.calls[0];
    expect(id).toBe('3');
    expect(payload.title).toBe('Absensi v2');
    expect(routerMock.push).toHaveBeenCalledWith({ name: 'admin-projects' });
  });

  it('ProjectFormView menampilkan error saat load atau simpan gagal', async () => {
    projectsApi.getProject.mockRejectedValueOnce(new Error('Project tidak ada'));
    const loadWrapper = mount(ProjectFormView, {
      ...mountOptions,
      props: { id: '99' },
    });
    await flushPromises();
    expect(loadWrapper.find('.error').text()).toContain('Project tidak ada');

    projectsApi.createProject.mockRejectedValueOnce(new Error('Data project tidak valid'));
    const wrapper = mount(ProjectFormView, mountOptions);
    await flushPromises();
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('.error').text()).toContain('Data project tidak valid');
    expect(routerMock.push).not.toHaveBeenCalledWith({ name: 'admin-projects' });
  });
});

describe('Admin Member & Layout', () => {
  const members = [
    {
      id: 'ismiati',
      slug: 'ismiati',
      name: 'Ismiati Andini',
      nim: '1020423000056',
      initials: 'IA',
      photo: '/assets/members/ismiati.jpg',
      headline: 'IT Project Administrator',
      contacts: {
        email: 'ismiatiandini6@gmail.com',
        linkedinUrl: 'https://www.linkedin.com/in/ismiati-andini/',
      },
      socialLinks: [
        { label: 'Email', url: 'mailto:ismiatiandini6@gmail.com' },
        { label: 'GitHub', url: 'https://github.com/ismiatiandini' },
        { label: 'LinkedIn', url: 'https://www.linkedin.com/in/ismiati-andini/' },
      ],
    },
    {
      id: 'nandito',
      slug: 'nandito',
      name: 'Nandito Maulana Yedikar',
      nim: '102042300053',
      initials: 'NM',
      photo: '/assets/members/nandito.jpg',
      contacts: { githubUrl: 'https://github.com/Nandito2545' },
    },
    {
      id: 'alif',
      slug: 'alif',
      name: 'Alif Mursalim',
      nim: '102042300057',
      initials: 'AM',
      photo: '/assets/members/alif.jpg',
      socialLinks: [{ label: 'GitHub', url: 'https://github.com/Lipp12' }],
    },
    {
      id: 'azriel',
      slug: 'azriel',
      name: 'Azriel Sabiq',
      nim: '102042300059',
      initials: 'AS',
      photo: '/assets/members/azriel.jpg',
      socialLinks: [{ label: 'GitHub', url: 'https://github.com/enduser666' }],
    },
    {
      id: 'ahmad-alvin',
      slug: 'ahmad-alvin',
      name: 'Ahmad Alvin Shofa',
      nim: '102042330058',
      initials: 'AAS',
      photo: '/assets/members/ahmad-alvin.jpg',
      socialLinks: [{ label: 'GitHub', url: 'https://github.com/AlvinShofa13' }],
    },
  ];

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('MemberListView menampilkan 5 anggota, link GitHub, dan upload foto profil', async () => {
    membersApi.getMembers.mockResolvedValueOnce(members);
    clientApi.uploadFile.mockResolvedValueOnce({ url: '/uploads/ismi-baru.jpg' });
    membersApi.updateMember.mockResolvedValueOnce({
      ...members[0],
      photo: '/uploads/ismi-baru.jpg',
    });

    const wrapper = mount(MemberListView, mountOptions);
    await flushPromises();

    expect(wrapper.findAll('.member-card')).toHaveLength(5);
    expect(wrapper.text()).toContain('Ismiati Andini');
    expect(wrapper.text()).toContain('Nandito Maulana Yedikar');
    expect(wrapper.find('a[href="https://github.com/ismiatiandini"]').exists()).toBe(true);
    expect(wrapper.find('a[href="mailto:ismiatiandini6@gmail.com"]').exists()).toBe(true);
    expect(wrapper.find('a[href="https://www.linkedin.com/in/ismiati-andini/"]').exists()).toBe(true);
    expect(wrapper.find('a[href="https://github.com/Nandito2545"]').exists()).toBe(true);
    expect(wrapper.find('a[href="https://github.com/Lipp12"]').exists()).toBe(true);
    expect(wrapper.find('a[href="https://github.com/enduser666"]').exists()).toBe(true);
    expect(wrapper.find('a[href="https://github.com/AlvinShofa13"]').exists()).toBe(true);
    expect(wrapper.findAll('input[type="file"]')).toHaveLength(5);

    const input = wrapper.find('input[type="file"]');
    const file = new File(['img'], 'profil.jpg', { type: 'image/jpeg' });
    Object.defineProperty(input.element, 'files', { value: [file], configurable: true });
    await input.trigger('change');
    await flushPromises();

    expect(clientApi.uploadFile).toHaveBeenCalledWith(file);
    expect(membersApi.updateMember).toHaveBeenCalledWith('ismiati', { photo: '/uploads/ismi-baru.jpg' });
    expect(wrapper.text()).toContain('Foto Ismiati Andini berhasil diperbarui.');
    expect(wrapper.find('.avatar-img').attributes('src')).toMatch(/\/uploads\/ismi-baru\.jpg$/);
  });

  it('MemberListView menampilkan error state dan toast saat upload gagal', async () => {
    membersApi.getMembers.mockResolvedValueOnce(members);
    clientApi.uploadFile.mockRejectedValueOnce(new Error('Gagal upload'));

    const wrapper = mount(MemberListView, mountOptions);
    await flushPromises();

    const input = wrapper.find('input[type="file"]');
    const file = new File(['img'], 'profil.jpg', { type: 'image/jpeg' });
    Object.defineProperty(input.element, 'files', { value: [file], configurable: true });
    await input.trigger('change');
    await flushPromises();

    expect(wrapper.text()).toContain('Gagal upload');
    expect(membersApi.updateMember).not.toHaveBeenCalled();
  });

  it('AdminLayout menampilkan sidebar berisi navigasi admin dan tombol logout', () => {
    const wrapper = mount(AdminLayout, {
      global: {
        plugins: [ui],
        stubs: { RouterLink: { template: '<a><slot /></a>' } },
      },
    });
    expect(wrapper.find('.sidebar').exists()).toBe(true);
    expect(wrapper.find('.admin-layout').exists()).toBe(true);
    expect(wrapper.text()).toContain('Daftar Project');
    expect(wrapper.text()).toContain('Anggota');
    expect(wrapper.find('.logout-btn').exists()).toBe(true);
  });

  it('LoginView menampilkan form proporsional dengan tombol tampilkan/sembunyikan password', async () => {
    const wrapper = mount(LoginView, mountOptions);

    const card = wrapper.find('.login-card');
    expect(card.exists()).toBe(true);
    const passwordInput = () => wrapper.find('input[autocomplete="current-password"]');
    const toggle = () => wrapper.find('.password-toggle');

    expect(passwordInput().attributes('type')).toBe('password');
    expect(toggle().attributes('aria-pressed')).toBe('false');
    expect(toggle().attributes('aria-label')).toBe('Tampilkan password');

    await toggle().trigger('click');
    expect(passwordInput().attributes('type')).toBe('text');
    expect(toggle().attributes('aria-pressed')).toBe('true');
    expect(toggle().attributes('aria-label')).toBe('Sembunyikan password');

    await toggle().trigger('click');
    expect(passwordInput().attributes('type')).toBe('password');
    expect(toggle().attributes('aria-pressed')).toBe('false');
  });

  it('LoginView mengirim kredensial dan mengarahkan ke dashboard admin', async () => {
    vi.resetAllMocks();
    authMock.login.mockResolvedValueOnce({});
    const wrapper = mount(LoginView, mountOptions);

    await wrapper.find('input[autocomplete="username"]').setValue('admin');
    await wrapper.find('input[autocomplete="current-password"]').setValue('rahasia');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(authMock.login).toHaveBeenCalledWith('admin', 'rahasia');
    expect(routerMock.push).toHaveBeenCalledWith({ name: 'admin-projects' });
  });
});
