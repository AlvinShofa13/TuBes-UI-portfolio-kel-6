import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import SkillsSection from '../components/sections/SkillsSection.vue';
import ProjectShowcaseSection from '../components/sections/ProjectShowcaseSection.vue';
import ContactSection from '../components/sections/ContactSection.vue';
import ui from '@/plugins/ui';
import { useBookmarks } from '../composables/useBookmarks';
import * as ismiatiApi from '../api/ismiatiApi';

vi.mock('../api/ismiatiApi', () => ({
  fetchIsmiatiProjects: vi.fn(),
  fetchIsmiatiProjectBySlug: vi.fn(),
  submitIsmiatiContact: vi.fn(),
}));

const mockProjects = [
  {
    id: 1,
    slug: 'enterprise-architecture-togaf-adm',
    title: 'Perancangan Enterprise Architecture Menggunakan TOGAF ADM',
    period: '2025 – Sekarang',
    category: 'Enterprise Architecture',
    summary: 'Arsitektur enterprise digitalisasi persetujuan kontrak.',
    deliverables: ['Architecture Vision'],
    methodsAndTools: ['TOGAF ADM'],
  },
  {
    id: 2,
    slug: 'ui-sistem-absensi',
    title: 'UI Sistem Absensi',
    period: 'Proyek Akademik',
    category: 'UI/UX Design',
    summary: 'User flow, wireframe, dan prototype aplikasi mobile absensi.',
    deliverables: ['Wireframe', 'Prototype'],
    methodsAndTools: ['Figma'],
  },
];

const mockSkillGroups = [
  {
    category: 'Core & Soft Skills',
    items: [
      { name: 'Kerja Tim & Kolaborasi', level: 'Kuat' },
      { name: 'Manajemen Waktu', level: 'Kuat' },
    ],
  },
  {
    category: 'Domain & Technical Skills',
    items: [
      { name: 'IT Project Administration', level: 'Mahir' },
      { name: 'Enterprise Architecture (TOGAF ADM)', level: 'Mahir' },
      { name: 'UI/UX Design & Prototyping', level: 'Mahir' },
    ],
  },
];

const mountOptions = {
  global: {
    plugins: [ui],
    stubs: { RouterLink: true },
  },
};

