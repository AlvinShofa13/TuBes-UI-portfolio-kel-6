import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import ui from '@/plugins/ui';
import AlifPageView from '../AlifPageView.vue';
import AlvinPageView from '../AlvinPageView.vue';
import AzrielPageView from '../AzrielPageView.vue';
import * as membersApi from '@/api/members';
import { request, resolveAssetUrl } from '@/api/client';

vi.mock('@/api/members', () => ({
  getMemberBySlug: vi.fn(),
}));

vi.mock('@/api/client', () => ({
  request: vi.fn(),
  resolveAssetUrl: vi.fn((url) => url),
}));

const mountOptions = {
  global: {
    plugins: [ui],
    stubs: { RouterLink: true, Teleport: true },
  },
};

const alifMember = {
  id: 'alif',
  owner: 'alif',
  name: 'Alif Mursalim',
  fullName: 'Alif Mursalim',
  slug: 'alif',
  initials: 'AM',
  nim: '102042300057',
  headline: 'AI Developer',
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
      id: 11,
      role: 'AI Intern',
      organization: 'Lab Riset',
      period: '2025',
      description: 'Membangun model prediksi.',
    },
  ],
  projects: [
    {
      id: 21,
      title: 'Klasifikasi Citra',
      category: 'Artificial Intelligence',
      period: '2025',
      summary: 'Model klasifikasi citra medis.',
      techStack: ['TensorFlow'],
      repoUrl: 'https://github.com/example/citra',
    },
  ],
};

