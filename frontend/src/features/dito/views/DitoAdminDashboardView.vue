<script setup>
import { computed, onMounted } from 'vue';
import { useDitoProjects } from '@/features/dito/composables/useDitoProjects';
import BaseBadge from '@/features/dito/components/ui/BaseBadge.vue';
import BaseButton from '@/features/dito/components/ui/BaseButton.vue';
import ProjectFilterBar from '@/features/dito/components/projects/ProjectFilterBar.vue';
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

const categoryVariantMap = {
  'Web Development': 'web',
  'Game Development': 'game',
  'Technical Writing': 'writing',
};

function badgeVariant(category) {
  return categoryVariantMap[category] || 'primary';
}

const stats = computed(() => {
  const countCat = (name) =>
    projects.value.filter((p) => p.category?.toLowerCase() === name.toLowerCase()).length;

  return [
    { label: 'Total Proyek', value: projects.value.length, accent: 'text-slate-900' },
    { label: 'Web Development', value: countCat('Web Development'), accent: 'text-sky-700' },
    { label: 'Game Development', value: countCat('Game Development'), accent: 'text-violet-700' },
    { label: 'Technical Writing', value: countCat('Technical Writing'), accent: 'text-teal-700' },
  ];
});
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
    <header class="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <router-link
            to="/anggota/nandito"
            class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-blue-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-blue-200 hover:bg-blue-50/60 transition-colors shrink-0"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Portofolio Publik</span>
          </router-link>
          <span class="hidden sm:inline-block h-4 w-px bg-slate-200" />
          <div class="hidden sm:flex items-center gap-2 truncate">
            <span class="text-sm font-semibold text-slate-900">Admin Proyek Nandito</span>
            <BaseBadge variant="primary" size="sm">REST API</BaseBadge>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton
            variant="secondary"
            size="sm"
            :loading="loading"
            @click="fetchProjects"
          >
            Muat Ulang
          </BaseButton>
        </div>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p class="text-xs font-mono uppercase tracking-wider text-blue-600 font-semibold">
            Manajemen Konten
          </p>
          <h1 class="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Dashboard Proyek
          </h1>
          <p class="mt-1 text-sm text-slate-500">
            Kelola daftar proyek yang ditampilkan pada halaman portofolio publik Nandito.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          v-for="stat in stats"
          :key="stat.label"
          class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs"
        >
          <p class="text-xs font-medium text-slate-500">{{ stat.label }}</p>
          <p :class="['mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight', stat.accent]">
            {{ stat.value }}
          </p>
        </div>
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

      <LoadingSkeleton v-if="loading" variant="table" :count="4" />

      <ErrorState
        v-else-if="error"
        title="Gagal Memuat Data Proyek"
        :message="error"
        @retry="fetchProjects"
      />

      <EmptyState
        v-else-if="filteredProjects.length === 0"
        :title="projects.length === 0 ? 'Belum ada proyek' : 'Tidak ada hasil yang cocok'"
        :description="
          projects.length === 0
            ? 'Data proyek pada server saat ini masih kosong.'
            : 'Coba ubah kata kunci pencarian atau pilih kategori lainnya.'
        "
        :show-action="projects.length > 0"
        action-label="Reset Pencarian & Filter"
        @reset="resetFilters"
      />

      <div v-else class="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div class="hidden md:block overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th class="py-3.5 px-6">Proyek</th>
                <th class="py-3.5 px-4">Kategori</th>
                <th class="py-3.5 px-4">Periode &amp; Peran</th>
                <th class="py-3.5 px-4">Teknologi</th>
                <th class="py-3.5 px-6 text-right">Navigasi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-sm">
              <tr
                v-for="project in filteredProjects"
                :key="project.id"
                class="hover:bg-slate-50/70 transition-colors"
              >
                <td class="py-4 px-6 max-w-xs">
                  <p class="font-semibold text-slate-900 line-clamp-1">{{ project.title }}</p>
                  <p class="mt-0.5 text-xs text-slate-500 line-clamp-1">{{ project.summary }}</p>
                </td>
                <td class="py-4 px-4 whitespace-nowrap">
                  <BaseBadge :variant="badgeVariant(project.category)" size="sm">
                    {{ project.category }}
                  </BaseBadge>
                </td>
                <td class="py-4 px-4">
                  <p class="text-xs font-medium text-slate-700">{{ project.role || '-' }}</p>
                  <p class="text-[11px] font-mono text-slate-400 mt-0.5">{{ project.period || '-' }}</p>
                </td>
                <td class="py-4 px-4">
                  <div class="flex flex-wrap gap-1 max-w-[210px]">
                    <span
                      v-for="tech in (project.techStack || []).slice(0, 3)"
                      :key="tech"
                      class="px-2 py-0.5 text-[11px] font-mono bg-slate-100 text-slate-600 rounded"
                    >
                      {{ tech }}
                    </span>
                    <span
                      v-if="(project.techStack || []).length > 3"
                      class="px-1.5 py-0.5 text-[11px] font-mono text-slate-400"
                    >
                      +{{ project.techStack.length - 3 }}
                    </span>
                  </div>
                </td>
                <td class="py-4 px-6 text-right whitespace-nowrap">
                  <router-link
                    :to="`/anggota/nandito/projects/${project.id}`"
                    class="text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Lihat Detail &rarr;
                  </router-link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <ul class="md:hidden divide-y divide-slate-100">
          <li
            v-for="project in filteredProjects"
            :key="project.id"
            class="p-4 space-y-2.5"
          >
            <div class="flex items-center justify-between gap-2">
              <BaseBadge :variant="badgeVariant(project.category)" size="sm">
                {{ project.category }}
              </BaseBadge>
              <span class="text-[11px] font-mono text-slate-400">{{ project.period }}</span>
            </div>
            <p class="font-semibold text-slate-900 text-sm">{{ project.title }}</p>
            <p class="text-xs text-slate-500 line-clamp-2">{{ project.summary }}</p>
            <div class="pt-1 flex items-center justify-between">
              <span class="text-xs text-slate-500">{{ project.role }}</span>
              <router-link
                :to="`/anggota/nandito/projects/${project.id}`"
                class="text-xs font-semibold text-blue-600"
              >
                Detail &rarr;
              </router-link>
            </div>
          </li>
        </ul>
      </div>
    </main>
  </div>
</template>
