import { ref, computed } from 'vue';
import {
  getDitoProjects,
  createDitoProject,
  updateDitoProject,
  deleteDitoProject,
} from '@/features/dito/api/ditoProjectsApi';

export const DEFAULT_CATEGORIES = [
  'Semua',
  'Web Development',
  'Game Development',
  'Technical Writing',
];

export function useDitoProjects() {
  const projects = ref([]);
  const loading = ref(false);
  const error = ref('');
  const searchQuery = ref('');
  const selectedCategory = ref('Semua');

  const categories = computed(() => {
    const custom = projects.value
      .map((p) => p.category)
      .filter((cat) => cat && !DEFAULT_CATEGORIES.includes(cat));
    return [...DEFAULT_CATEGORIES, ...new Set(custom)];
  });

  const filteredProjects = computed(() => {
    const query = searchQuery.value.trim().toLowerCase();
    const cat = selectedCategory.value;

    return projects.value.filter((project) => {
      const matchCategory =
        !cat || cat === 'Semua' || project.category?.toLowerCase() === cat.toLowerCase();

      if (!matchCategory) return false;
      if (!query) return true;

      const inTitle = project.title?.toLowerCase().includes(query);
      const inSummary = project.summary?.toLowerCase().includes(query);
      const inRole = project.role?.toLowerCase().includes(query);
      const inTech = (project.techStack || []).some((tech) =>
        tech.toLowerCase().includes(query)
      );

      return inTitle || inSummary || inRole || inTech;
    });
  });

  async function fetchProjects() {
    loading.value = true;
    error.value = '';
    try {
      const data = await getDitoProjects();
      projects.value = Array.isArray(data) ? data : [];
    } catch (err) {
      error.value = err?.message || 'Gagal memuat daftar proyek dari server.';
    } finally {
      loading.value = false;
    }
  }

  function resetFilters() {
    searchQuery.value = '';
    selectedCategory.value = 'Semua';
  }

  async function addProject(payload) {
    const created = await createDitoProject(payload);
    projects.value = [created, ...projects.value];
    return created;
  }

  async function editProject(id, payload) {
    const updated = await updateDitoProject(id, payload);
    projects.value = projects.value.map((item) =>
      String(item.id) === String(id) ? updated : item
    );
    return updated;
  }

  async function removeProject(id) {
    await deleteDitoProject(id);
    projects.value = projects.value.filter((item) => String(item.id) !== String(id));
  }

  return {
    projects,
    loading,
    error,
    searchQuery,
    selectedCategory,
    categories,
    filteredProjects,
    fetchProjects,
    resetFilters,
    addProject,
    editProject,
    removeProject,
  };
}
