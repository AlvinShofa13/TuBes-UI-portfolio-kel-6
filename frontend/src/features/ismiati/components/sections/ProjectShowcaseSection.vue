<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { fetchIsmiatiProjects } from '../../api/ismiatiApi';
import { useBookmarks } from '../../composables/useBookmarks';
import { useToast } from '../../composables/useToast';
import SectionHeader from '../ui/SectionHeader.vue';
import BaseButton from '../ui/BaseButton.vue';
import LoadingSkeleton from '../states/LoadingSkeleton.vue';
import ErrorState from '../states/ErrorState.vue';
import EmptyState from '../states/EmptyState.vue';
import ProjectFilterBar from '../projects/ProjectFilterBar.vue';
import ProjectCard from '../projects/ProjectCard.vue';
import ProjectDetailDrawer from '../projects/ProjectDetailDrawer.vue';

const { bookmarkCount, isBookmarked, toggleBookmark } = useBookmarks();
const { showToast } = useToast();

const projects = ref([]);
const categories = ref([
  'Semua',
  'Enterprise Architecture',
  'System Analysis',
  'UI/UX Design',
  'Business Process',
  'Project Management',
]);
const totalProjects = ref(0);
const loading = ref(true);
const error = ref('');

const searchQuery = ref('');
const selectedCategory = ref('Semua');
const sortBy = ref('default');
const onlyBookmarked = ref(false);
const activeProjectSlug = ref(null);

let searchTimer = null;

async function loadProjects({ delay = 0, simulateError = false } = {}) {
  loading.value = true;
  error.value = '';
  try {
    const res = await fetchIsmiatiProjects({
      q: searchQuery.value.trim(),
      category: selectedCategory.value,
      delay,
      simulateError,
    });
    projects.value = res.items || [];
    totalProjects.value = res.total ?? projects.value.length;
    if (res.categories?.length) {
      categories.value = res.categories;
    }
  } catch (err) {
    error.value = err.message || 'Gagal memuat daftar proyek dari server API.';
  } finally {
    loading.value = false;
  }
}

const displayedProjects = computed(() => {
  let list = [...projects.value];

  if (onlyBookmarked.value) {
    list = list.filter((item) => isBookmarked(item.slug));
  }

  if (sortBy.value === 'title-asc') {
    list.sort((a, b) => a.title.localeCompare(b.title, 'id'));
  } else if (sortBy.value === 'title-desc') {
    list.sort((a, b) => b.title.localeCompare(a.title, 'id'));
  }

  return list;
});

function handleToggleBookmark(project) {
  const added = toggleBookmark(project.slug);
  showToast({
    type: added ? 'success' : 'info',
    message: added
      ? `"${project.title}" disimpan ke daftar favorit.`
      : `"${project.title}" dihapus dari daftar tersimpan.`,
  });
}

function handleResetFilters() {
  searchQuery.value = '';
  selectedCategory.value = 'Semua';
  sortBy.value = 'default';
  onlyBookmarked.value = false;
  loadProjects();
}

watch(selectedCategory, () => {
  loadProjects();
});

watch(searchQuery, () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    loadProjects();
  }, 250);
});

onMounted(() => {
  loadProjects();
});

onBeforeUnmount(() => {
  clearTimeout(searchTimer);
});
</script>

<template>
  <section id="proyek" class="scroll-mt-24 lg:scroll-mt-8 ismi-card p-6 sm:p-9 space-y-6">
    <SectionHeader
      eyebrow="04 · Portofolio"
      title="Proyek Pilihan"
      subtitle="Eksplorasi 6 proyek analisis sistem, arsitektur enterprise, proses bisnis, manajemen proyek, dan desain UI/UX."
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <BaseButton variant="ghost" size="sm" @click="loadProjects({ delay: 900 })">
            Simulasi Loading
          </BaseButton>
          <BaseButton variant="ghost" size="sm" @click="loadProjects({ simulateError: true })">
            Simulasi Error
          </BaseButton>
        </div>
      </template>
    </SectionHeader>

    <ProjectFilterBar
      v-model:search="searchQuery"
      v-model:category="selectedCategory"
      v-model:sort-by="sortBy"
      v-model:only-bookmarked="onlyBookmarked"
      :categories="categories"
      :bookmark-count="bookmarkCount"
      :shown-count="displayedProjects.length"
      :total-count="totalProjects"
      @reset="handleResetFilters"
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
      v-else-if="displayedProjects.length === 0"
      :title="onlyBookmarked ? 'Belum ada proyek tersimpan' : 'Proyek tidak ditemukan'"
      :description="
        onlyBookmarked
          ? 'Tandai ikon bintang pada kartu proyek untuk menyimpannya di daftar favorit.'
          : 'Tidak ada proyek yang cocok dengan kata kunci atau kategori yang dipilih.'
      "
      reset-label="Reset Filter"
      @reset="handleResetFilters"
    />

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-5">
      <ProjectCard
        v-for="project in displayedProjects"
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
