<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { getExperience, createExperience, updateExperience } from '@/api/experiences';

const props = defineProps({
  id: { type: String, default: null },
});

const router = useRouter();
const isEdit = computed(() => Boolean(props.id));
const OWNERS = ['azriel', 'alif', 'ismi', 'dito', 'alvin'];
const EXPERIENCE_TYPES = ['Magang', 'Organisasi', 'Full Time', 'Part Time', 'Contract', 'Freelance'];
const LEGACY_TYPE_MAP = {
  pekerjaan: 'Full Time',
  profesional: 'Full Time',
  proyek: 'Contract',
};

function normalizeExperienceType(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (EXPERIENCE_TYPES.includes(raw)) return raw;
  return LEGACY_TYPE_MAP[raw.toLowerCase()] || '';
}

const form = ref({
  owner: 'dito',
  role: '',
  organization: '',
  location: '',
  period: '',
  type: '',
  description: '',
  responsibilitiesText: '',
  tagsText: '',
  evidenceImagesText: '',
  current: false,
  sortOrder: 0,
});

const loading = ref(false);
const saving = ref(false);
const errorMsg = ref('');

function formatEvidenceImages(images) {
  return (Array.isArray(images) ? images : [])
    .map((image) =>
      typeof image === 'string'
        ? image
        : [image.src, image.caption].filter(Boolean).join(' | ')
    )
    .join('\n');
}

function parseEvidenceImages(text) {
  return String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [src, ...rest] = line.split('|');
      return { src: src.trim(), caption: rest.join('|').trim() };
    })
    .filter((image) => image.src);
}

