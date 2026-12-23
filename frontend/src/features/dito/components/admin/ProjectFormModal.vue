<script setup>
import { reactive, computed, watch } from 'vue';
import ProjectPhotoUploader from '@/components/ProjectPhotoUploader.vue';

const OWNERS = ['azriel', 'alif', 'ismi', 'dito', 'alvin'];

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  initialData: {
    type: Object,
    default: null,
  },
  saving: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close', 'submit']);

const categoryOptions = [
  'Web Development',
  'Game Development',
  'Technical Writing',
];

const form = reactive({
  title: '',
  category: 'Web Development',
  period: '',
  role: '',
  summary: '',
  techStackText: '',
  background: '',
  objective: '',
  featuresText: '',
  contribution: '',
  visualLabel: '',
  images: [],
  collaborators: [],
  demoUrl: '',
  repoUrl: '',
});

const touched = reactive({
  title: false,
  category: false,
  summary: false,
  images: false,
  demoUrl: false,
  repoUrl: false,
});

const isEdit = computed(() => Boolean(props.initialData?.id));

function resetTouched() {
  Object.keys(touched).forEach((key) => {
    touched[key] = false;
  });
}

function populateForm(data) {
  form.title = data?.title || '';
  form.category = data?.category || 'Web Development';
  form.period = data?.period || '';
  form.role = data?.role || '';
  form.summary = data?.summary || '';
  form.techStackText = Array.isArray(data?.techStack) ? data.techStack.join(', ') : '';
  form.background = data?.background || '';
  form.objective = data?.objective || '';
  form.featuresText = Array.isArray(data?.features) ? data.features.join('\n') : '';
  form.contribution = data?.contribution || '';
  form.visualLabel = data?.visualLabel || '';
  form.images = Array.isArray(data?.images) && data.images.length
    ? [...data.images]
    : (data?.imageUrl ? [data.imageUrl] : []);
  form.collaborators = Array.isArray(data?.owners)
    ? data.owners.filter((owner) => owner !== 'dito')
    : [];
  form.demoUrl = data?.demoUrl || '';
  form.repoUrl = data?.repoUrl || '';
  resetTouched();
}

watch(
  () => [props.open, props.initialData],
  ([isOpen]) => {
    if (isOpen) {
      populateForm(props.initialData);
    }
  },
  { immediate: true }
);

function isValidOptionalUrl(val) {
  const trimmed = val.trim();
  if (!trimmed) return true;
  return /^https?:\/\/.+/i.test(trimmed) || trimmed.startsWith('/');
}

const errors = computed(() => ({
  title:
    form.title.trim().length < 3
      ? 'Judul proyek minimal 3 karakter.'
      : '',
  category: !form.category.trim()
    ? 'Kategori wajib dipilih.'
    : '',
  summary:
    form.summary.trim().length < 10
      ? 'Ringkasan proyek minimal 10 karakter.'
      : '',
  images:
    form.images.length > 5
      ? 'Maksimal 5 foto per project.'
      : '',
  demoUrl: !isValidOptionalUrl(form.demoUrl)
    ? 'Gunakan URL lengkap diawali http:// atau https://'
    : '',
  repoUrl: !isValidOptionalUrl(form.repoUrl)
    ? 'Gunakan URL lengkap diawali http:// atau https://'
    : '',
}));

const isFormValid = computed(() => Object.values(errors.value).every((msg) => !msg));

function fieldClass(name) {
  const invalid = touched[name] && errors.value[name];
  return [
    'w-full rounded-xl border px-3.5 py-2 text-sm text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors',
    invalid
      ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
      : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100',
  ];
}

