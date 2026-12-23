import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import ui from '@/plugins/ui';
import PortedHomeView from '../PortedHomeView.vue';
import PortedMemberProfileView from '../PortedMemberProfileView.vue';
import MemberCardPorted from '@/components/MemberCardPorted.vue';
import * as membersApi from '@/api/members';
import * as projectsApi from '@/api/projects';

const routerMock = vi.hoisted(() => ({ push: vi.fn() }));
const routeMock = vi.hoisted(() => ({ params: { slug: 'alif' } }));

vi.mock('vue-router', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useRouter: () => routerMock,
    useRoute: () => routeMock,
  };
});

vi.mock('@/api/members', () => ({
  getMembers: vi.fn(),
  getMemberBySlug: vi.fn(),
}));

vi.mock('@/api/projects', () => ({
  getProjects: vi.fn(),
}));

const mountOptions = {
  global: {
    plugins: [ui],
    stubs: { RouterLink: true, Teleport: true },
  },
};

const teamMembers = [
  {
    id: 'alif',
    slug: 'alif',
    name: 'Alif Mursalim',
    nim: '102042300057',
    initials: 'AM',
    photo: '/assets/members/alif.jpg',
  },
  {
    id: 'azriel',
    slug: 'azriel',
    name: 'Azriel Sabiq',
    nim: '102042300059',
    initials: 'AS',
    photo: '/assets/members/azriel.jpg',
  },
];