function parseList(value) {
  return String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

onMounted(async () => {
  if (!isEdit.value) return;
  loading.value = true;
  errorMsg.value = '';
  try {
    const exp = await getExperience(props.id);
    form.value = {
      owner: exp.owner,
      role: exp.role || '',
      organization: exp.organization || '',
      location: exp.location || '',
      period: exp.period || '',
      type: normalizeExperienceType(exp.type),
      description: exp.description || '',
      responsibilitiesText: (exp.responsibilities || []).join('\n'),
      tagsText: (exp.tags || []).join(', '),
      evidenceImagesText: formatEvidenceImages(exp.evidenceImages),
      current: Boolean(exp.current),
      sortOrder: exp.sortOrder ?? 0,
    };
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat data experience';
  } finally {
    loading.value = false;
  }
});

async function handleSubmit() {
  errorMsg.value = '';
  if (!form.value.role.trim() || !form.value.organization.trim()) {
    errorMsg.value = 'Role dan organisasi wajib diisi.';
    return;
  }

  saving.value = true;
  try {
    const payload = {
      owner: form.value.owner,
      role: form.value.role.trim(),
      organization: form.value.organization.trim(),
      location: form.value.location.trim(),
      period: form.value.period.trim(),
      type: form.value.type.trim(),
      description: form.value.description.trim(),
      responsibilities: form.value.responsibilitiesText
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean),
      tags: parseList(form.value.tagsText),
      evidenceImages: parseEvidenceImages(form.value.evidenceImagesText),
      current: form.value.current,
      sortOrder: Number(form.value.sortOrder) || 0,
    };

    if (isEdit.value) {
      await updateExperience(props.id, payload);
    } else {
      await createExperience(payload);
    }
    router.push({ name: 'admin-experiences' });
  } catch (err) {
    errorMsg.value = err.message || 'Gagal menyimpan experience';
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <section class="form-wrap">
    <div class="header">
      <div>
        <p class="eyebrow">Manajemen Data</p>
        <h1>{{ isEdit ? 'Edit Experience' : 'Tambah Experience Baru' }}</h1>
      </div>
      <BaseButton :to="{ name: 'admin-experiences' }" variant="ghost" size="sm">
        ← Kembali
      </BaseButton>
    </div>

    <LoadingSkeleton v-if="loading" variant="detail" label="Memuat experience..." />

    <ErrorState
      v-else-if="errorMsg && isEdit && !form.role"
      title="Gagal memuat experience"
      :message="errorMsg"
      :retrying="loading"
      @retry="() => $router.go(0)"
    />

    <form v-else class="form-grid" @submit.prevent="handleSubmit">
      <p v-if="errorMsg" class="form-error">{{ errorMsg }}</p>

      <label>
        Pemilik *
        <select v-model="form.owner" required>
          <option v-for="o in OWNERS" :key="o" :value="o">{{ o.toUpperCase() }}</option>
        </select>
      </label>

      <label>
        Role / Posisi *
        <input v-model="form.role" type="text" placeholder="Web Developer" required />
      </label>

      <label>
        Organisasi / Perusahaan *
        <input v-model="form.organization" type="text" placeholder="PT Contoh Indonesia" required />
      </label>

      <label>
        Lokasi
        <input v-model="form.location" type="text" placeholder="Jakarta" />
      </label>

      <label>
        Periode
        <input v-model="form.period" type="text" placeholder="Januari 2025 – Sekarang" />
      </label>

      <label>
        Tipe
        <select v-model="form.type">
          <option value="">Pilih tipe (opsional)</option>
          <option v-for="type in EXPERIENCE_TYPES" :key="type" :value="type">
            {{ type }}
          </option>
        </select>
      </label>

      <label>
        Urutan Tampil
        <input v-model.number="form.sortOrder" type="number" step="1" />
      </label>

      <label class="checkbox-field">
        <span>Masih berlangsung</span>
        <input v-model="form.current" type="checkbox" />
      </label>

      <label class="full">
        Deskripsi
        <textarea v-model="form.description" rows="3" />
      </label>

      <label class="full">
        Tanggung Jawab (1 item per baris)
        <textarea v-model="form.responsibilitiesText" rows="4" />
      </label>

      <label class="full">
        Tags (pisah koma)
        <input v-model="form.tagsText" type="text" placeholder="IT Project Administration, MOM" />
      </label>

      <label class="full">
        Evidence Images (1 per baris, format: URL | caption)
        <textarea
          v-model="form.evidenceImagesText"
          rows="3"
          placeholder="/assets/evidence/foto.jpg | Dokumentasi rapat"
        />
      </label>

      <div class="full form-actions">
        <BaseButton :to="{ name: 'admin-experiences' }" variant="secondary" size="sm">
          Batal
        </BaseButton>
        <BaseButton type="submit" variant="primary" size="sm" :loading="saving">
          {{ saving ? 'Menyimpan...' : 'Simpan Experience' }}
        </BaseButton>
      </div>
    </form>
  </section>
</template>

<style scoped>
.form-wrap {
  max-width: none;
  width: 100%;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 20px;
}
.eyebrow {
  margin: 0 0 4px;
  font-size: 0.72rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #38bdf8;
}
.header h1 {
  margin: 0;
  font-size: 1.5rem;
}
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  background: #1e293b;
  border: 1px solid #334155;
  padding: 28px;
  border-radius: 10px;
}
.full {
  grid-column: 1 / -1;
}
label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.85rem;
  color: #cbd5e1;
}
label.checkbox-field {
  flex-direction: row;
  align-items: center;
  gap: 10px;
  padding-top: 24px;
}
input,
select,
textarea {
  width: 100%;
  min-width: 0;
  padding: 9px 10px;
  background: #0f172a;
  color: #fff;
  border: 1px solid #475569;
  border-radius: 6px;
  font-family: inherit;
}
input[type='checkbox'] {
  width: 18px;
  height: 18px;
  padding: 0;
}
.form-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
}
.form-error {
  grid-column: 1 / -1;
  margin: 0;
  padding: 10px 12px;
  background: rgba(239, 68, 68, 0.14);
  border: 1px solid rgba(239, 68, 68, 0.45);
  border-radius: 8px;
  color: #fca5a5;
  font-size: 0.85rem;
}
@media (max-width: 640px) {
  .header h1 {
    font-size: 1.3rem;
  }
  .form-grid {
    grid-template-columns: 1fr;
    padding: 16px;
  }
  label.checkbox-field {
    padding-top: 0;
  }
}
</style>
