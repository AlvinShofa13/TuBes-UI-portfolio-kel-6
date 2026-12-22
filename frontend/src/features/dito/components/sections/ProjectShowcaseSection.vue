<script setup>
import { onMounted } from 'vue';
import { useDitoProjects } from '@/features/dito/composables/useDitoProjects';
import ProjectFilterBar from '@/features/dito/components/projects/ProjectFilterBar.vue';
import DitoProjectCard from '@/features/dito/components/projects/DitoProjectCard.vue';
import LoadingSkeleton from '@/features/dito/components/states/LoadingSkeleton.vue';
import ErrorState from '@/features/dito/components/states/ErrorState.vue';
import EmptyState from '@/features/dito/components/states/EmptyState.vue';

const {
  projects,
  loading,
  error,
  searchQuery,
  selectedCategory,
  categories,
  filteredProjects,
  fetchProjects,
  resetFilters,
} = useDitoProjects();

onMounted(() => {
  fetchProjects();
});
</script>

<template>
  <section class="scroll-mt-24 space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <p class="text-xs font-mono uppercase tracking-wider text-blue-600 font-semibold">
          Portofolio Karya
        </p>
        <h2 class="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Showcase Proyek
        </h2>
        <p class="mt-1 text-sm text-slate-500">
          Kumpulan proyek pengembangan web, game 3D Android, dan dokumentasi teknis perangkat lunak.
        </p>
      </div>

      <router-link
        to="/anggota/nandito/admin"
        class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 shrink-0"
      >
        <span>Kelola via Admin</span>
        <span aria-hidden="true">&rarr;</span>
      </router-link>
    </div>

    <ProjectFilterBar
      v-if="!error"
      v-model:search="searchQuery"
      v-model:category="selectedCategory"
      :categories="categories"
      :total-count="projects.length"
      :filtered-count="filteredProjects.length"
      @reset="resetFilters"
    />

    <LoadingSkeleton v-if="loading" variant="cards" :count="4" />

    <ErrorState
      v-else-if="error"
      title="Gagal Memuat Proyek"
      :message="error"
      @retry="fetchProjects"
    />

    <EmptyState
      v-else-if="filteredProjects.length === 0"
      :title="projects.length === 0 ? 'Belum ada proyek tersimpan' : 'Proyek tidak ditemukan'"
      :description="
        projects.length === 0
          ? 'Daftar proyek masih kosong. Tambahkan proyek baru melalui halaman Admin.'
          : 'Tidak ada proyek yang sesuai dengan kata kunci atau kategori yang dipilih.'
      "
      :show-action="projects.length > 0"
      action-label="Reset Pencarian & Filter"
      @reset="resetFilters"
    />

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <DitoProjectCard
        v-for="project in filteredProjects"
        :key="project.id"
        :project="project"
      />
    </div>
  </section>
</template>
