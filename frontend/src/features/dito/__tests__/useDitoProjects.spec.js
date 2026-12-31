import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useDitoProjects } from '../composables/useDitoProjects';
import * as api from '../api/ditoProjectsApi';

vi.mock('../api/ditoProjectsApi', () => ({
  getDitoProjects: vi.fn(),
  createDitoProject: vi.fn(),
  updateDitoProject: vi.fn(),
  deleteDitoProject: vi.fn(),
}));

const sampleProjects = [
  {
    id: 1,
    title: 'Web Profile & Admin System — WAMEN HAM',
    category: 'Web Development',
    role: 'Web Developer',
    summary: 'Pengembangan website profil dan panel admin dinamis.',
    techStack: ['Laravel', 'PHP', 'MySQL'],
  },
  {
    id: 2,
    title: 'Offline 3D Android Games — PT. Khailabs',
    category: 'Game Development',
    role: 'Game Developer (Magang)',
    summary: 'Pengembangan 2 game Android 3D offline.',
    techStack: ['3D Game Design', 'Android Offline'],
  },
  {
    id: 3,
    title: 'Software & Technical Documentation — PT. Neuronworks Indonesia',
    category: 'Technical Writing',
    role: 'Technical Writer',
    summary: 'Penyusunan spesifikasi kebutuhan sistem dan dokumen UAT.',
    techStack: ['System Documentation', 'UAT Docs'],
  },
];

describe('useDitoProjects', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('menangani transisi state loading ke success saat fetchProjects berhasil', async () => {
    let resolvePromise;
    api.getDitoProjects.mockReturnValue(
      new Promise((resolve) => {
        resolvePromise = resolve;
      })
    );

    const state = useDitoProjects();
    const fetchPromise = state.fetchProjects();

    expect(state.loading.value).toBe(true);
    expect(state.error.value).toBe('');

    resolvePromise(sampleProjects);
    await fetchPromise;

    expect(state.loading.value).toBe(false);
    expect(state.projects.value).toHaveLength(3);
    expect(state.filteredProjects.value).toHaveLength(3);
  });

  it('menangani kondisi error dari API dan pulih saat retry berhasil', async () => {
    api.getDitoProjects.mockRejectedValueOnce(new Error('Koneksi ke server terputus'));

    const state = useDitoProjects();
    await state.fetchProjects();

    expect(state.loading.value).toBe(false);
    expect(state.error.value).toBe('Koneksi ke server terputus');
    expect(state.projects.value).toEqual([]);

    api.getDitoProjects.mockResolvedValueOnce(sampleProjects);
    await state.fetchProjects();

    expect(state.error.value).toBe('');
    expect(state.projects.value).toHaveLength(3);
  });

  it('menangani kondisi empty state saat API mengembalikan daftar kosong', async () => {
    api.getDitoProjects.mockResolvedValueOnce([]);

    const state = useDitoProjects();
    await state.fetchProjects();

    expect(state.projects.value).toEqual([]);
    expect(state.filteredProjects.value).toEqual([]);
  });

  it('memfilter proyek berdasarkan kategori dan kata kunci pencarian secara reaktif', async () => {
    api.getDitoProjects.mockResolvedValueOnce(sampleProjects);

    const state = useDitoProjects();
    await state.fetchProjects();

    state.selectedCategory.value = 'Game Development';
    expect(state.filteredProjects.value).toHaveLength(1);
    expect(state.filteredProjects.value[0].title).toContain('Khailabs');

    state.selectedCategory.value = 'Semua';
    state.searchQuery.value = 'laravel';
    expect(state.filteredProjects.value).toHaveLength(1);
    expect(state.filteredProjects.value[0].id).toBe(1);

    state.searchQuery.value = 'kata-kunci-tidak-ada';
    expect(state.filteredProjects.value).toHaveLength(0);

    state.resetFilters();
    expect(state.searchQuery.value).toBe('');
    expect(state.selectedCategory.value).toBe('Semua');
    expect(state.filteredProjects.value).toHaveLength(3);
  });

  it('menyinkronkan state lokal saat tambah, edit, dan hapus proyek', async () => {
    api.getDitoProjects.mockResolvedValueOnce([...sampleProjects]);
    const state = useDitoProjects();
    await state.fetchProjects();

    const createdItem = {
      id: 4,
      title: 'Website Galeri Buku Jakarta',
      category: 'Web Development',
      summary: 'Platform katalog buku responsif.',
      techStack: ['PHP', 'MySQL'],
    };
    api.createDitoProject.mockResolvedValueOnce(createdItem);
    await state.addProject(createdItem);
    expect(state.projects.value[0].id).toBe(4);

    const updatedItem = { ...createdItem, title: 'Portal Katalog Galeri Buku Jakarta' };
    api.updateDitoProject.mockResolvedValueOnce(updatedItem);
    await state.editProject(4, updatedItem);
    expect(state.projects.value.find((p) => p.id === 4).title).toBe(
      'Portal Katalog Galeri Buku Jakarta'
    );

    api.deleteDitoProject.mockResolvedValueOnce(updatedItem);
    await state.removeProject(4);
    expect(state.projects.value.find((p) => p.id === 4)).toBeUndefined();
  });
});
