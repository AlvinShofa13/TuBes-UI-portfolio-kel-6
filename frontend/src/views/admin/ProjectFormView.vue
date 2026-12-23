<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { getProject, createProject, updateProject } from '@/api/projects';
import ProjectPhotoUploader from '@/components/ProjectPhotoUploader.vue';

const props = defineProps({
  id: { type: String, default: null },
});

const router = useRouter();
const isEdit = computed(() => Boolean(props.id));
const OWNERS = ['azriel', 'alif', 'ismi', 'dito', 'alvin'];

const form = ref({
  owner: 'dito',
  collaborators: [],
  title: '',
  category: '',
  period: '',
  role: '',
  summary: '',
  background: '',
  objective: '',
  featuresText: '',
  techStackText: '',
  contribution: '',
  visualLabel: '',
  images: [],
  repoUrl: '',
  demoUrl: '',
});

const loading = ref(false);
const saving = ref(false);
const errorMsg = ref('');

const selectedOwners = computed(() => {
  const list = [form.value.owner, ...(form.value.collaborators || [])].filter(Boolean);
  return [...new Set(list)];
});

onMounted(async () => {
  if (!isEdit.value) return;
  loading.value = true;
  try {
    const p = await getProject(props.id);
    const owners = Array.isArray(p.owners) && p.owners.length ? p.owners : [p.owner];
    form.value = {
      owner: p.owner || owners[0],
      collaborators: owners.filter((o) => o !== p.owner),
      title: p.title || '',
      category: p.category || '',
      period: p.period || '',
      role: p.role || '',
      summary: p.summary || '',
      background: p.background || '',
      objective: p.objective || '',
      featuresText: (p.features || []).join('\n'),
      techStackText: (p.techStack || []).join(', '),
      contribution: p.contribution || '',
      visualLabel: p.visualLabel || '',
      images: Array.isArray(p.images) && p.images.length ? p.images : (p.imageUrl ? [p.imageUrl] : []),
      repoUrl: p.repoUrl || '',
      demoUrl: p.demoUrl || '',
    };
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat data project';
  } finally {
    loading.value = false;
  }
});

function handlePrimaryChange() {
  form.value.collaborators = (form.value.collaborators || []).filter(
    (owner) => owner !== form.value.owner
  );
}

