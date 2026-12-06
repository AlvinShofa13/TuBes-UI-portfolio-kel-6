<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useDitoProjects } from '@/features/dito/composables/useDitoProjects';
import BaseBadge from '@/features/dito/components/ui/BaseBadge.vue';
import BaseButton from '@/features/dito/components/ui/BaseButton.vue';
import BaseModal from '@/features/dito/components/ui/BaseModal.vue';
import BaseToast from '@/features/dito/components/ui/BaseToast.vue';
import ProjectFilterBar from '@/features/dito/components/projects/ProjectFilterBar.vue';
import ProjectFormModal from '@/features/dito/components/admin/ProjectFormModal.vue';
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
  addProject,
  editProject,
  removeProject,
} = useDitoProjects();

const formModalOpen = ref(false);
const editingProject = ref(null);
const saving = ref(false);

const deleteTarget = ref(null);
const deleting = ref(false);

const toast = reactive({
  show: false,
  type: 'success',
  message: '',
});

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

function showToast(message, type = 'success') {
  toast.type = type;
  toast.message = message;
  toast.show = true;
}

function openCreateModal() {
  editingProject.value = null;
  formModalOpen.value = true;
}

function openEditModal(project) {
  editingProject.value = { ...project };
  formModalOpen.value = true;
}

async function handleSaveProject(payload) {
  saving.value = true;
  try {
    if (editingProject.value?.id) {
      await editProject(editingProject.value.id, payload);
      showToast('Perubahan proyek berhasil disimpan.');
    } else {
      await addProject(payload);
      showToast('Proyek baru berhasil ditambahkan.');
    }
    formModalOpen.value = false;
    editingProject.value = null;
  } catch (err) {
    showToast(err?.message || 'Gagal menyimpan data proyek.', 'error');
  } finally {
    saving.value = false;
  }
}

function askDeleteProject(project) {
  deleteTarget.value = project;
}

async function confirmDeleteProject() {
  if (!deleteTarget.value) return;
  deleting.value = true;
  try {
    const removedTitle = deleteTarget.value.title;
    await removeProject(deleteTarget.value.id);
    deleteTarget.value = null;
    showToast(`Proyek "${removedTitle}" berhasil dihapus.`);
  } catch (err) {
    showToast(err?.message || 'Gagal menghapus proyek.', 'error');
  } finally {
    deleting.value = false;
  }
}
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
            <BaseBadge variant="primary" size="sm">CRUD API</BaseBadge>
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
          <BaseButton variant="primary" size="sm" @click="openCreateModal">
            + Tambah Proyek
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
            Tambah, perbarui, atau hapus proyek yang ditampilkan pada halaman portofolio publik Nandito.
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
            ? 'Mulai tambahkan proyek pertama Anda untuk ditampilkan pada halaman portofolio.'
            : 'Coba ubah kata kunci pencarian atau pilih kategori lainnya.'
        "
        :action-label="projects.length === 0 ? '+ Tambah Proyek Pertama' : 'Reset Pencarian & Filter'"
        @reset="projects.length === 0 ? openCreateModal() : resetFilters()"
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
                <th class="py-3.5 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-sm">
              <tr
                v-for="project in filteredProjects"
                :key="project.id"
                class="hover:bg-slate-50/70 transition-colors"
              >
                <td class="py-4 px-6 max-w-xs">
                  <router-link
                    :to="`/anggota/nandito/projects/${project.id}`"
                    class="font-semibold text-slate-900 hover:text-blue-600 line-clamp-1"
                  >
                    {{ project.title }}
                  </router-link>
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
                  <div class="flex flex-wrap gap-1 max-w-[200px]">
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
                  <div class="inline-flex items-center justify-end gap-1.5">
                    <router-link
                      :to="`/anggota/nandito/projects/${project.id}`"
                      class="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                    >
                      Detail
                    </router-link>
                    <button
                      type="button"
                      class="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                      @click="openEditModal(project)"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      class="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      @click="askDeleteProject(project)"
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <ul class="md:hidden divide-y divide-slate-100">
          <li
            v-for="project in filteredProjects"
            :key="project.id"
            class="p-4 space-y-3"
          >
            <div class="flex items-center justify-between gap-2">
              <BaseBadge :variant="badgeVariant(project.category)" size="sm">
                {{ project.category }}
              </BaseBadge>
              <span class="text-[11px] font-mono text-slate-400">{{ project.period }}</span>
            </div>
            <div>
              <p class="font-semibold text-slate-900 text-sm">{{ project.title }}</p>
              <p class="mt-0.5 text-xs text-slate-500 line-clamp-2">{{ project.summary }}</p>
            </div>
            <div class="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <router-link
                :to="`/anggota/nandito/projects/${project.id}`"
                class="text-xs font-medium text-slate-600 hover:text-blue-600"
              >
                Lihat Detail &rarr;
              </router-link>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  class="px-2.5 py-1 rounded-lg text-xs font-semibold text-blue-600 bg-blue-50 cursor-pointer"
                  @click="openEditModal(project)"
                >
                  Edit
                </button>
                <button
                  type="button"
                  class="px-2.5 py-1 rounded-lg text-xs font-semibold text-red-600 bg-red-50 cursor-pointer"
                  @click="askDeleteProject(project)"
                >
                  Hapus
                </button>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </main>

    <ProjectFormModal
      :open="formModalOpen"
      :initial-data="editingProject"
      :saving="saving"
      @close="formModalOpen = false"
      @submit="handleSaveProject"
    />

    <BaseModal
      :open="Boolean(deleteTarget)"
      title="Hapus Proyek?"
      description="Tindakan ini akan menghapus proyek dari daftar showcase publik."
      max-width="sm"
      :close-on-backdrop="!deleting"
      @close="!deleting && (deleteTarget = null)"
    >
      <p class="text-sm text-slate-600 leading-relaxed">
        Apakah Anda yakin ingin menghapus proyek
        <strong class="text-slate-900 font-semibold">"{{ deleteTarget?.title }}"</strong>?
      </p>

      <template #footer>
        <BaseButton
          variant="secondary"
          size="sm"
          :disabled="deleting"
          @click="deleteTarget = null"
        >
          Batal
        </BaseButton>
        <BaseButton
          variant="danger"
          size="sm"
          :loading="deleting"
          @click="confirmDeleteProject"
        >
          {{ deleting ? 'Menghapus...' : 'Ya, Hapus' }}
        </BaseButton>
      </template>
    </BaseModal>

    <BaseToast
      :show="toast.show"
      :type="toast.type"
      :message="toast.message"
      @close="toast.show = false"
    />
  </div>
</template>