const memberDetail = {
  id: 'alif',
  slug: 'alif',
  name: 'Alif Mursalim',
  fullName: 'Alif Mursalim',
  nim: '102042300057',
  initials: 'AM',
  description: 'Fokus pengembangan AI.',
  contacts: {
    email: 'alif.mursalim@gmail.com',
    githubUrl: 'https://github.com/Lipp12',
    linkedinUrl: 'https://www.linkedin.com/in/alif-mursalim/',
  },
  socialLinks: [
    { label: 'Email', url: 'mailto:alif.mursalim@gmail.com' },
    { label: 'GitHub', url: 'https://github.com/Lipp12' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/alif-mursalim/' },
  ],
  skills: [{ id: 1, name: 'Python' }],
  experiences: [
    {
      id: 1,
      role: 'AI Intern',
      organization: 'Lab Riset',
      period: '2025',
      description: 'Membangun model.',
    },
  ],
  projects: [
    {
      id: 1,
      slug: 'citra',
      title: 'Klasifikasi Citra',
      summary: 'Model citra medis.',
      owners: ['alif', 'ismi'],
      images: ['/uploads/citra-1.jpg', 'https://drive.google.com/citra-2'],
    },
  ],
};

describe('PortedHomeView', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    projectsApi.getProjects.mockResolvedValue([]);
  });

  it('memuat daftar anggota dari API, menampilkan kartu, dan navigasi saat klik', async () => {
    let resolveMembers;
    membersApi.getMembers.mockReturnValue(
      new Promise((resolve) => {
        resolveMembers = resolve;
      })
    );

    const wrapper = mount(PortedHomeView, mountOptions);
    expect(wrapper.find('[role="status"]').exists()).toBe(true);

    resolveMembers(teamMembers);
    await flushPromises();

    expect(membersApi.getMembers).toHaveBeenCalledTimes(1);
    const cards = wrapper.findAllComponents(MemberCardPorted);
    expect(cards).toHaveLength(2);
    expect(wrapper.text()).toContain('Alif Mursalim');
    expect(wrapper.text()).toContain('Azriel Sabiq');

    await cards[0].find('button').trigger('click');
    expect(routerMock.push).toHaveBeenCalledWith('/anggota/alif');
  });

  it('menampilkan ErrorState dan memuat ulang daftar saat retry', async () => {
    membersApi.getMembers
      .mockRejectedValueOnce(new Error('API anggota gagal'))
      .mockResolvedValueOnce(teamMembers);

    const wrapper = mount(PortedHomeView, mountOptions);
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toContain('API anggota gagal');

    const retryBtn = wrapper.findAll('button').find((b) => b.text().includes('Coba Lagi'));
    await retryBtn.trigger('click');
    await flushPromises();

    expect(membersApi.getMembers).toHaveBeenCalledTimes(2);
    expect(wrapper.findAllComponents(MemberCardPorted)).toHaveLength(2);
  });

  it('menampilkan EmptyState saat daftar anggota kosong', async () => {
    membersApi.getMembers.mockResolvedValueOnce([]);

    const wrapper = mount(PortedHomeView, mountOptions);
    await flushPromises();

    expect(wrapper.text()).toContain('Belum ada anggota');
    expect(wrapper.findAllComponents(MemberCardPorted)).toHaveLength(0);
  });

  it('menampilkan daftar project kolaborasi di bawah daftar anggota', async () => {
    membersApi.getMembers.mockResolvedValueOnce(teamMembers);
    projectsApi.getProjects.mockResolvedValueOnce([
      {
        id: 1,
        title: 'Project Solo',
        category: 'Web Development',
        summary: 'Dikerjakan satu orang.',
        owners: ['alif'],
        images: ['/uploads/solo.jpg'],
      },
      {
        id: 2,
        title: 'Portal Kolaborasi Tim',
        category: 'Web Development',
        period: '2026',
        role: 'Fullstack Developer',
        summary: 'Dikerjakan bersama anggota tim.',
        background: 'Butuh portal terpadu antar anggota.',
        objective: 'Mempermudah koordinasi project tim.',
        features: ['Autentikasi', 'Dashboard Kolaborasi'],
        techStack: ['Vue', 'Express'],
        contribution: 'Membangun backend dan integrasi API.',
        repoUrl: 'https://github.com/example/portal',
        demoUrl: 'https://portal.example.com',
        owners: ['dito', 'ismi', 'alvin'],
        images: ['/uploads/kolab-1.jpg', '/uploads/kolab-2.jpg'],
      },
      {
        id: 3,
        title: 'Aplikasi Bersama',
        category: 'Game Development',
        summary: 'Kolaborasi dua anggota.',
        owners: ['alif', 'azriel'],
        imageUrl: '/uploads/bersama.jpg',
      },
    ]);

    const wrapper = mount(PortedHomeView, mountOptions);
    await flushPromises();

    expect(projectsApi.getProjects).toHaveBeenCalledTimes(1);
    expect(wrapper.find('#kolaborasi').exists()).toBe(true);
    expect(wrapper.text()).toContain('Project Kolaborasi');
    expect(wrapper.text()).toContain('Portal Kolaborasi Tim');
    expect(wrapper.text()).toContain('Aplikasi Bersama');
    expect(wrapper.text()).not.toContain('Project Solo');
    expect(wrapper.text()).toContain('2 project');

    const cards = wrapper.findAll('.collab-card');
    expect(cards).toHaveLength(2);
    expect(cards[0].text()).toContain('DITO');
    expect(cards[0].text()).toContain('ISMI');
    expect(cards[0].text()).toContain('ALVIN');
    expect(cards[0].text()).toContain('2 foto');
    expect(cards[1].find('img').attributes('src')).toMatch(/\/uploads\/bersama\.jpg$/);
  });

  it('membuka detail project kolaborasi dari kartu landing page lalu menutupnya', async () => {
    membersApi.getMembers.mockResolvedValueOnce(teamMembers);
    projectsApi.getProjects.mockResolvedValueOnce([
      {
        id: 2,
        title: 'Portal Kolaborasi Tim',
        category: 'Web Development',
        period: '2026',
        role: 'Fullstack Developer',
        summary: 'Dikerjakan bersama anggota tim.',
        background: 'Butuh portal terpadu antar anggota.',
        objective: 'Mempermudah koordinasi project tim.',
        features: ['Autentikasi', 'Dashboard Kolaborasi'],
        techStack: ['Vue', 'Express'],
        contribution: 'Membangun backend dan integrasi API.',
        repoUrl: 'https://github.com/example/portal',
        demoUrl: 'https://portal.example.com',
        owners: ['dito', 'ismi'],
        images: ['/uploads/kolab-1.jpg', '/uploads/kolab-2.jpg'],
      },
    ]);

    const wrapper = mount(PortedHomeView, mountOptions);
    await flushPromises();

    await wrapper.find('.collab-detail-btn').trigger('click');

    const modal = wrapper.find('[data-testid="project-detail"]');
    expect(modal.exists()).toBe(true);
    const modalText = wrapper.find('.ui-modal__card').text();
    expect(modalText).toContain('Portal Kolaborasi Tim');
    const text = modal.text();
    expect(text).toContain('Web Development');
    expect(text).toContain('2026');
    expect(text).toContain('Fullstack Developer');
    expect(text).toContain('Dikerjakan bersama anggota tim.');
    expect(text).toContain('Butuh portal terpadu antar anggota.');
    expect(text).toContain('Mempermudah koordinasi project tim.');
    expect(text).toContain('Autentikasi');
    expect(text).toContain('Dashboard Kolaborasi');
    expect(text).toContain('Membangun backend dan integrasi API.');
    expect(text).toContain('Vue');
    expect(text).toContain('Express');
    expect(text).toContain('DITO');
    expect(text).toContain('ISMI');
    expect(modal.findAll('.project-detail__photo')).toHaveLength(2);
    expect(modal.find('a[href="https://github.com/example/portal"]').exists()).toBe(true);
    expect(modal.find('a[href="https://portal.example.com"]').exists()).toBe(true);

    await wrapper.find('.ui-modal__close').trigger('click');
    expect(wrapper.find('[data-testid="project-detail"]').exists()).toBe(false);
  });
});

