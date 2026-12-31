<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { getSkill, createSkill, updateSkill } from '@/api/skills';

const props = defineProps({
  id: { type: String, default: null },
});

const router = useRouter();
const isEdit = computed(() => Boolean(props.id));
const OWNERS = ['azriel', 'alif', 'ismi', 'dito', 'alvin'];
const CATEGORY_SUGGESTIONS = ['Technical', 'Soft', 'Core & Soft Skills', 'Domain & Technical Skills'];
const SKILL_LEVELS = [
  { value: 'Beginner', label: 'Beginner (Pemula)' },
  { value: 'Intermediate', label: 'Intermediate (Menengah)' },
  { value: 'Advanced', label: 'Advanced (Mahir)' },
  { value: 'Expert', label: 'Expert (Ahli)' },
];
const LEGACY_LEVEL_MAP = {
  pemula: 'Beginner',
  dasar: 'Beginner',
  beginner: 'Beginner',
  menengah: 'Intermediate',
  sedang: 'Intermediate',
  intermediate: 'Intermediate',
  mahir: 'Advanced',
  advanced: 'Advanced',
  strong: 'Advanced',
  kuat: 'Advanced',
  experienced: 'Advanced',
  berpengalaman: 'Advanced',
  ahli: 'Expert',
  expert: 'Expert',
};

function normalizeSkillLevel(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (SKILL_LEVELS.some((option) => option.value === raw)) return raw;
  return LEGACY_LEVEL_MAP[raw.toLowerCase()] || '';
}

const form = ref({
  owner: 'dito',
  name: '',
  category: 'Technical',
  level: '',
  sortOrder: 0,
});

const loading = ref(false);
const saving = ref(false);
const errorMsg = ref('');

onMounted(async () => {
  if (!isEdit.value) return;
  loading.value = true;
  errorMsg.value = '';
  try {
    const skill = await getSkill(props.id);
    form.value = {
      owner: skill.owner,
      name: skill.name || '',
      category: skill.category || 'Technical',
      level: normalizeSkillLevel(skill.level),
      sortOrder: skill.sortOrder ?? 0,
    };
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat data skill';
  } finally {
    loading.value = false;
  }
});

async function handleSubmit() {
  errorMsg.value = '';
  if (!form.value.name.trim()) {
    errorMsg.value = 'Nama skill wajib diisi.';
    return;
  }

  saving.value = true;
  try {
    const payload = {
      owner: form.value.owner,
      name: form.value.name.trim(),
      category: form.value.category.trim() || 'Technical',
      level: form.value.level.trim(),
      sortOrder: Number(form.value.sortOrder) || 0,
    };

    if (isEdit.value) {
      await updateSkill(props.id, payload);
    } else {
      await createSkill(payload);
    }
    router.push({ name: 'admin-skills' });
  } catch (err) {
    errorMsg.value = err.message || 'Gagal menyimpan skill';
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
        <h1>{{ isEdit ? 'Edit Skill' : 'Tambah Skill Baru' }}</h1>
      </div>
      <BaseButton :to="{ name: 'admin-skills' }" variant="ghost" size="sm">
        ← Kembali
      </BaseButton>
    </div>

    <LoadingSkeleton v-if="loading" variant="detail" label="Memuat skill..." />

    <ErrorState
      v-else-if="errorMsg && isEdit && !form.name"
      title="Gagal memuat skill"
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
        Nama Skill *
        <input v-model="form.name" type="text" placeholder="Node.js" required />
      </label>

      <label>
        Kategori *
        <input
          v-model="form.category"
          type="text"
          list="skill-categories"
          placeholder="Technical"
          required
        />
        <datalist id="skill-categories">
          <option v-for="cat in CATEGORY_SUGGESTIONS" :key="cat" :value="cat" />
        </datalist>
      </label>

      <label>
        Level
        <select v-model="form.level">
          <option value="">Pilih level (opsional)</option>
          <option v-for="option in SKILL_LEVELS" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </label>

      <label>
        Urutan Tampil
        <input v-model.number="form.sortOrder" type="number" step="1" />
      </label>

      <div class="full form-actions">
        <BaseButton :to="{ name: 'admin-skills' }" variant="secondary" size="sm">
          Batal
        </BaseButton>
        <BaseButton type="submit" variant="primary" size="sm" :loading="saving">
          {{ saving ? 'Menyimpan...' : 'Simpan Skill' }}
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
input,
select {
  width: 100%;
  min-width: 0;
  padding: 9px 10px;
  background: #0f172a;
  color: #fff;
  border: 1px solid #475569;
  border-radius: 6px;
  font-family: inherit;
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
}
</style>
