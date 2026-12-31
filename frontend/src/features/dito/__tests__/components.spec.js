import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import BaseButton from '@/components/ui/BaseButton.vue';
import BaseBadge from '@/components/ui/BaseBadge.vue';
import ErrorState from '@/components/ui/ErrorState.vue';
import EmptyState from '@/components/ui/EmptyState.vue';
import ui from '@/plugins/ui';
import ProjectFilterBar from '../components/projects/ProjectFilterBar.vue';
import ExperienceSection from '../components/sections/ExperienceSection.vue';
import SkillsContactSection from '../components/sections/SkillsContactSection.vue';
import ProjectFormModal from '../components/admin/ProjectFormModal.vue';
import AdminInboxPanel from '../components/admin/AdminInboxPanel.vue';

const globalOptions = {
  plugins: [ui],
  stubs: { Teleport: true },
};

describe('Komponen UI & Interaksi Portofolio Nandito', () => {
  it('BaseButton merender slot dan menahan klik saat loading aktif', async () => {
    const activeBtn = mount(BaseButton, {
      global: globalOptions,
      slots: { default: 'Simpan Data' },
    });
    expect(activeBtn.text()).toContain('Simpan Data');
    await activeBtn.trigger('click');
    expect(activeBtn.emitted('click')).toHaveLength(1);

    const loadingBtn = mount(BaseButton, {
      global: globalOptions,
      props: { loading: true },
      slots: { default: 'Menyimpan...' },
    });
    expect(loadingBtn.attributes('aria-busy')).toBe('true');
    expect(loadingBtn.attributes('disabled')).toBeDefined();
    await loadingBtn.trigger('click');
    expect(loadingBtn.emitted('click')).toBeUndefined();
  });

  it('BaseBadge menampilkan label dan indikator titik saat prop dot bernilai true', () => {
    const wrapper = mount(BaseBadge, {
      global: globalOptions,
      props: { variant: 'web', dot: true },
      slots: { default: 'Web Development' },
    });
    expect(wrapper.text()).toBe('Web Development');
    expect(wrapper.findAll('span').length).toBeGreaterThan(1);
  });

  it('ErrorState dan EmptyState memancarkan event retry serta reset', async () => {
    const errWrapper = mount(ErrorState, {
      global: globalOptions,
      props: { message: 'Gagal terhubung ke API' },
    });
    expect(errWrapper.text()).toContain('Gagal terhubung ke API');
    await errWrapper.find('button').trigger('click');
    expect(errWrapper.emitted('retry')).toHaveLength(1);

    const emptyWrapper = mount(EmptyState, {
      global: globalOptions,
      props: { title: 'Hasil Kosong' },
    });
    expect(emptyWrapper.text()).toContain('Hasil Kosong');
    await emptyWrapper.find('button').trigger('click');
    expect(emptyWrapper.emitted('reset')).toHaveLength(1);
  });

  it('ProjectFilterBar memancarkan perubahan kata kunci, kategori, dan aksi reset', async () => {
    const wrapper = mount(ProjectFilterBar, {
      props: {
        search: 'laravel',
        category: 'Web Development',
        totalCount: 4,
        filteredCount: 2,
      },
    });

    expect(wrapper.text()).toContain('Menampilkan');
    expect(wrapper.text()).toContain('2');
    expect(wrapper.text()).toContain('4');

    const input = wrapper.find('input[type="search"]');
    await input.setValue('android');
    expect(wrapper.emitted('update:search')[0]).toEqual(['android']);

    const gameButton = wrapper
      .findAll('button')
      .find((btn) => btn.text() === 'Game Development');
    await gameButton.trigger('click');
    expect(wrapper.emitted('update:category')[0]).toEqual(['Game Development']);

    const resetButton = wrapper
      .findAll('button')
      .find((btn) => btn.text() === 'Reset');
    await resetButton.trigger('click');
    expect(wrapper.emitted('reset')).toHaveLength(1);
  });

  it('SkillsContactSection memvalidasi input form kontak secara real-time', async () => {
    const wrapper = mount(SkillsContactSection, {
      props: {
        technicalSkills: [{ name: 'Laravel', level: 'Intermediate' }],
        softSkills: [{ name: 'Teamwork', level: 'Strong' }],
        contacts: {
          email: 'nanditomaulanayedikar@gmail.com',
          phone: '+62 831-1905-1731',
          whatsappUrl: 'https://wa.me/6283119051731',
          githubUrl: 'https://github.com/Nandito2545',
          linkedinUrl: 'https://www.linkedin.com/in/nandito-maulana-yedikar-362236385/',
        },
      },
      global: globalOptions,
    });

    expect(wrapper.find('a[href="mailto:nanditomaulanayedikar@gmail.com"]').exists()).toBe(true);
    expect(wrapper.find('a[href="https://github.com/Nandito2545"]').exists()).toBe(true);
    expect(
      wrapper
        .find('a[href="https://www.linkedin.com/in/nandito-maulana-yedikar-362236385/"]')
        .exists()
    ).toBe(true);

    await wrapper.find('form').trigger('submit.prevent');
    expect(wrapper.text()).toContain('Nama wajib diisi minimal 2 karakter.');
    expect(wrapper.text()).toContain('Alamat email wajib diisi.');

    const emailInput = wrapper.find('#contact-email');
    await emailInput.setValue('format-salah');
    await emailInput.trigger('blur');
    expect(wrapper.text()).toContain('Format alamat email belum valid.');

    await wrapper.find('#contact-name').setValue('Budi Santoso');
    await emailInput.setValue('budi@telkom.ac.id');
    await wrapper.find('#contact-subject').setValue('Diskusi Proyek');
    await wrapper.find('#contact-message').setValue('Halo Nandito, mari berdiskusi mengenai proyek web.');

    expect(wrapper.text()).not.toContain('Format alamat email belum valid.');
    expect(wrapper.text()).not.toContain('Isi pesan minimal 10 karakter agar jelas.');
  });

  it('ProjectFormModal memvalidasi kolom wajib dan menormalisasi array payload saat valid', async () => {
    const wrapper = mount(ProjectFormModal, {
      props: {
        open: true,
        initialData: null,
      },
      global: globalOptions,
    });

    await wrapper.find('form').trigger('submit.prevent');
    expect(wrapper.emitted('submit')).toBeUndefined();
    expect(wrapper.text()).toContain('Judul proyek minimal 3 karakter.');

    await wrapper.find('#pf-title').setValue('Sistem Dokumentasi Internal');
    await wrapper.find('#pf-category').setValue('Technical Writing');
    await wrapper.find('#pf-summary').setValue('Dokumentasi spesifikasi kebutuhan dan alur pengujian aplikasi.');
    await wrapper.find('#pf-tech').setValue('Markdown, UML, UAT Docs');
    await wrapper.find('#pf-features').setValue('Spesifikasi modul\nPanduan UAT');

    await wrapper.find('form').trigger('submit.prevent');
    expect(wrapper.emitted('submit')).toHaveLength(1);

    const payload = wrapper.emitted('submit')[0][0];
    expect(payload.title).toBe('Sistem Dokumentasi Internal');
    expect(payload.techStack).toEqual(['Markdown', 'UML', 'UAT Docs']);
    expect(payload.features).toEqual(['Spesifikasi modul', 'Panduan UAT']);
  });

  it('ProjectFormModal mendukung kolaborator dan multi-foto project', async () => {
    const wrapper = mount(ProjectFormModal, {
      props: {
        open: true,
        initialData: {
          id: 9,
          title: 'Portal Kolaborasi',
          category: 'Web Development',
          summary: 'Proyek bersama anggota tim.',
          images: ['/uploads/a.jpg', '/uploads/b.jpg'],
          owners: ['dito', 'ismi'],
        },
      },
      global: globalOptions,
    });

    expect(wrapper.find('.ui-modal__card').classes()).toContain('ui-modal__card--full');

    await wrapper.find('#pf-title').setValue('Portal Kolaborasi');
    await wrapper.find('#pf-category').setValue('Web Development');
    await wrapper.find('#pf-summary').setValue('Proyek bersama anggota tim.');
    expect(wrapper.text()).toContain('2/5');

    const urlInput = wrapper.find('.photo-uploader input[type="url"]');
    await urlInput.setValue('https://drive.google.com/foto-3');
    await wrapper.find('.add-url-btn').trigger('click');
    expect(wrapper.text()).toContain('3/5');

    await wrapper.find('input[type="checkbox"][value="alvin"]').setValue(true);
    await wrapper.find('form').trigger('submit.prevent');

    const payload = wrapper.emitted('submit')[0][0];
    expect(payload.owners).toEqual(['dito', 'ismi', 'alvin']);
    expect(payload.images).toEqual([
      '/uploads/a.jpg',
      '/uploads/b.jpg',
      'https://drive.google.com/foto-3',
    ]);
    expect(payload.imageUrl).toBe('/uploads/a.jpg');
  });

  it('AdminInboxPanel menampilkan pesan masuk, memfilter status, dan memancarkan aksi tandai dibaca', async () => {
    const sampleMessages = [
      {
        id: 1,
        name: 'Rina Putri',
        email: 'rina@telkom.ac.id',
        subject: 'Tawaran Kolaborasi Web',
        message: 'Halo Nandito, tertarik berdiskusi mengenai portal katalog.',
        read: false,
        createdAt: '2026-12-06T12:00:00.000Z',
      },
    ];

    const wrapper = mount(AdminInboxPanel, {
      props: {
        messages: sampleMessages,
        loading: false,
        error: '',
      },
      global: globalOptions,
    });

    expect(wrapper.text()).toContain('Tawaran Kolaborasi Web');
    expect(wrapper.text()).toContain('Baru');

    const markBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text() === 'Tandai Dibaca');
    await markBtn.trigger('click');
    expect(wrapper.emitted('mark-read')[0]).toEqual([sampleMessages[0]]);
  });

  it('AdminInboxPanel memfilter pesan berdasarkan pencarian, status, dan tombol reset', async () => {
    const sampleMessages = [
      {
        id: 1,
        name: 'Rina Putri',
        email: 'rina@telkom.ac.id',
        subject: 'Tawaran Kolaborasi Web',
        message: 'Halo Nandito, tertarik berdiskusi mengenai portal katalog.',
        read: false,
        createdAt: '2026-12-06T12:00:00.000Z',
      },
      {
        id: 2,
        name: 'Budi Santoso',
        email: 'budi@telkom.ac.id',
        subject: 'Pertanyaan Dokumentasi',
        message: 'Apakah tersedia dokumentasi REST API untuk integrasi?',
        read: true,
        createdAt: '2026-12-05T08:30:00.000Z',
      },
      {
        id: 3,
        name: 'Sari Dewi',
        email: 'sari@example.com',
        subject: 'Undangan Game Jam',
        message: 'Kami mengundang tim untuk mengikuti game jam akhir pekan.',
        read: false,
        createdAt: '2026-12-04T10:15:00.000Z',
      },
    ];

    const wrapper = mount(AdminInboxPanel, {
      props: { messages: sampleMessages, loading: false, error: '' },
      global: globalOptions,
    });

    const input = wrapper.find('input[type="search"]');
    expect(wrapper.text()).toContain('Menampilkan 3 dari 3 pesan');

    // Pencarian berdasarkan nama
    await input.setValue('RINA');
    expect(wrapper.text()).toContain('Tawaran Kolaborasi Web');
    expect(wrapper.text()).not.toContain('Pertanyaan Dokumentasi');
    expect(wrapper.text()).toContain('Menampilkan 1 dari 3 pesan');

    // Pencarian berdasarkan email
    await input.setValue('budi@telkom');
    expect(wrapper.text()).toContain('Pertanyaan Dokumentasi');
    expect(wrapper.text()).not.toContain('Tawaran Kolaborasi Web');

    // Pencarian berdasarkan subjek
    await input.setValue('game jam');
    expect(wrapper.text()).toContain('Undangan Game Jam');
    expect(wrapper.text()).not.toContain('Tawaran Kolaborasi Web');

    // Pencarian berdasarkan isi pesan
    await input.setValue('portal katalog');
    expect(wrapper.text()).toContain('Tawaran Kolaborasi Web');
    expect(wrapper.text()).not.toContain('Undangan Game Jam');

    // Filter status Belum Dibaca
    await input.setValue('');
    const unreadBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text() === 'Belum Dibaca');
    await unreadBtn.trigger('click');
    expect(wrapper.findAll('article')).toHaveLength(2);
    expect(wrapper.text()).toContain('Tawaran Kolaborasi Web');
    expect(wrapper.text()).toContain('Undangan Game Jam');
    expect(wrapper.text()).not.toContain('Pertanyaan Dokumentasi');

    // Filter status Sudah Dibaca
    const readBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text() === 'Sudah Dibaca');
    await readBtn.trigger('click');
    expect(wrapper.findAll('article')).toHaveLength(1);
    expect(wrapper.text()).toContain('Pertanyaan Dokumentasi');

    // Pencarian yang tidak cocok memunculkan EmptyState + tombol reset
    await input.setValue('tidak-ada-yang-cocok');
    expect(wrapper.text()).toContain('Pesan tidak ditemukan');

    const resetBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Reset Filter Pesan'));
    await resetBtn.trigger('click');
    expect(wrapper.findAll('article')).toHaveLength(3);
    expect(wrapper.find('input[type="search"]').element.value).toBe('');
    expect(wrapper.text()).toContain('Menampilkan 3 dari 3 pesan');
  });

  it('ExperienceSection membuka modal detail pengalaman dari tombol Lihat Detail', async () => {
    const wrapper = mount(ExperienceSection, {
      global: globalOptions,
      props: {
        experiences: [
          {
            id: 1,
            role: 'Technical Writer',
            organization: 'PT. Neuronworks Indonesia',
            location: 'Bandung',
            period: 'September 2026 – Sekarang',
            type: 'Full Time',
            description: 'Menyusun dokumentasi teknis perangkat lunak.',
            responsibilities: ['Menulis spesifikasi kebutuhan sistem'],
            tags: ['Technical Writing'],
            evidenceImages: [{ src: '/uploads/dokumentasi.jpg', caption: 'Dokumentasi rapat' }],
            current: true,
          },
        ],
        certifications: [],
      },
    });

    expect(wrapper.text()).toContain('Technical Writer');
    const detailBtn = wrapper.findAll('button').find((btn) => btn.text().includes('Lihat Detail'));
    await detailBtn.trigger('click');

    const modal = wrapper.find('[data-testid="experience-detail"]');
    expect(modal.exists()).toBe(true);
    const cardText = wrapper.find('.ui-modal__card').text();
    expect(cardText).toContain('PT. Neuronworks Indonesia');
    expect(cardText).toContain('Bandung');
    expect(cardText).toContain('Menulis spesifikasi kebutuhan sistem');
    expect(cardText).toContain('Dokumentasi rapat');
    expect(modal.html()).toContain('/uploads/dokumentasi.jpg');

    await wrapper.find('.ui-modal__close').trigger('click');
    expect(wrapper.find('[data-testid="experience-detail"]').exists()).toBe(false);
  });
});