function handleSubmit() {
  Object.keys(touched).forEach((key) => {
    touched[key] = true;
  });

  if (!isFormValid.value) return;

  const techStack = form.techStackText
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  const features = form.featuresText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  emit('submit', {
    title: form.title.trim(),
    category: form.category.trim(),
    period: form.period.trim(),
    role: form.role.trim(),
    summary: form.summary.trim(),
    techStack,
    background: form.background.trim(),
    objective: form.objective.trim(),
    features,
    contribution: form.contribution.trim(),
    visualLabel: form.visualLabel.trim() || 'Dokumentasi Visual Proyek',
    images: [...form.images],
    imageUrl: form.images[0] || '',
    owners: ['dito', ...form.collaborators].filter((v, i, arr) => arr.indexOf(v) === i),
    demoUrl: form.demoUrl.trim(),
    repoUrl: form.repoUrl.trim(),
  });
}

function handleClose() {
  if (props.saving) return;
  emit('close');
}
</script>

<template>
  <BaseModal
    :open="open"
    :title="isEdit ? 'Edit Data Proyek' : 'Tambah Proyek Baru'"
    :description="isEdit ? 'Perbarui informasi studi kasus proyek Anda.' : 'Isi detail proyek untuk ditampilkan di halaman portofolio.'"
    max-width="full"
    :close-on-backdrop="!saving"
    @close="handleClose"
  >
    <form id="dito-project-form" novalidate class="space-y-4" @submit.prevent="handleSubmit">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="sm:col-span-2">
          <label for="pf-title" class="block text-xs font-semibold text-slate-700 mb-1">
            Judul Proyek <span class="text-red-500">*</span>
          </label>
          <input
            id="pf-title"
            v-model="form.title"
            type="text"
            placeholder="Contoh: Web Profile & Admin System — WAMEN HAM"
            :class="fieldClass('title')"
            @blur="touched.title = true"
          />
          <p v-if="touched.title && errors.title" class="mt-1 text-xs text-red-600">
            {{ errors.title }}
          </p>
        </div>

        <div>
          <label for="pf-category" class="block text-xs font-semibold text-slate-700 mb-1">
            Kategori <span class="text-red-500">*</span>
          </label>
          <select
            id="pf-category"
            v-model="form.category"
            :class="fieldClass('category')"
            @blur="touched.category = true"
          >
            <option v-for="cat in categoryOptions" :key="cat" :value="cat">
              {{ cat }}
            </option>
          </select>
        </div>

        <div>
          <label for="pf-period" class="block text-xs font-semibold text-slate-700 mb-1">
            Periode Pengerjaan
          </label>
          <input
            id="pf-period"
            v-model="form.period"
            type="text"
            placeholder="Contoh: Januari 2025 – Juli 2025"
            :class="fieldClass('period')"
          />
        </div>

        <div>
          <label for="pf-role" class="block text-xs font-semibold text-slate-700 mb-1">
            Peran di Proyek
          </label>
          <input
            id="pf-role"
            v-model="form.role"
            type="text"
            placeholder="Contoh: Web Developer"
            :class="fieldClass('role')"
          />
        </div>

        <div>
          <label for="pf-tech" class="block text-xs font-semibold text-slate-700 mb-1">
            Teknologi (pisahkan dengan koma)
          </label>
          <input
            id="pf-tech"
            v-model="form.techStackText"
            type="text"
            placeholder="Laravel, PHP, MySQL, Tailwind CSS"
            :class="fieldClass('techStackText')"
          />
        </div>
      </div>

      <div>
        <label for="pf-summary" class="block text-xs font-semibold text-slate-700 mb-1">
          Ringkasan Singkat <span class="text-red-500">*</span>
        </label>
        <textarea
          id="pf-summary"
          v-model="form.summary"
          rows="2"
          placeholder="Deskripsi singkat yang tampil di kartu Showcase..."
          :class="fieldClass('summary')"
          @blur="touched.summary = true"
        />
        <p v-if="touched.summary && errors.summary" class="mt-1 text-xs text-red-600">
          {{ errors.summary }}
        </p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
        <div>
          <label for="pf-bg" class="block text-xs font-semibold text-slate-700 mb-1">
            Latar Belakang
          </label>
          <textarea
            id="pf-bg"
            v-model="form.background"
            rows="3"
            placeholder="Konteks kebutuhan proyek..."
            :class="fieldClass('background')"
          />
        </div>

        <div>
          <label for="pf-obj" class="block text-xs font-semibold text-slate-700 mb-1">
            Tujuan Proyek
          </label>
          <textarea
            id="pf-obj"
            v-model="form.objective"
            rows="3"
            placeholder="Target utama yang ingin dicapai..."
            :class="fieldClass('objective')"
          />
        </div>
      </div>

      <div>
        <label for="pf-features" class="block text-xs font-semibold text-slate-700 mb-1">
          Fitur Utama (satu poin per baris)
        </label>
        <textarea
          id="pf-features"
          v-model="form.featuresText"
          rows="3"
          placeholder="Halaman publik responsif&#10;Dashboard admin dinamis"
          :class="fieldClass('featuresText')"
        />
      </div>

      <div>
        <label for="pf-contrib" class="block text-xs font-semibold text-slate-700 mb-1">
          Kontribusi Saya
        </label>
        <textarea
          id="pf-contrib"
          v-model="form.contribution"
          rows="2"
          placeholder="Bagian yang Anda kerjakan secara langsung..."
          :class="fieldClass('contribution')"
        />
      </div>

      <div class="pt-2 border-t border-slate-100 space-y-3">
        <span class="block text-xs font-semibold text-slate-700">
          Kolaborator Project (opsional, bisa lebih dari satu)
        </span>
        <div class="flex flex-wrap gap-3">
          <label
            v-for="owner in OWNERS"
            :key="owner"
            class="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700"
          >
            <input
              v-model="form.collaborators"
              type="checkbox"
              :value="owner"
              :disabled="owner === 'dito'"
              class="accent-blue-600"
            />
            {{ owner.toUpperCase() }}
          </label>
        </div>
      </div>

      <div class="pt-2 border-t border-slate-100">
        <ProjectPhotoUploader v-model="form.images" :max="5" />
        <p v-if="touched.images && errors.images" class="mt-1 text-xs text-red-600">
          {{ errors.images }}
        </p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
        <div>
          <label for="pf-visual-label" class="block text-xs font-semibold text-slate-700 mb-1">
            Label Dokumentasi Visual
          </label>
          <input
            id="pf-visual-label"
            v-model="form.visualLabel"
            type="text"
            placeholder="Keterangan pratinjau proyek"
            :class="fieldClass('visualLabel')"
          />
        </div>

        <div>
          <label for="pf-demo" class="block text-xs font-semibold text-slate-700 mb-1">
            URL Live Demo (opsional)
          </label>
          <input
            id="pf-demo"
            v-model="form.demoUrl"
            type="url"
            placeholder="https://..."
            :class="fieldClass('demoUrl')"
            @blur="touched.demoUrl = true"
          />
          <p v-if="touched.demoUrl && errors.demoUrl" class="mt-1 text-xs text-red-600">
            {{ errors.demoUrl }}
          </p>
        </div>

        <div>
          <label for="pf-repo" class="block text-xs font-semibold text-slate-700 mb-1">
            URL Repositori (opsional)
          </label>
          <input
            id="pf-repo"
            v-model="form.repoUrl"
            type="url"
            placeholder="https://github.com/..."
            :class="fieldClass('repoUrl')"
            @blur="touched.repoUrl = true"
          />
          <p v-if="touched.repoUrl && errors.repoUrl" class="mt-1 text-xs text-red-600">
            {{ errors.repoUrl }}
          </p>
        </div>
      </div>
    </form>

    <template #footer>
      <BaseButton variant="secondary" :disabled="saving" @click="handleClose">
        Batal
      </BaseButton>
      <BaseButton type="submit" form="dito-project-form" variant="primary" :loading="saving">
        {{ saving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Tambah Proyek' }}
      </BaseButton>
    </template>
  </BaseModal>
</template>