const azrielMember = {
  id: 'azriel',
  owner: 'azriel',
  name: 'Azriel Sabiq',
  fullName: 'Azriel Sabiq',
  slug: 'azriel',
  photo: '/azriel/photo.png',
  initials: 'AS',
  nim: '102042300059',
  headline: 'Data Analyst & System Developer',
  location: 'Jakarta, Indonesia',
  availability: 'Open to opportunities',
  university: 'Telkom University Jakarta',
  major: 'Information Systems',
  gpa: '3.61/4.00',
  description:
    'Information Systems student at Telkom University Jakarta with hands-on experience as a Data Analyst Intern.',
  aboutParagraphs: [
    'I am an Information Systems student at Telkom University Jakarta (GPA 3.61/4.00), based in Jakarta, Indonesia.',
    'I enjoy turning complex operational needs into clear, reliable tools.',
  ],
  contacts: {
    email: 'sbqazriel@gmail.com',
    githubUrl: 'https://github.com/enduser666',
    linkedinUrl: 'https://www.linkedin.com/in/azriel-sabiq-75481b385',
  },
  socialLinks: [
    { label: 'Email', url: 'mailto:sbqazriel@gmail.com' },
    { label: 'GitHub', url: 'https://github.com/enduser666' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/azriel-sabiq-75481b385' },
  ],
  skills: [
    { id: 1, name: 'Node.js', category: 'Technical', level: 'Intermediate' },
    { id: 2, name: 'Python', category: 'Language', level: 'Intermediate' },
    { id: 3, name: 'MySQL', category: 'Database', level: 'Intermediate' },
    { id: 4, name: 'Figma', category: 'Design', level: 'Intermediate' },
    { id: 5, name: 'Visual Paradigm', category: 'Modeling', level: 'Intermediate' },
    { id: 6, name: 'Canva', category: 'Design', level: 'Intermediate' },
    { id: 7, name: 'Analytical Thinking', category: 'Soft', level: 'Strong' },
    { id: 8, name: 'Problem Solving', category: 'Soft', level: 'Strong' },
  ],
  experiences: [
    {
      id: 31,
      role: 'Data Analyst Intern',
      organization: 'Inspektorat Jenderal Kemenkeu RI',
      location: 'Jakarta Pusat, Indonesia',
      period: 'Jun - Sep 2026',
      type: 'Internship',
      description: 'Contributed to SIDATA to modernize structured data processing.',
      responsibilities: [
        'Migrated Excel data into MySQL with Python',
        'Built dashboards and RBAC features',
      ],
      tags: ['Python', 'MySQL'],
      current: false,
    },
    {
      id: 32,
      role: 'Deputy Head of Creative Media',
      organization: 'HIMSI Telkom University Jakarta',
      period: 'Present',
      type: 'Organization',
      description: 'Lead digital media production and visual identity.',
      responsibilities: ['Coordinate digital media production'],
      tags: ['Canva'],
      current: true,
    },
    {
      id: 33,
      role: 'Laboratory Assistant',
      organization: 'Telkom University Jakarta',
      period: 'Academic Term',
      type: 'Teaching',
      description: 'Supported practicum sessions for Information Systems courses.',
      responsibilities: ['Guided system modeling and UML exercises'],
      tags: ['UML'],
      current: false,
    },
  ],
  projects: [
    {
      id: 13,
      owner: 'azriel',
      slug: 'sistem-informasi-manajemen-monitoring-tindak-lanjut-rekomendasi-bpk-sidata',
      title: 'Sistem Informasi Manajemen Monitoring Tindak Lanjut Rekomendasi BPK (SIDATA)',
      category: 'Web Development',
      period: 'Juni 2026 - Agustus 2026',
      role: 'Full-Stack Developer',
      summary:
        'SIDATA merupakan sistem informasi berbasis web untuk monitoring tindak lanjut rekomendasi BPK.',
      background: 'Pengelolaan data sebelumnya masih menggunakan file Excel yang tersebar.',
      objective: 'Mengembangkan sistem informasi terintegrasi dengan RBAC.',
      features: [
        'Import dan pengelolaan data rekomendasi BPK',
        'Dynamic Dataset',
        'Role-Based Access Control (RBAC)',
      ],
      techStack: ['Next.js', 'MySQL', 'Python'],
      contribution: 'Berkontribusi dalam analisis kebutuhan dan pengembangan SIDATA.',
      visualLabel: 'Data Integration & Monitoring System',
      imageUrl: '/uploads/sidata.png',
      images: ['/uploads/sidata.png'],
      repoUrl: '',
      demoUrl: '',
    },
    {
      id: 15,
      slug: 'gymbro',
      title: 'GymBro',
      category: 'Mobile',
      period: '2025',
      role: 'Flutter Developer',
      summary:
        'A Flutter-based mobile application combining administration, supplement marketplace, and recommendations.',
      features: ['Full CRUD workflows', 'Product discovery'],
      techStack: ['Dart', 'Flutter', 'Jira'],
      visualLabel: 'Flutter Mobile App & Supplement Marketplace',
      imageUrl: '',
      images: [],
      repoUrl: '',
      demoUrl: '',
    },
    {
      id: 16,
      slug: 'bakti-monitoring',
      title: 'BAKTI Monitoring',
      category: 'Design',
      period: '2024',
      role: 'System Analyst & UI/UX Designer',
      summary: 'System analysis and UI/UX design for a community service monitoring application.',
      features: ['Mapped end-to-end user flows', 'Created interactive UI prototypes'],
      techStack: ['Figma', 'Visual Paradigm', 'UML'],
      visualLabel: 'System Analysis & UI/UX Design',
      imageUrl: '',
      images: [],
      repoUrl: '',
      demoUrl: '',
    },
    {
      id: 17,
      slug: 'pinjampro',
      title: 'PinjamPro',
      category: 'Web',
      period: '2024',
      role: 'Web Application Developer',
      summary: 'Equipment borrowing web system built with Laravel, PHP, and MySQL.',
      features: ['Borrowing request flow', 'Admin approval'],
      techStack: ['Laravel', 'PHP', 'MySQL'],
      visualLabel: 'Web-Based Equipment Borrowing System',
      imageUrl: '',
      images: [],
      repoUrl: '',
      demoUrl: '',
    },
  ],
};

const alvinProfile = {
  id: 'ahmad-alvin',
  owner: 'alvin',
  name: 'Ahmad Alvin Shofa',
  fullName: 'Ahmad Alvin Shofa',
  slug: 'ahmad-alvin',
  initials: 'AAS',
  nim: '102042330058',
  headline: 'Fullstack & Mobile Developer',
  description: 'Mengembangkan aplikasi web dan mobile.',
  contacts: {
    email: 'alvinahmad863@gmail.com',
    githubUrl: 'https://github.com/AlvinShofa13',
    linkedinUrl: 'https://www.linkedin.com/in/ahmadalvinshofa/',
  },
  socialLinks: [
    { label: 'Email', url: 'mailto:alvinahmad863@gmail.com' },
    { label: 'GitHub', url: 'https://github.com/AlvinShofa13' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/ahmadalvinshofa/' },
  ],
  skills: [
    { id: 1, name: 'Laravel', category: 'Technical', level: 'Intermediate' },
    { id: 2, name: 'Node.js', category: 'Technical', level: 'Intermediate' },
    { id: 3, name: 'Teamwork', category: 'Soft', level: 'Strong' },
  ],
  experiences: [
    {
      id: 5,
      role: 'Backend Intern',
      organization: 'PT Contoh Teknologi',
      location: 'Bandung',
      period: '2025',
      type: 'Magang',
      description: 'Membangun REST API layanan internal.',
      responsibilities: ['Membuat endpoint CRUD', 'Menulis dokumentasi API'],
      tags: ['Laravel', 'MySQL'],
      current: false,
    },
  ],
};

const alvinProjects = [
  {
    id: 1,
    slug: 'absensi',
    title: 'Sistem Absensi',
    category: 'Web Development',
    role: 'Backend Developer',
    period: '2025',
    summary: 'Aplikasi absensi berbasis web.',
    techStack: ['Laravel', 'MySQL'],
    features: ['Login', 'Rekap Kehadiran'],
  },
  {
    id: 2,
    slug: 'chatbot',
    title: 'Chatbot Layanan',
    category: 'Artificial Intelligence',
    role: 'AI Engineer',
    period: '2024',
    summary: 'Asisten virtual layanan mahasiswa.',
    techStack: ['Python', 'FastAPI'],
    features: ['Riwayat Percakapan'],
  },
];

describe('Halaman portofolio anggota (Alif, Alvin, Azriel)', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    resolveAssetUrl.mockImplementation((url) => url);
  });

  describe('AlifPageView', () => {
    it('menampilkan loading lalu data profil, pengalaman, skill, dan proyek dari backend', async () => {
      let resolveMember;
      membersApi.getMemberBySlug.mockReturnValue(
        new Promise((resolve) => {
          resolveMember = resolve;
        })
      );

      const wrapper = mount(AlifPageView, mountOptions);
      expect(wrapper.find('[role="status"]').exists()).toBe(true);
      expect(wrapper.attributes('data-theme')).toBe('alif');

      resolveMember(alifMember);
      await flushPromises();

      const text = wrapper.text();
      expect(text).toContain('Alif Mursalim');
      expect(text).toContain('NIM 102042300057');
      expect(text).toContain('Python');
      expect(text).toContain('AI Intern');
      expect(text).toContain('Lab Riset');
      expect(text).toContain('Klasifikasi Citra');
      expect(text).toContain('TensorFlow');
      expect(wrapper.find('a[href="https://github.com/example/citra"]').exists()).toBe(true);
      expect(wrapper.find('.social-link[href="mailto:alif.mursalim@gmail.com"]').exists()).toBe(true);
      expect(wrapper.find('.social-link[href="https://www.linkedin.com/in/alif-mursalim/"]').exists()).toBe(true);
      expect(text).not.toContain('Belum ada proyek');
    });

    it('membuka detail pengalaman Alif dari kartu pengalaman', async () => {
      membersApi.getMemberBySlug.mockResolvedValue(alifMember);

      const wrapper = mount(AlifPageView, mountOptions);
      await flushPromises();

      await wrapper.find('.intern-card').trigger('click');
      const modal = wrapper.find('[data-testid="experience-detail"]');
      expect(modal.exists()).toBe(true);
      const cardText = wrapper.find('.ui-modal__card').text();
      expect(cardText).toContain('AI Intern');
      expect(cardText).toContain('Lab Riset');
      expect(cardText).toContain('Membangun model prediksi.');

      await wrapper.find('.ui-modal__close').trigger('click');
      expect(wrapper.find('[data-testid="experience-detail"]').exists()).toBe(false);
    });

    it('menampilkan empty state saat pengalaman, proyek, dan skill kosong', async () => {
      membersApi.getMemberBySlug.mockResolvedValue({
        ...alifMember,
        experiences: [],
        projects: [],
        skills: [],
      });

      const wrapper = mount(AlifPageView, mountOptions);
      await flushPromises();

      expect(wrapper.text()).toContain('Belum ada pengalaman magang');
      expect(wrapper.text()).toContain('Belum ada proyek');
      expect(wrapper.text()).toContain('Belum ada data keahlian di database.');
    });

    it('menampilkan error state dan memuat ulang saat retry diklik', async () => {
      membersApi.getMemberBySlug
        .mockRejectedValueOnce(new Error('Backend down'))
        .mockResolvedValueOnce(alifMember);

      const wrapper = mount(AlifPageView, mountOptions);
      await flushPromises();

      expect(wrapper.find('[role="alert"]').text()).toContain('Backend down');

      const retryBtn = wrapper.findAll('button').find((b) => b.text().includes('Coba Lagi'));
      await retryBtn.trigger('click');
      await flushPromises();

      expect(membersApi.getMemberBySlug).toHaveBeenCalledTimes(2);
      expect(wrapper.text()).toContain('Alif Mursalim');
    });
  });

  describe('AzrielPageView', () => {
    it('menampilkan profil, statement, skill, pengalaman, dan kontak dari backend tanpa nomor HP', async () => {
      membersApi.getMemberBySlug.mockResolvedValue(azrielMember);

      const wrapper = mount(AzrielPageView, mountOptions);
      await flushPromises();

      expect(membersApi.getMemberBySlug).toHaveBeenCalledWith('azriel');
      expect(wrapper.attributes('data-theme')).toBe('azriel');
      const text = wrapper.text();
      expect(text).toContain('Azriel Sabiq');
      expect(text).toContain('Data Analyst & System Developer');
      expect(text).toContain('Open to opportunities');
      expect(text).toContain('View Projects');
      expect(text).toContain('Download CV');
      expect(text).toContain(
        'I turn business requirements into structured digital solutions through data analysis, system design, and collaborative development.'
      );
      expect(text).toContain('Data');
      expect(text).toContain('System Analysis');
      expect(text).toContain('Development');
      expect(text).toContain('Python');
      expect(text).toContain('Visual Paradigm');
      expect(text).toContain('Canva');
      expect(text).toContain('Node.js');
      expect(text).toContain('Analytical Thinking');
      expect(text).toContain('Problem Solving');
      expect(text).toContain('Analyze');
      expect(text).toContain('Develop');
      expect(text).toContain('Test & Deploy');
      expect(text).toContain('Telkom University Jakarta');
      expect(text).toContain('3.61/4.00');
      expect(text).toContain(
        'I am an Information Systems student at Telkom University Jakarta (GPA 3.61/4.00), based in Jakarta, Indonesia.'
      );
      expect(text).toContain("Let's Build Something Great");
      expect(wrapper.find('a[href="mailto:sbqazriel@gmail.com"]').exists()).toBe(true);
      expect(
        wrapper.find('a[href="https://www.linkedin.com/in/azriel-sabiq-75481b385"]').exists()
      ).toBe(true);
      expect(text).not.toContain('085281798549');
    });

    it('merender perubahan data profil, proyek, pengalaman, dan skill dari respons backend', async () => {
      membersApi.getMemberBySlug.mockResolvedValue({
        ...azrielMember,
        name: 'Azriel Custom',
        headline: 'Data Engineer & System Builder',
        availability: 'Available for freelance',
        university: 'Universitas Uji',
        gpa: '3.90/4.00',
        contacts: {
          email: 'custom@example.com',
          linkedinUrl: 'https://www.linkedin.com/in/custom-azriel',
        },
        socialLinks: [],
        skills: [{ id: 91, name: 'Go', category: 'Language', level: 'Advanced' }],
        experiences: [
          {
            id: 92,
            role: 'Backend Engineer Intern',
            organization: 'PT Uji',
            period: '2027',
            type: 'Internship',
            description: 'Membangun API Go.',
            responsibilities: ['Menulis REST API'],
            tags: ['Go'],
          },
        ],
        projects: [
          {
            id: 93,
            title: 'Proyek Dinamis',
            category: 'Web Development',
            period: '2027',
            role: 'Developer',
            summary: 'Dibaca dari database.',
            features: ['Fitur dinamis'],
            techStack: ['Go'],
            visualLabel: 'Dynamic Web App',
          },
        ],
      });

      const wrapper = mount(AzrielPageView, mountOptions);
      await flushPromises();

      const text = wrapper.text();
      expect(text).toContain('Azriel Custom');
      expect(text).toContain('Data Engineer & System Builder');
      expect(text).toContain('Available for freelance');
      expect(text).toContain('3.90/4.00');
      expect(wrapper.find('.az-tech-grid').text()).toContain('Go');
      expect(wrapper.find('.az-project-grid').text()).toContain('Proyek Dinamis');
      expect(wrapper.find('.az-exp-list').text()).toContain('Backend Engineer Intern');
      expect(wrapper.find('a[href="mailto:custom@example.com"]').exists()).toBe(true);
      expect(text).not.toContain('GymBro');
      expect(wrapper.find('.az-tech-grid').text()).not.toContain('Python');
      expect(wrapper.findAll('.az-tech-card')).toHaveLength(1);
    });

    it('memfilter proyek dari database berdasarkan kategori All / Web / Mobile / Design dan membuka modal proyek', async () => {
      membersApi.getMemberBySlug.mockResolvedValue(azrielMember);

      const wrapper = mount(AzrielPageView, mountOptions);
      await flushPromises();

      expect(wrapper.findAll('.az-project-card')).toHaveLength(4);
      expect(wrapper.findAll('.az-filter-btn').map((b) => b.text())).toEqual([
        'All',
        'Web',
        'Mobile',
        'Design',
      ]);

      const mobileTab = wrapper.findAll('.az-filter-btn').find((b) => b.text() === 'Mobile');
      await mobileTab.trigger('click');
      expect(wrapper.findAll('.az-project-card')).toHaveLength(1);
      expect(wrapper.find('.az-project-card').text()).toContain('GymBro');
      expect(wrapper.find('.az-preview .az-mock--mobile').exists()).toBe(true);

      const designTab = wrapper.findAll('.az-filter-btn').find((b) => b.text() === 'Design');
      await designTab.trigger('click');
      expect(wrapper.findAll('.az-project-card')).toHaveLength(1);
      expect(wrapper.find('.az-project-card').text()).toContain('BAKTI Monitoring');
      expect(wrapper.find('.az-preview .az-mock--design').exists()).toBe(true);

      const webTab = wrapper.findAll('.az-filter-btn').find((b) => b.text() === 'Web');
      await webTab.trigger('click');
      expect(wrapper.findAll('.az-project-card')).toHaveLength(2);
      expect(wrapper.text()).toContain('SIDATA');
      expect(wrapper.text()).toContain('PinjamPro');
      expect(wrapper.find('.az-preview__img').attributes('src')).toBe('/uploads/sidata.png');

      await wrapper.find('.az-project-card').trigger('click');
      const modal = wrapper.find('[data-testid="azriel-project-modal"]');
      expect(modal.exists()).toBe(true);
      expect(modal.text()).toContain('SIDATA');
      expect(modal.text()).toContain('Data Integration & Monitoring System');
      expect(modal.text()).toContain('Pengelolaan data sebelumnya masih menggunakan file Excel');
      expect(modal.text()).toContain('Mengembangkan sistem informasi terintegrasi dengan RBAC.');
      expect(modal.text()).toContain('Dynamic Dataset');
      expect(modal.text()).toContain('Berkontribusi dalam analisis kebutuhan dan pengembangan SIDATA.');
      expect(modal.text()).toContain('Next.js');

      await modal.find('.az-modal-close').trigger('click');
      expect(wrapper.find('[data-testid="azriel-project-modal"]').exists()).toBe(false);
    });

    it('membuka detail pengalaman Azriel dari database dan menutupnya', async () => {
      membersApi.getMemberBySlug.mockResolvedValue(azrielMember);

      const wrapper = mount(AzrielPageView, mountOptions);
      await flushPromises();

      expect(wrapper.findAll('.az-exp-card')).toHaveLength(3);
      await wrapper.find('.az-exp-card').trigger('click');
      const modal = wrapper.find('[data-testid="azriel-experience-modal"]');
      expect(modal.exists()).toBe(true);
      expect(modal.text()).toContain('Data Analyst Intern');
      expect(modal.text()).toContain('Inspektorat Jenderal Kemenkeu RI');
      expect(modal.text()).toContain('Jun - Sep 2026');
      expect(modal.text()).toContain('Migrated Excel data into MySQL with Python');

      await modal.find('.az-exp-close').trigger('click');
      expect(wrapper.find('[data-testid="azriel-experience-modal"]').exists()).toBe(false);
    });

    it('menampilkan error state dari backend lalu memuat ulang data Azriel', async () => {
      membersApi.getMemberBySlug.mockRejectedValueOnce(new Error('Server sedang sibuk'));

      const wrapper = mount(AzrielPageView, mountOptions);
      await flushPromises();

      expect(wrapper.find('[role="alert"]').exists()).toBe(true);
      expect(wrapper.text()).toContain('Server sedang sibuk');
      expect(wrapper.find('.az-project-grid').exists()).toBe(false);

      membersApi.getMemberBySlug.mockResolvedValueOnce(azrielMember);
      const retryBtn = wrapper.findAll('button').find((b) => b.text().includes('Coba Lagi'));
      await retryBtn.trigger('click');
      await flushPromises();

      expect(membersApi.getMemberBySlug).toHaveBeenCalledTimes(2);
      expect(wrapper.text()).toContain('Azriel Sabiq');
      expect(wrapper.findAll('.az-project-card')).toHaveLength(4);
    });
  });
  describe('AlvinPageView', () => {
    beforeEach(() => {
      membersApi.getMemberBySlug.mockResolvedValue(alvinProfile);
      request.mockImplementation((path) => {
        if (path === '/alvin/project') return Promise.resolve(alvinProjects);
        if (path === '/alvin/project/absensi') {
          return Promise.resolve({
            ...alvinProjects[0],
            background: 'Proses absensi masih manual.',
            objective: 'Digitalisasi rekap kehadiran.',
            contribution: 'Membangun REST API absensi.',
            repoUrl: 'https://github.com/alvin/absensi',
            demoUrl: 'https://absensi.example.com',
          });
        }
        return Promise.reject(new Error(`Unexpected path: ${path}`));
      });
    });

    it('membungkus profil dengan kartu hologram dan device proyektor yang interaktif', async () => {
      const wrapper = mount(AlvinPageView, mountOptions);
      await flushPromises();

      const stage = wrapper.find('.holo-stage');
      expect(stage.exists()).toBe(true);
      expect(wrapper.find('.holo-card').exists()).toBe(true);
      expect(wrapper.find('.avatar-box').exists()).toBe(true);
      expect(wrapper.find('.projector-device').exists()).toBe(true);
      expect(wrapper.findAll('.holo-corner')).toHaveLength(4);

      const decorative = wrapper.findAll('[aria-hidden="true"]');
      expect(decorative.some((el) => el.classes('holo-beam'))).toBe(true);
      expect(decorative.some((el) => el.classes('projector-device'))).toBe(true);

      vi.spyOn(stage.element, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        top: 0,
        width: 200,
        height: 400,
        right: 200,
        bottom: 400,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      });

      await stage.trigger('pointermove', {
        clientX: 150,
        clientY: 100,
        pointerType: 'mouse',
      });
      const card = wrapper.find('.holo-card');
      expect(card.classes()).toContain('is-active');
      expect(card.attributes('style')).toContain('--holo-ry: 3deg');
      expect(card.attributes('style')).toContain('--holo-rx: 2.5deg');
      expect(card.attributes('style')).toContain('--holo-glare-x: 75%');

      await stage.trigger('pointerleave');
      expect(card.classes()).not.toContain('is-active');
    });

    it('menyusutkan kartu menjadi device berisi inisial saat diklik dan membukanya lagi', async () => {
      const wrapper = mount(AlvinPageView, mountOptions);
      await flushPromises();

      const stage = wrapper.find('.holo-stage');
      expect(stage.classes()).not.toContain('is-collapsed');
      expect(wrapper.find('.device-initials').text()).toBe('AAS');
      expect(wrapper.find('.projector-body .device-initials').exists()).toBe(true);
      expect(wrapper.find('.holo-card-slot').classes()).not.toContain('is-collapsed');
      expect(wrapper.find('.holo-toggle-btn').attributes('aria-expanded')).toBe('true');

      await wrapper.find('.holo-card').trigger('click');
      expect(stage.classes()).toContain('is-collapsed');
      expect(wrapper.find('.holo-card-slot').classes()).toContain('is-collapsed');
      expect(wrapper.find('.holo-collapse').classes()).toContain('is-collapsed');
      expect(wrapper.find('.holo-toggle-btn').attributes('aria-expanded')).toBe('false');

      await wrapper.find('.holo-toggle-btn').trigger('click');
      expect(stage.classes()).not.toContain('is-collapsed');
      expect(wrapper.find('.holo-card-slot').classes()).not.toContain('is-collapsed');
      expect(wrapper.find('.holo-toggle-btn').attributes('aria-expanded')).toBe('true');

      await stage.trigger('click');
      expect(stage.classes()).toContain('is-collapsed');
      await stage.trigger('click');
      expect(stage.classes()).not.toContain('is-collapsed');
    });

    it('melebarkan kartu profil menjadi banner headline lalu mengembalikannya', async () => {
      const wrapper = mount(AlvinPageView, mountOptions);
      await flushPromises();

      const main = wrapper.find('main.container');
      const stage = wrapper.find('.holo-stage');
      const toggle = wrapper.find('.holo-wide-btn');

      expect(toggle.exists()).toBe(true);
      expect(toggle.attributes('aria-pressed')).toBe('false');
      expect(toggle.text()).toContain('Lebarkan');
      expect(main.classes()).not.toContain('is-holo-wide');
      expect(stage.classes()).not.toContain('is-wide');
      expect(wrapper.find('.holo-beam-wide').exists()).toBe(false);

      await toggle.trigger('click');

      expect(main.classes()).toContain('is-holo-wide');
      expect(stage.classes()).toContain('is-wide');
      expect(wrapper.find('.holo-wide-btn').attributes('aria-pressed')).toBe('true');
      expect(wrapper.find('.holo-wide-btn').text()).toContain('Kembalikan');
      expect(wrapper.find('.content-column').exists()).toBe(true);

      // Beam/hilang dihilangkan saat mode lebar (user request)
      expect(wrapper.find('.holo-beam-wide').exists()).toBe(false);
      expect(stage.classes()).not.toContain('is-collapsed');
      expect(main.classes()).toContain('is-holo-wide');

      await wrapper.find('.holo-wide-btn').trigger('click');

      expect(main.classes()).not.toContain('is-holo-wide');
      expect(stage.classes()).not.toContain('is-wide');
      expect(wrapper.find('.holo-wide-btn').attributes('aria-pressed')).toBe('false');
      expect(wrapper.find('.holo-wide-btn').text()).toContain('Lebarkan');

      await wrapper.find('.holo-card').trigger('click');
      expect(stage.classes()).toContain('is-collapsed');
      expect(wrapper.find('.holo-wide-btn').exists()).toBe(false);
    });

    it('kembali ke mode normal saat device proyektor diklik dalam mode lebar', async () => {
      const wrapper = mount(AlvinPageView, mountOptions);
      await flushPromises();

      const main = wrapper.find('main.container');
      const stage = wrapper.find('.holo-stage');

      await wrapper.find('.holo-wide-btn').trigger('click');
      expect(main.classes()).toContain('is-holo-wide');
      expect(stage.classes()).toContain('is-wide');
      expect(wrapper.find('.projector-device').exists()).toBe(true);

      await wrapper.find('.projector-device').trigger('click');

      expect(main.classes()).not.toContain('is-holo-wide');
      expect(stage.classes()).not.toContain('is-wide');
      expect(wrapper.find('.content-column').exists()).toBe(true);
    });

    it('menyembunyikan opsi perlebar kartu pada tampilan mobile', async () => {
      const originalMatchMedia = window.matchMedia;
      const mediaQuery = {
        matches: true,
        media: '(max-width: 640px)',
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      };
      window.matchMedia = vi.fn((query) => {
        if (query === '(max-width: 640px)') return mediaQuery;
        return {
          matches: false,
          media: query,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        };
      });

      try {
        const wrapper = mount(AlvinPageView, mountOptions);
        await flushPromises();

        expect(wrapper.find('.holo-wide-btn').exists()).toBe(false);
        expect(wrapper.find('main.container').classes()).not.toContain('is-holo-wide');

        await wrapper.find('.holo-card').trigger('click');
        expect(wrapper.find('.holo-stage').classes()).toContain('is-collapsed');
        await wrapper.find('.holo-toggle-btn').trigger('click');
        expect(wrapper.find('.holo-stage').classes()).not.toContain('is-collapsed');
        expect(wrapper.find('.holo-wide-btn').exists()).toBe(false);
        wrapper.unmount();
      } finally {
        if (originalMatchMedia === undefined) delete window.matchMedia;
        else window.matchMedia = originalMatchMedia;
      }
    });

    it('mengembalikan kartu dari mode lebar saat viewport berubah menjadi mobile', async () => {
      const originalMatchMedia = window.matchMedia;
      let changeHandler = null;
      const mediaQuery = {
        matches: false,
        media: '(max-width: 640px)',
        addEventListener: vi.fn((event, handler) => {
          if (event === 'change') changeHandler = handler;
        }),
        removeEventListener: vi.fn(),
      };
      window.matchMedia = vi.fn((query) => {
        if (query === '(max-width: 640px)') return mediaQuery;
        return {
          matches: false,
          media: query,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        };
      });

      try {
        const wrapper = mount(AlvinPageView, mountOptions);
        await flushPromises();

        expect(wrapper.find('.holo-wide-btn').exists()).toBe(true);
        await wrapper.find('.holo-wide-btn').trigger('click');
        expect(wrapper.find('main.container').classes()).toContain('is-holo-wide');
        expect(wrapper.find('.holo-stage').classes()).toContain('is-wide');

        expect(typeof changeHandler).toBe('function');
        changeHandler({ matches: true });
        await flushPromises();

        expect(wrapper.find('main.container').classes()).not.toContain('is-holo-wide');
        expect(wrapper.find('.holo-stage').classes()).not.toContain('is-wide');
        expect(wrapper.find('.holo-wide-btn').exists()).toBe(false);
        wrapper.unmount();
        expect(mediaQuery.removeEventListener).toHaveBeenCalled();
      } finally {
        if (originalMatchMedia === undefined) delete window.matchMedia;
        else window.matchMedia = originalMatchMedia;
      }
    });

    it('menampilkan profil, proyek, pengalaman, dan kartu skill dari backend', async () => {
      const wrapper = mount(AlvinPageView, mountOptions);
      await flushPromises();

      expect(wrapper.attributes('data-theme')).toBe('alvin');
      const text = wrapper.text();
      expect(text).toContain('Ahmad Alvin Shofa');
      expect(text).toContain('Laravel');
      expect(text).toContain('Sistem Absensi');
      expect(text).toContain('Chatbot Layanan');
      expect(request).toHaveBeenCalledWith('/alvin/project');
      expect(wrapper.findAll('.project-card')).toHaveLength(2);

      // Pengalaman dari response CRUD member
      expect(wrapper.findAll('.experience-card')).toHaveLength(1);
      const expText = wrapper.find('.experience-card').text();
      expect(expText).toContain('Backend Intern');
      expect(expText).toContain('PT Contoh Teknologi');
      expect(expText).toContain('Bandung');
      expect(expText).toContain('Magang');
      expect(expText).toContain('2025');
      expect(expText).toContain('Membangun REST API layanan internal.');
      expect(expText).toContain('Membuat endpoint CRUD');
      expect(expText).toContain('Menulis dokumentasi API');

      // Kartu skill dikelompokkan berdasarkan kategori CRUD
      expect(wrapper.findAll('.skill-card')).toHaveLength(2);
      const skillText = wrapper.find('.skill-cards').text();
      expect(skillText).toContain('Technical');
      expect(skillText).toContain('Soft');
      expect(skillText).toContain('Node.js');
      expect(skillText).toContain('Teamwork');
      expect(skillText).toContain('Intermediate');
      expect(skillText).toContain('Strong');
      expect(wrapper.find('.social-link[href="https://github.com/AlvinShofa13"]').exists()).toBe(true);
      expect(wrapper.find('.social-link[href="mailto:alvinahmad863@gmail.com"]').exists()).toBe(true);
      expect(wrapper.find('.social-link[href="https://www.linkedin.com/in/ahmadalvinshofa/"]').exists()).toBe(true);
    });

    it('memperbarui tampilan skill dan pengalaman sesuai data CRUD terbaru', async () => {
      membersApi.getMemberBySlug.mockResolvedValueOnce({
        ...alvinProfile,
        skills: [
          { id: 9, name: 'Docker', category: 'DevOps', level: 'Advanced' },
          { id: 10, name: 'Komunikasi', category: 'Soft', level: 'Strong' },
        ],
        experiences: [
          {
            id: 77,
            role: 'Fullstack Developer',
            organization: 'PT Baru',
            period: '2026',
            type: 'Pekerjaan',
            description: 'Mengembangkan fitur lintas stack.',
            current: true,
          },
        ],
      });

      const wrapper = mount(AlvinPageView, mountOptions);
      await flushPromises();

      const text = wrapper.text();
      expect(wrapper.find('.skills').text()).not.toContain('Laravel');
      expect(wrapper.find('.skill-cards').text()).not.toContain('Laravel');
      expect(text).not.toContain('Backend Intern');
      expect(text).toContain('Docker');
      expect(text).toContain('Advanced');
      expect(text).toContain('Komunikasi');
      expect(text).toContain('Fullstack Developer');
      expect(text).toContain('PT Baru');
      expect(text).toContain('Saat ini');
      expect(wrapper.findAll('.skill-card')).toHaveLength(2);
      expect(wrapper.findAll('.experience-card')).toHaveLength(1);
    });

    it('menampilkan empty state pengalaman dan keahlian saat data CRUD kosong', async () => {
      membersApi.getMemberBySlug.mockResolvedValueOnce({
        ...alvinProfile,
        skills: [],
        experiences: [],
      });

      const wrapper = mount(AlvinPageView, mountOptions);
      await flushPromises();

      const text = wrapper.text();
      expect(text).toContain('Belum ada pengalaman');
      expect(text).toContain('Belum ada data pengalaman untuk Alvin di database.');
      expect(text).toContain('Belum ada keahlian');
      expect(text).toContain('Belum ada data keahlian untuk Alvin di database.');
      expect(text).toContain('Belum ada data keahlian di database.');
      expect(wrapper.findAll('.experience-card')).toHaveLength(0);
      expect(wrapper.findAll('.skill-card')).toHaveLength(0);
    });

    it('memfilter berdasarkan kata kunci (judul/role/tech/features), kategori, dan reset', async () => {
      const wrapper = mount(AlvinPageView, mountOptions);
      await flushPromises();

      const searchInput = wrapper.find('.search-input');

      await searchInput.setValue('fastapi');
      expect(wrapper.text()).toContain('Chatbot Layanan');
      expect(wrapper.text()).not.toContain('Sistem Absensi');

      await searchInput.setValue('Rekap Kehadiran');
      expect(wrapper.text()).toContain('Sistem Absensi');
      expect(wrapper.text()).not.toContain('Chatbot Layanan');

      await searchInput.setValue('ai engineer');
      expect(wrapper.text()).toContain('Chatbot Layanan');
      expect(wrapper.text()).not.toContain('Sistem Absensi');

      await searchInput.setValue('');
      await wrapper.find('.category-select').setValue('Web Development');
      expect(wrapper.text()).toContain('Sistem Absensi');
      expect(wrapper.text()).not.toContain('Chatbot Layanan');

      await wrapper.find('.category-select').setValue('Artificial Intelligence');
      await searchInput.setValue('tidak-ada');
      expect(wrapper.text()).toContain('Tidak ada project yang cocok');

      const resetBtn = wrapper.findAll('button').find((b) => b.text().includes('Reset Filter'));
      await resetBtn.trigger('click');
      expect(wrapper.text()).toContain('Sistem Absensi');
      expect(wrapper.text()).toContain('Chatbot Layanan');
      expect(wrapper.find('.search-input').element.value).toBe('');
      expect(wrapper.find('.category-select').element.value).toBe('Semua');
    });

    it('membuka modal detail proyek, memuat detail, lalu menutupnya', async () => {
      const wrapper = mount(AlvinPageView, mountOptions);
      await flushPromises();

      await wrapper.find('.project-card').trigger('click');
      await flushPromises();

      expect(request).toHaveBeenCalledWith('/alvin/project/absensi');
      expect(wrapper.find('.modal-card').exists()).toBe(true);
      const text = wrapper.text();
      expect(text).toContain('Proses absensi masih manual.');
      expect(text).toContain('Digitalisasi rekap kehadiran.');
      expect(text).toContain('Membangun REST API absensi.');
      expect(wrapper.find('.modal-card a[href="https://github.com/alvin/absensi"]').exists()).toBe(true);
      expect(wrapper.find('.modal-card a[href="https://absensi.example.com"]').exists()).toBe(true);

      await wrapper.find('.close-btn').trigger('click');
      expect(wrapper.find('.modal-card').exists()).toBe(false);
    });

    it('menampilkan error state daftar proyek dan memuat ulang saat retry', async () => {
      request
        .mockRejectedValueOnce(new Error('Gagal ambil project'))
        .mockResolvedValueOnce(alvinProjects);

      const wrapper = mount(AlvinPageView, mountOptions);
      await flushPromises();

      expect(wrapper.find('[role="alert"]').text()).toContain('Gagal ambil project');

      const retryBtn = wrapper.findAll('button').find((b) => b.text().includes('Coba Lagi'));
      await retryBtn.trigger('click');
      await flushPromises();

      expect(wrapper.text()).toContain('Sistem Absensi');
    });

    it('menampilkan empty state saat belum ada proyek di database', async () => {
      request.mockResolvedValueOnce([]);

      const wrapper = mount(AlvinPageView, mountOptions);
      await flushPromises();

      expect(wrapper.text()).toContain('Belum ada project');
      expect(wrapper.find('.ui-state').text()).toContain('Belum ada project untuk Alvin di database.');
    });

    it('menampilkan error state profil saat member gagal dimuat', async () => {
      membersApi.getMemberBySlug.mockRejectedValueOnce(new Error('Profil tidak tersedia'));

      const wrapper = mount(AlvinPageView, mountOptions);
      await flushPromises();

      expect(wrapper.find('[role="alert"]').text()).toContain('Profil tidak tersedia');
    });

    it('menampilkan error detail di dalam modal bila fetch detail gagal', async () => {
      request.mockImplementation((path) => {
        if (path === '/alvin/project') return Promise.resolve(alvinProjects);
        return Promise.reject(new Error('Detail gagal dimuat'));
      });

      const wrapper = mount(AlvinPageView, mountOptions);
      await flushPromises();

      await wrapper.find('.project-card').trigger('click');
      await flushPromises();

      expect(wrapper.find('.modal-card').text()).toContain('Detail gagal dimuat');
      expect(wrapper.find('.modal-card h2').text()).toBe('Sistem Absensi');
    });

    it('membuka modal detail pengalaman lengkap dan menutupnya', async () => {
      membersApi.getMemberBySlug.mockResolvedValueOnce({
        ...alvinProfile,
        experiences: [
          {
            ...alvinProfile.experiences[0],
            evidenceImages: [{ src: '/uploads/rapat.jpg', caption: 'Dokumentasi rapat' }],
          },
        ],
      });

      const wrapper = mount(AlvinPageView, mountOptions);
      await flushPromises();

      await wrapper.find('.experience-card').trigger('click');
      const modal = wrapper.find('[data-testid="experience-detail"]');

      expect(modal.exists()).toBe(true);
      const cardText = wrapper.find('.ui-modal__card').text();
      expect(cardText).toContain('Backend Intern');
      expect(cardText).toContain('PT Contoh Teknologi');
      expect(cardText).toContain('Bandung');
      expect(cardText).toContain('Magang');
      expect(cardText).toContain('2025');
      expect(cardText).toContain('Membangun REST API layanan internal.');
      expect(cardText).toContain('Membuat endpoint CRUD');
      expect(cardText).toContain('MySQL');
      expect(modal.html()).toContain('/uploads/rapat.jpg');
      expect(cardText).toContain('Dokumentasi rapat');

      await wrapper.find('.ui-modal__close').trigger('click');
      expect(wrapper.find('[data-testid="experience-detail"]').exists()).toBe(false);
    });
  });
});

