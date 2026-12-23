import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import BaseButton from '@/components/ui/BaseButton.vue';
import BaseBadge from '@/components/ui/BaseBadge.vue';
import SectionHeader from '@/components/ui/SectionHeader.vue';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton.vue';
import ErrorState from '@/components/ui/ErrorState.vue';
import EmptyState from '@/components/ui/EmptyState.vue';
import ui from '@/plugins/ui';
import ExperienceCard from '../components/sections/ExperienceCard.vue';
import ProjectCard from '../components/projects/ProjectCard.vue';

const sampleProject = {
  id: 1,
  slug: 'enterprise-architecture-togaf-adm',
  title: 'Perancangan Enterprise Architecture Menggunakan TOGAF ADM',
  period: '2025 – Sekarang',
  category: 'Enterprise Architecture',
  summary: 'Merancang arsitektur enterprise untuk digitalisasi proses persetujuan kontrak proyek.',
  deliverables: ['Architecture Vision', 'Gap Analysis Matrix'],
  methodsAndTools: ['TOGAF ADM', 'ArchiMate'],
};

const sampleExperience = {
  id: 'peruri-ina-digital',
  role: 'Intern IT Project Administrator',
  organization: 'Perum Peruri (INA DIGITAL)',
  location: 'Jakarta',
  period: '2026 – Sekarang',
  type: 'Magang',
  summary: 'Mendukung operasional administrasi proyek IT.',
  responsibilities: ['Screening CV dan penjadwalan wawancara', 'Menyusun MOM rapat'],
  tags: ['IT Project Administration', 'MOM'],
};

const mountOptions = {
  global: {
    plugins: [ui],
    stubs: { RouterLink: true },
  },
};

describe('Reusable UI & State Components (Ismiati)', () => {
  it('merender BaseButton dengan slot, loading state, dan emit klik', async () => {
    const wrapper = mount(BaseButton, {
      ...mountOptions,
      props: { variant: 'primary', size: 'md' },
      slots: { default: 'Simpan Data' },
    });

    expect(wrapper.text()).toContain('Simpan Data');
    expect(wrapper.attributes('disabled')).toBeUndefined();

    await wrapper.setProps({ loading: true });
    expect(wrapper.attributes('aria-busy')).toBe('true');
    expect(wrapper.attributes('disabled')).toBeDefined();
  });

  it('merender BaseBadge dengan varian dan status aktif', () => {
    const wrapper = mount(BaseBadge, {
      props: { variant: 'accent', active: true },
      slots: { default: 'UI/UX Design' },
    });

    expect(wrapper.text()).toBe('UI/UX Design');
    expect(wrapper.classes()).toContain('ui-badge--accent');
    expect(wrapper.classes()).toContain('ui-badge--active');
  });

  it('merender SectionHeader dengan eyebrow, title, subtitle, dan slot actions', () => {
    const wrapper = mount(SectionHeader, {
      props: {
        eyebrow: '04 · Portofolio',
        title: 'Proyek Pilihan',
        subtitle: 'Daftar 6 proyek Ismiati',
      },
      slots: { actions: '<span class="extra-action">6 Proyek</span>' },
    });

    expect(wrapper.text()).toContain('04 · Portofolio');
    expect(wrapper.text()).toContain('Proyek Pilihan');
    expect(wrapper.text()).toContain('Daftar 6 proyek Ismiati');
    expect(wrapper.find('.extra-action').text()).toBe('6 Proyek');
  });

  it('merender LoadingSkeleton dengan atribut aksesibilitas', () => {
    const wrapper = mount(LoadingSkeleton, {
      props: { variant: 'cards', count: 2, label: 'Memuat proyek...' },
    });

    expect(wrapper.attributes('role')).toBe('status');
    expect(wrapper.attributes('aria-busy')).toBe('true');
    expect(wrapper.findAll('.ui-skeleton-card')).toHaveLength(2);
  });

  it('merender ErrorState dan memicu event retry saat tombol diklik', async () => {
    const wrapper = mount(ErrorState, {
      ...mountOptions,
      props: { title: 'Koneksi Gagal', message: 'Server tidak merespons.' },
    });

    expect(wrapper.attributes('role')).toBe('alert');
    expect(wrapper.text()).toContain('Koneksi Gagal');

    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('retry')).toHaveLength(1);
  });

  it('merender EmptyState dan memicu event reset saat tombol Reset Filter diklik', async () => {
    const wrapper = mount(EmptyState, {
      ...mountOptions,
      props: { title: 'Proyek kosong', resetLabel: 'Reset Filter' },
    });

    expect(wrapper.text()).toContain('Proyek kosong');
    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('reset')).toHaveLength(1);
  });

  it('merender ExperienceCard dalam mode collapsed dan expanded', async () => {
    const wrapper = mount(ExperienceCard, {
      ...mountOptions,
      props: { experience: sampleExperience, expanded: false },
    });

    expect(wrapper.find('button').attributes('aria-expanded')).toBe('false');
    expect(wrapper.text()).not.toContain('Menyusun MOM rapat');

    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('toggle')?.[0]).toEqual(['peruri-ina-digital']);

    await wrapper.setProps({ expanded: true });
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('true');
    expect(wrapper.text()).toContain('Menyusun MOM rapat');
  });

  it('merender ProjectCard dan memicu event select serta toggle-bookmark', async () => {
    const wrapper = mount(ProjectCard, {
      ...mountOptions,
      props: { project: sampleProject, bookmarked: false },
    });

    expect(wrapper.text()).toContain(sampleProject.title);
    expect(wrapper.text()).toContain('2 deliverable utama');

    const bookmarkBtn = wrapper.find('button[aria-pressed]');
    expect(bookmarkBtn.attributes('aria-pressed')).toBe('false');
    await bookmarkBtn.trigger('click');
    expect(wrapper.emitted('toggle-bookmark')?.[0]).toEqual([sampleProject]);

    const detailBtn = wrapper.findAll('button').find((b) => b.text().includes('Lihat Detail'));
    await detailBtn.trigger('click');
    expect(wrapper.emitted('select')?.[0]).toEqual([sampleProject]);
  });
});