async function handleSubmit() {
  errorMsg.value = '';
  if (form.value.images.length > 5) {
    errorMsg.value = 'Maksimal 5 foto per project';
    return;
  }
  saving.value = true;
  try {
    const payload = {
      owner: form.value.owner,
      owners: selectedOwners.value,
      title: form.value.title,
      category: form.value.category,
      period: form.value.period,
      role: form.value.role,
      summary: form.value.summary,
      background: form.value.background,
      objective: form.value.objective,
      features: form.value.featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
      techStack: form.value.techStackText.split(',').map((s) => s.trim()).filter(Boolean),
      contribution: form.value.contribution,
      visualLabel: form.value.visualLabel,
      images: form.value.images,
      imageUrl: form.value.images[0] || '',
      repoUrl: form.value.repoUrl,
      demoUrl: form.value.demoUrl,
    };

    if (isEdit.value) {
      await updateProject(props.id, payload);
    } else {
      await createProject(payload);
    }
    router.push({ name: 'admin-projects' });
  } catch (err) {
    errorMsg.value = err.message || 'Gagal menyimpan project';
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <section class="form-wrap">
    <h1>{{ isEdit ? 'Edit Project' : 'Tambah Project Baru' }}</h1>
    <p v-if="errorMsg" class="error" role="alert">{{ errorMsg }}</p>

    <form class="form-grid" @submit.prevent="handleSubmit">
      <label>
        Pemilik Project *
        <select v-model="form.owner" required @change="handlePrimaryChange">
          <option v-for="o in OWNERS" :key="o" :value="o">{{ o.toUpperCase() }}</option>
        </select>
      </label>

      <div class="field-group">
        <span class="field-label">Anggota Kolaborator (bisa lebih dari satu)</span>
        <div class="checkbox-list">
          <label v-for="o in OWNERS" :key="o" class="checkbox-item">
            <input
              v-model="form.collaborators"
              type="checkbox"
              :value="o"
              :disabled="o === form.owner"
            />
            <span>{{ o.toUpperCase() }}</span>
          </label>
        </div>
        <p class="field-hint">Anggota terpilih: {{ selectedOwners.map((o) => o.toUpperCase()).join(', ') }}</p>
      </div>

      <label>
        Judul Project *
        <input v-model="form.title" type="text" required />
      </label>

      <label>
        Kategori *
        <input v-model="form.category" type="text" placeholder="Web Development" required />
      </label>

      <label>
        Periode
        <input v-model="form.period" type="text" placeholder="Januari 2025 – Juli 2025" />
      </label>

      <label>
        Peran / Role
        <input v-model="form.role" type="text" placeholder="Web Developer" />
      </label>

      <label>
        Tech Stack (pisah koma)
        <input v-model="form.techStackText" type="text" placeholder="Vue, Express, MySQL" />
      </label>

      <label class="full">
        Ringkasan (Summary) *
        <textarea v-model="form.summary" rows="2" required />
      </label>

      <label class="full">
        Latar Belakang (Background)
        <textarea v-model="form.background" rows="2" />
      </label>

      <label class="full">
        Tujuan (Objective)
        <textarea v-model="form.objective" rows="2" />
      </label>

      <label class="full">
        Fitur Utama (1 fitur per baris)
        <textarea v-model="form.featuresText" rows="4" />
      </label>

      <label class="full">
        Kontribusi
        <textarea v-model="form.contribution" rows="2" />
      </label>

      <label>
        Label Visual
        <input v-model="form.visualLabel" type="text" />
      </label>

      <div class="full">
        <ProjectPhotoUploader v-model="form.images" :max="5" />
      </div>

      <label>
        Repo URL
        <input v-model="form.repoUrl" type="url" />
      </label>

      <label>
        Demo URL
        <input v-model="form.demoUrl" type="url" />
      </label>

      <div class="full form-actions">
        <RouterLink :to="{ name: 'admin-projects' }" class="btn-secondary">Batal</RouterLink>
        <button type="submit" :disabled="loading || saving">
          {{ loading || saving ? 'Menyimpan...' : 'Simpan Project' }}
        </button>
      </div>
    </form>
  </section>
</template>

<style scoped>
.form-wrap {
  max-width: none;
  width: 100%;
}
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  background: #1e293b;
  padding: 28px;
  border-radius: 10px;
}
.form-wrap h1 {
  margin: 0 0 16px;
  font-size: 1.5rem;
}
.full {
  grid-column: 1 / -1;
}
label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.85rem;
}
input, select, textarea {
  width: 100%;
  min-width: 0;
  padding: 9px 10px;
  background: #0f172a;
  color: #fff;
  border: 1px solid #475569;
  border-radius: 6px;
  font-family: inherit;
}
.field-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.85rem;
}
.field-label {
  font-weight: 500;
}
.checkbox-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  padding: 8px 10px;
  background: #0f172a;
  border: 1px solid #475569;
  border-radius: 6px;
}
.checkbox-item {
  flex-direction: row;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  cursor: pointer;
}
.checkbox-item input {
  width: auto;
  padding: 0;
  accent-color: #3b82f6;
}
.field-hint {
  margin: 0;
  font-size: 0.75rem;
  color: #94a3b8;
}
.form-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
}
button[type='submit'] {
  padding: 10px 18px;
  background: #3b82f6;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
}
.btn-secondary {
  padding: 10px 16px;
  background: #334155;
  color: #fff;
  text-decoration: none;
  border-radius: 6px;
}
.error {
  color: #fca5a5;
}
@media (max-width: 640px) {
  .form-wrap h1 {
    font-size: 1.3rem;
  }
  .form-grid {
    grid-template-columns: 1fr;
    padding: 16px;
  }
}
</style>