describe('State Management, Form Validation & Mock API (Ismiati)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useBookmarks().clearBookmarks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('memfilter daftar keahlian berdasarkan tab kategori pada SkillsSection', async () => {
    const wrapper = mount(SkillsSection, {
      ...mountOptions,
      props: { skillGroups: mockSkillGroups },
    });

    expect(wrapper.text()).toContain('5 keahlian ditampilkan');

    const softTab = wrapper.findAll('button[role="tab"]').find((b) => b.text() === 'Core & Soft Skills');
    await softTab.trigger('click');

    expect(wrapper.text()).toContain('2 keahlian ditampilkan');
    expect(wrapper.text()).toContain('Kerja Tim & Kolaborasi');
    expect(wrapper.text()).not.toContain('Enterprise Architecture (TOGAF ADM)');
  });

  it('menampilkan Loading state lalu Success state dari mock API ProjectShowcaseSection', async () => {
    let resolveRequest;
    ismiatiApi.fetchIsmiatiProjects.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        })
    );

    const wrapper = mount(ProjectShowcaseSection, mountOptions);
    expect(wrapper.find('[role="status"][aria-busy="true"]').exists()).toBe(true);

    resolveRequest({
      items: mockProjects,
      total: 2,
      filteredTotal: 2,
      categories: ['Semua', 'Enterprise Architecture', 'UI/UX Design'],
    });
    await flushPromises();

    expect(wrapper.find('[role="status"][aria-busy="true"]').exists()).toBe(false);
    expect(wrapper.text()).toContain('Perancangan Enterprise Architecture Menggunakan TOGAF ADM');
    expect(wrapper.text()).toContain('UI Sistem Absensi');
  });

  it('menangani Error state dan memulihkan data saat tombol Retry diklik', async () => {
    ismiatiApi.fetchIsmiatiProjects
      .mockRejectedValueOnce(new Error('Simulasi server tidak tersedia'))
      .mockResolvedValueOnce({
        items: mockProjects,
        total: 2,
        filteredTotal: 2,
        categories: ['Semua', 'Enterprise Architecture', 'UI/UX Design'],
      });

    const wrapper = mount(ProjectShowcaseSection, mountOptions);
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toContain('Simulasi server tidak tersedia');

    const retryBtn = wrapper.findAll('button').find((b) => b.text().includes('Coba Lagi'));
    await retryBtn.trigger('click');
    await flushPromises();

    expect(ismiatiApi.fetchIsmiatiProjects).toHaveBeenCalledTimes(2);
    expect(wrapper.text()).toContain('UI Sistem Absensi');
  });

  it('menangani Empty state, filter kategori, bookmark favorit, dan Reset Filter', async () => {
    ismiatiApi.fetchIsmiatiProjects
      .mockResolvedValueOnce({
        items: mockProjects,
        total: 2,
        filteredTotal: 2,
        categories: ['Semua', 'Enterprise Architecture', 'UI/UX Design'],
      })
      .mockResolvedValueOnce({
        items: [],
        total: 2,
        filteredTotal: 0,
        categories: ['Semua', 'Enterprise Architecture', 'UI/UX Design'],
      })
      .mockResolvedValueOnce({
        items: mockProjects,
        total: 2,
        filteredTotal: 2,
        categories: ['Semua', 'Enterprise Architecture', 'UI/UX Design'],
      });

    const wrapper = mount(ProjectShowcaseSection, mountOptions);
    await flushPromises();

    // Simpan bookmark pada proyek pertama
    const firstStar = wrapper.find('article button[aria-pressed="false"]');
    await firstStar.trigger('click');
    expect(wrapper.text()).toContain('Tersimpan (1)');

    // Filter ke kategori yang mengembalikan hasil kosong
    const uiBtn = wrapper.findAll('button').find((b) => b.text() === 'UI/UX Design');
    await uiBtn.trigger('click');
    await flushPromises();

    expect(wrapper.text()).toContain('Proyek tidak ditemukan');

    // Klik Reset Filter dari EmptyState
    const resetBtn = wrapper.findAll('button').find((b) => b.text().includes('Reset Filter'));
    await resetBtn.trigger('click');
    await flushPromises();

    expect(wrapper.text()).toContain('Perancangan Enterprise Architecture Menggunakan TOGAF ADM');
  });

  it('menampilkan tautan Email, GitHub, dan LinkedIn pada ContactSection', () => {
    const wrapper = mount(ContactSection, {
      ...mountOptions,
      props: {
        contact: {
          email: 'ismiatiandini6@gmail.com',
          github: 'https://github.com/ismiatiandini',
          linkedin: '',
        },
      },
    });

    expect(wrapper.find('a[href="mailto:ismiatiandini6@gmail.com"]').exists()).toBe(true);
    expect(wrapper.find('a[href="https://github.com/ismiatiandini"]').exists()).toBe(true);
    const linkedin = wrapper.find('a[href^="https://www.linkedin.com/search/results/all/"]');
    expect(linkedin.exists()).toBe(true);
    expect(decodeURIComponent(linkedin.attributes('href'))).toContain('Ismiati Andini');
  });

  it('memvalidasi form kontak secara real-time dan mengirim data valid ke API', async () => {
    ismiatiApi.submitIsmiatiContact.mockResolvedValueOnce({
      id: 'msg_1',
      name: 'Budi',
      email: 'budi@example.com',
      receivedAt: '2026-12-22T09:00:00.000Z',
    });

    const wrapper = mount(ContactSection, mountOptions);

    // Submit saat kosong -> tidak memanggil API, tampilkan pesan error validasi
    await wrapper.find('form').trigger('submit');
    expect(ismiatiApi.submitIsmiatiContact).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain('Nama lengkap wajib diisi.');
    expect(wrapper.text()).toContain('Alamat email wajib diisi.');
    expect(wrapper.text()).toContain('Pesan wajib diisi.');

    // Isi email tidak valid
    await wrapper.find('#contact-email').setValue('email-salah');
    expect(wrapper.text()).toContain('Masukkan format email yang valid');

    // Isi seluruh field dengan data valid
    await wrapper.find('#contact-name').setValue('Budi Santoso');
    await wrapper.find('#contact-email').setValue('budi@example.com');
    await wrapper.find('#contact-subject').setValue('Diskusi UI/UX');
    await wrapper.find('#contact-message').setValue('Halo Ismiati, saya tertarik membahas proyek UI.');

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(ismiatiApi.submitIsmiatiContact).toHaveBeenCalledWith({
      name: 'Budi Santoso',
      email: 'budi@example.com',
      subject: 'Diskusi UI/UX',
      message: 'Halo Ismiati, saya tertarik membahas proyek UI.',
    });
    expect(wrapper.text()).toContain('Pesan terakhir terkirim dengan sukses.');
    expect(wrapper.find('#contact-name').element.value).toBe('');
  });
});
