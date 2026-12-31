<script setup>
import { onMounted, ref } from 'vue';
import { fetchIsmiatiProjects } from '../../api/ismiatiApi';
import { useBookmarks } from '../../composables/useBookmarks';
import { useToast } from '../../composables/useToast';
import ProjectCard from '../projects/ProjectCard.vue';
import ProjectDetailDrawer from '../projects/ProjectDetailDrawer.vue';

const { isBookmarked, toggleBookmark } = useBookmarks();
const { showToast } = useToast();

const projects = ref([]);
const loading = ref(true);
const error = ref('');
const activeProjectSlug = ref(null);

async function loadProjects() {
  loading.value = true;
  error.value = '';
  try {
    const res = await fetchIsmiatiProjects();
    projects.value = res.items || [];
  } catch (err) {
    error.value = err.message || 'Gagal memuat daftar proyek dari server API.';
  } finally {
    loading.value = false;
  }
}

function handleToggleBookmark(project) {
  const added = toggleBookmark(project.slug);
  showToast({
    type: added ? 'success' : 'info',
    message: added
      ? `"${project.title}" disimpan ke daftar favorit.`
      : `"${project.title}" dihapus dari daftar tersimpan.`,
  });
}

onMounted(() => {
  loadProjects();
});
</script>

<template>
  <section id="proyek" class="scroll-mt-24 lg:scroll-mt-8 ismi-card p-6 sm:p-9 space-y-6">
    <SectionHeader
      title="Proyek Pilihan"
      subtitle="Eksplorasi 6 proyek analisis sistem, arsitektur enterprise, proses bisnis, manajemen proyek, dan desain UI/UX."
    />

    <LoadingSkeleton
      v-if="loading"
      variant="cards"
      :count="4"
      label="Memuat daftar proyek dari API..."
    />

    <ErrorState
      v-else-if="error"
      title="Gagal memuat daftar proyek"
      :message="error"
      :retrying="loading"
      @retry="loadProjects()"
    />

    <EmptyState
      v-else-if="projects.length === 0"
      title="Belum ada proyek"
      description="Daftar proyek belum tersedia saat ini."
      reset-label="Muat Ulang"
      @reset="loadProjects()"
    />

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-5">
      <ProjectCard
        v-for="project in projects"
        :key="project.slug"
        :project="project"
        :bookmarked="isBookmarked(project.slug)"
        @select="(p) => (activeProjectSlug = p.slug)"
        @toggle-bookmark="handleToggleBookmark"
      />
    </div>

    <ProjectDetailDrawer
      :slug="activeProjectSlug"
      :bookmarked="activeProjectSlug ? isBookmarked(activeProjectSlug) : false"
      @close="activeProjectSlug = null"
      @navigate="(slug) => (activeProjectSlug = slug)"
      @toggle-bookmark="handleToggleBookmark"
    />
  </section>
</template>
