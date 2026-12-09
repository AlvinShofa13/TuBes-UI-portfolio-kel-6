<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { getProject, createProject, updateProject } from '@/api/projects';

const props = defineProps({
  id: { type: String, default: null },
});

const router = useRouter();
const isEdit = computed(() => Boolean(props.id));
const OWNERS = ['azriel', 'alif', 'ismi', 'dito', 'alvin'];

const form = ref({
  owner: 'dito',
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
  imageUrl: '',
  repoUrl: '',
  demoUrl: '',
});

const loading = ref(false);
const errorMsg = ref('');

onMounted(async () => {
  if (!isEdit.value) return;
  loading.value = true;
  try {
    const p = await getProject(props.id);
    form.value = {
      owner: p.owner,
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
      imageUrl: p.imageUrl || '',
      repoUrl: p.repoUrl || '',
      demoUrl: p.demoUrl || '',
    };
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat data project';
  } finally {
    loading.value = false;
  }
});

async function handleSubmit() {
  errorMsg.value = '';
  loading.value = true;
  try {
    const payload = {
      owner: form.value.owner,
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
      imageUrl: form.value.imageUrl,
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
    loading.value = false;
  }
}
</script>

<template>
  <section class="form-wrap">
    <h1>{{ isEdit ? 'Edit Project' : 'Tambah Project Baru' }}</h1>
    <p v-if="errorMsg" class="error">{{ errorMsg }}</p>

    <form class="form-grid" @submit.prevent="handleSubmit">
      <label>
        Pemilik Project *
        <select v-model="form.owner" required>
          <option v-for="o in OWNERS" :key="o" :value="o">{{ o.toUpperCase() }}</option>
        </select>
      </label>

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

      <label>
        Image URL
        <input v-model="form.imageUrl" type="url" />
      </label>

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
        <button type="submit" :disabled="loading">
          {{ loading ? 'Menyimpan...' : 'Simpan Project' }}
        </button>
      </div>
    </form>
  </section>
</template>

<style scoped>
.form-wrap {
  max-width: 820px;
}
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
  background: #1e293b;
  padding: 24px;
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
}
input, select, textarea {
  padding: 9px 10px;
  background: #0f172a;
  color: #fff;
  border: 1px solid #475569;
  border-radius: 6px;
  font-family: inherit;
}
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
}
button {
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
</style>