describe('PortedMemberProfileView', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('menampilkan profil, skill, pengalaman, proyek, dan sosial dari backend', async () => {
    membersApi.getMemberBySlug.mockResolvedValueOnce(memberDetail);

    const wrapper = mount(PortedMemberProfileView, mountOptions);
    await flushPromises();

    expect(membersApi.getMemberBySlug).toHaveBeenCalledWith('alif');
    const text = wrapper.text();
    expect(text).toContain('Alif Mursalim');
    expect(text).toContain('NIM 102042300057');
    expect(text).toContain('Fokus pengembangan AI.');
    expect(text).toContain('Python');
    expect(text).toContain('AI Intern');
    expect(text).toContain('Lab Riset');
    expect(text).toContain('Klasifikasi Citra');
    expect(wrapper.find('a[href="https://github.com/Lipp12"]').exists()).toBe(true);
    expect(wrapper.find('a[href="mailto:alif.mursalim@gmail.com"]').exists()).toBe(true);
    expect(wrapper.find('a[href="https://www.linkedin.com/in/alif-mursalim/"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('ISMI');
    expect(wrapper.findAll('.project-photo')).toHaveLength(2);
  });

  it('menampilkan link GitHub dari contacts saat socialLinks kosong', async () => {
    membersApi.getMemberBySlug.mockResolvedValueOnce({
      ...memberDetail,
      socialLinks: [],
      contacts: { githubUrl: 'https://github.com/Lipp12' },
    });

    const wrapper = mount(PortedMemberProfileView, mountOptions);
    await flushPromises();

    expect(wrapper.find('a[href="https://github.com/Lipp12"]').exists()).toBe(true);
  });

  it('menampilkan pesan kosong untuk tiap bagian bila data belum ada', async () => {
    membersApi.getMemberBySlug.mockResolvedValueOnce({
      ...memberDetail,
      skills: [],
      experiences: [],
      projects: [],
    });

    const wrapper = mount(PortedMemberProfileView, mountOptions);
    await flushPromises();

    const text = wrapper.text();
    expect(text).toContain('Belum ada data keahlian.');
    expect(text).toContain('Belum ada data pengalaman.');
    expect(text).toContain('Belum ada data proyek.');
  });

  it('menampilkan error state dan memulihkan profil saat retry berhasil', async () => {
    membersApi.getMemberBySlug
      .mockRejectedValueOnce(new Error('Profil tidak ditemukan'))
      .mockResolvedValueOnce(memberDetail);

    const wrapper = mount(PortedMemberProfileView, mountOptions);
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toContain('Profil tidak ditemukan');

    const retryBtn = wrapper.findAll('button').find((b) => b.text().includes('Coba Lagi'));
    await retryBtn.trigger('click');
    await flushPromises();

    expect(wrapper.text()).toContain('Alif Mursalim');
  });
});

describe('MemberCardPorted', () => {
  it('merender data anggota dan memicu event hover/leave/click', async () => {
    const onHover = vi.fn();
    const onLeave = vi.fn();
    const onClick = vi.fn();

    const wrapper = mount(MemberCardPorted, {
      props: {
        member: teamMembers[0],
        active: true,
        dimmed: false,
        onHover,
        onLeave,
        onClick,
      },
    });

    expect(wrapper.text()).toContain('Alif Mursalim');
    expect(wrapper.text()).toContain('102042300057');
    expect(wrapper.find('img').exists()).toBe(true);

    await wrapper.trigger('mouseenter');
    await wrapper.trigger('mouseleave');
    await wrapper.trigger('click');
    expect(onHover).toHaveBeenCalledTimes(1);
    expect(onLeave).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);

    await wrapper.find('img').trigger('error');
    expect(wrapper.find('img').element.style.display).toBe('none');
  });
});
