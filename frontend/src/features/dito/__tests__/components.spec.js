import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import BaseButton from '../components/ui/BaseButton.vue';
import BaseBadge from '../components/ui/BaseBadge.vue';
import ErrorState from '../components/states/ErrorState.vue';
import EmptyState from '../components/states/EmptyState.vue';
import ProjectFilterBar from '../components/projects/ProjectFilterBar.vue';
import SkillsContactSection from '../components/sections/SkillsContactSection.vue';
import ProjectFormModal from '../components/admin/ProjectFormModal.vue';
import AdminInboxPanel from '../components/admin/AdminInboxPanel.vue';

describe('Komponen UI & Interaksi Portofolio Nandito', () => {
  it('BaseButton merender slot dan menahan klik saat loading aktif', async () => {
    const activeBtn = mount(BaseButton, {
      slots: { default: 'Simpan Data' },
    });
    expect(activeBtn.text()).toContain('Simpan Data');
    await activeBtn.trigger('click');
    expect(activeBtn.emitted('click')).toHaveLength(1);

    const loadingBtn = mount(BaseButton, {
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
      props: { variant: 'web', dot: true },
      slots: { default: 'Web Development' },
    });
    expect(wrapper.text()).toBe('Web Development');
    expect(wrapper.findAll('span').length).toBeGreaterThan(1);
  });

  it('ErrorState dan EmptyState memancarkan event retry serta reset', async () => {
    const errWrapper = mount(ErrorState, {
      props: { message: 'Gagal terhubung ke API' },
    });
    expect(errWrapper.text()).toContain('Gagal terhubung ke API');
    await errWrapper.find('button').trigger('click');
    expect(errWrapper.emitted('retry')).toHaveLength(1);

    const emptyWrapper = mount(EmptyState, {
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
        },
      },
      global: {
        stubs: { Teleport: true },
      },
    });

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
      global: {
        stubs: { Teleport: true },
      },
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
      global: {
        stubs: { Teleport: true },
      },
    });

    expect(wrapper.text()).toContain('Tawaran Kolaborasi Web');
    expect(wrapper.text()).toContain('Baru');

    const markBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text() === 'Tandai Dibaca');
    await markBtn.trigger('click');
    expect(wrapper.emitted('mark-read')[0]).toEqual([sampleMessages[0]]);
  });
});
