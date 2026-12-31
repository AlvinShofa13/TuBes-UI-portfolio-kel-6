import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick } from 'vue';
import { mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import ui from '@/plugins/ui';
import BaseButton from '@/components/ui/BaseButton.vue';
import BaseBadge from '@/components/ui/BaseBadge.vue';
import BaseModal from '@/components/ui/BaseModal.vue';
import BaseToast from '@/components/ui/BaseToast.vue';
import EmptyState from '@/components/ui/EmptyState.vue';
import ErrorState from '@/components/ui/ErrorState.vue';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton.vue';
import SectionHeader from '@/components/ui/SectionHeader.vue';

const globalOptions = {
  plugins: [ui],
  stubs: { Teleport: true },
};

describe('Plugin UI global', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    document.body.style.overflow = '';
  });

  it('meregistrasikan seluruh komponen UI global', () => {
    const app = createApp({ render: () => null });
    app.use(ui);

    expect(app.component('BaseButton')).toBe(BaseButton);
    expect(app.component('BaseBadge')).toBe(BaseBadge);
    expect(app.component('BaseModal')).toBe(BaseModal);
    expect(app.component('BaseToast')).toBe(BaseToast);
    expect(app.component('EmptyState')).toBe(EmptyState);
    expect(app.component('ErrorState')).toBe(ErrorState);
    expect(app.component('LoadingSkeleton')).toBe(LoadingSkeleton);
    expect(app.component('SectionHeader')).toBe(SectionHeader);
  });

  it('BaseButton mendukung tautan internal, tautan eksternal, block, dan disabled', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { render: () => null } },
        { path: '/admin/projects', component: { render: () => null } },
      ],
    });
    router.push('/');
    await router.isReady();

    const link = mount(BaseButton, {
      global: { plugins: [ui, router], stubs: { Teleport: true } },
      props: { to: '/admin/projects', variant: 'outline', size: 'sm', block: true },
      slots: { default: 'Ke Admin' },
    });
    expect(link.classes()).toContain('ui-btn--outline');
    expect(link.classes()).toContain('ui-btn--sm');
    expect(link.classes()).toContain('ui-btn--block');
    expect(link.text()).toContain('Ke Admin');
    expect(link.attributes('href')).toBe('/admin/projects');

    const anchor = mount(BaseButton, {
      global: globalOptions,
      props: { href: 'https://example.com' },
      slots: { default: 'Buka' },
    });
    expect(anchor.element.tagName).toBe('A');
    expect(anchor.attributes('href')).toBe('https://example.com');

    const disabled = mount(BaseButton, {
      global: globalOptions,
      props: { disabled: true },
    });
    await disabled.trigger('click');
    expect(disabled.emitted('click')).toBeUndefined();
  });

  it('BaseModal merender title, description, slot, serta menutup via backdrop, tombol, dan Escape', async () => {
    const wrapper = mount(BaseModal, {
      global: globalOptions,
      props: {
        open: true,
        title: 'Hapus Data?',
        description: 'Tindakan ini permanen.',
        size: 'lg',
      },
      slots: {
        default: '<p class="modal-content">Konten dialog</p>',
        footer: '<button class="modal-footer-btn">Ya</button>',
      },
    });

    const dialog = wrapper.find('[role="dialog"]');
    expect(dialog.exists()).toBe(true);
    expect(dialog.attributes('aria-modal')).toBe('true');
    expect(dialog.attributes('aria-label')).toBe('Hapus Data?');
    expect(wrapper.find('.ui-modal__title').text()).toBe('Hapus Data?');
    expect(wrapper.find('.ui-modal__description').text()).toBe('Tindakan ini permanen.');
    expect(wrapper.find('.ui-modal__card').classes()).toContain('ui-modal__card--lg');
    expect(wrapper.find('.modal-content').text()).toBe('Konten dialog');
    expect(wrapper.find('.modal-footer-btn').exists()).toBe(true);

    await wrapper.find('.ui-modal__backdrop').trigger('click');
    expect(wrapper.emitted('close')).toHaveLength(1);

    await wrapper.find('.ui-modal__close').trigger('click');
    expect(wrapper.emitted('close')).toHaveLength(2);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await nextTick();
    expect(wrapper.emitted('close')).toHaveLength(3);

    await wrapper.setProps({ open: false });
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await nextTick();
    expect(wrapper.emitted('close')).toHaveLength(3);
  });

  it('BaseModal tidak menutup lewat backdrop saat closeOnBackdrop false dan mengatur body overflow', async () => {
    const wrapper = mount(BaseModal, {
      global: globalOptions,
      props: { open: false, title: 'Info', closeOnBackdrop: false },
    });

    await wrapper.setProps({ open: true });
    expect(document.body.style.overflow).toBe('hidden');

    await wrapper.find('.ui-modal__backdrop').trigger('click');
    expect(wrapper.emitted('close')).toBeUndefined();

    await wrapper.setProps({ open: false });
    expect(document.body.style.overflow).toBe('');
  });

  it('BaseToast menampilkan pesan, memancarkan close manual, dan auto-close sesuai durasi', async () => {
    vi.useFakeTimers();

    const wrapper = mount(BaseToast, {
      global: globalOptions,
      props: { show: false, message: 'Data tersimpan', type: 'success', duration: 1000 },
    });

    expect(wrapper.find('[role="status"]').exists()).toBe(false);

    await wrapper.setProps({ show: true });
    const toast = wrapper.find('[role="status"]');
    expect(toast.exists()).toBe(true);
    expect(toast.classes()).toContain('ui-toast--success');
    expect(toast.text()).toContain('Data tersimpan');

    await wrapper.find('.ui-toast__close').trigger('click');
    expect(wrapper.emitted('close')).toHaveLength(1);

    vi.advanceTimersByTime(1000);
    expect(wrapper.emitted('close')).toHaveLength(2);
  });

  it('LoadingSkeleton mendukung varian table dan profile', () => {
    const table = mount(LoadingSkeleton, { props: { variant: 'table', count: 3, label: 'Memuat tabel' } });
    expect(table.attributes('role')).toBe('status');
    expect(table.text()).toContain('Memuat tabel');
    expect(table.findAll('.ui-skeleton-row')).toHaveLength(3);

    const profile = mount(LoadingSkeleton, { props: { variant: 'profile', label: 'Memuat profil' } });
    expect(profile.find('.ui-skeleton__panel').exists()).toBe(true);
    expect(profile.text()).toContain('Memuat profil');
  });
});
