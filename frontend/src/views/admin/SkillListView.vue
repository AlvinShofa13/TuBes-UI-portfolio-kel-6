<script setup>
import { ref, reactive, onMounted } from 'vue';
import { getSkills, deleteSkill } from '@/api/skills';

const OWNERS = ['azriel', 'alif', 'ismi', 'dito', 'alvin'];

const skills = ref([]);
const selectedOwner = ref('');
const loading = ref(true);
const errorMsg = ref('');
const deletingId = ref(null);

const toast = reactive({ show: false, type: 'success', message: '' });

function showToast(message, type = 'success') {
  toast.type = type;
  toast.message = message;
  toast.show = true;
}

async function loadSkills() {
  loading.value = true;
  errorMsg.value = '';
  try {
    skills.value = await getSkills(selectedOwner.value || undefined);
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat skill';
  } finally {
    loading.value = false;
  }
}

async function handleDelete(skill) {
  if (!confirm(`Hapus skill "${skill.name}"?`)) return;
  deletingId.value = skill.id;
  try {
    await deleteSkill(skill.id);
    skills.value = skills.value.filter((item) => item.id !== skill.id);
    showToast('Skill berhasil dihapus.');
  } catch (err) {
    showToast(err.message || 'Gagal menghapus skill', 'error');
  } finally {
    deletingId.value = null;
  }
}

onMounted(loadSkills);
</script>

<template>
  <section class="admin-page">
    <div class="header">
      <div>
        <p class="eyebrow">Manajemen Data</p>
        <h1>Daftar Skill Anggota</h1>
      </div>
      <div class="actions">
        <select v-model="selectedOwner" aria-label="Filter pemilik" @change="loadSkills">
          <option value="">Semua Anggota</option>
          <option v-for="o in OWNERS" :key="o" :value="o">{{ o.toUpperCase() }}</option>
        </select>
        <BaseButton :to="{ name: 'admin-skill-create' }" variant="primary" size="sm">
          + Tambah Skill
        </BaseButton>
      </div>
    </div>

    <LoadingSkeleton v-if="loading" variant="table" :count="4" label="Memuat skill..." />

    <ErrorState
      v-else-if="errorMsg"
      title="Gagal memuat skill"
      :message="errorMsg"
      :retrying="loading"
      @retry="loadSkills"
    />

    <EmptyState
      v-else-if="!skills.length"
      title="Belum ada skill"
      description="Tambahkan keahlian teknis atau soft skill untuk anggota kelompok."
      :show-action="false"
    />

    <div v-else class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Pemilik</th>
            <th>Nama Skill</th>
            <th>Kategori</th>
            <th>Level</th>
            <th>Urutan</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="skill in skills" :key="skill.id">
            <td><BaseBadge variant="neutral" size="sm">{{ skill.owner }}</BaseBadge></td>
            <td class="cell-title">{{ skill.name }}</td>
            <td>
              <BaseBadge variant="primary" size="sm">{{ skill.category }}</BaseBadge>
            </td>
            <td>{{ skill.level || '-' }}</td>
            <td class="mono">{{ skill.sortOrder }}</td>
            <td>
              <div class="row-actions">
                <BaseButton
                  :to="{ name: 'admin-skill-edit', params: { id: skill.id } }"
                  variant="outline"
                  size="sm"
                >
                  Edit
                </BaseButton>
                <BaseButton
                  variant="danger"
                  size="sm"
                  :loading="deletingId === skill.id"
                  @click="handleDelete(skill)"
                >
                  Hapus
                </BaseButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <BaseToast
      :show="toast.show"
      :type="toast.type"
      :message="toast.message"
      @close="toast.show = false"
    />
  </section>
</template>

<style scoped>
.admin-page {
  max-width: none;
  width: 100%;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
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
.actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
select {
  padding: 8px 12px;
  background: #1e293b;
  color: #fff;
  border: 1px solid #475569;
  border-radius: 6px;
}
.table-wrap {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  overflow-x: auto;
}
.table {
  width: 100%;
  min-width: 680px;
  border-collapse: collapse;
}
th,
td {
  padding: 12px 14px;
  text-align: left;
  border-bottom: 1px solid #334155;
  vertical-align: middle;
}
th {
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #94a3b8;
  background: rgba(15, 23, 42, 0.5);
}
tbody tr:last-child td {
  border-bottom: none;
}
.cell-title {
  font-weight: 600;
  color: #f8fafc;
}
.mono {
  font-family: monospace;
  font-size: 0.82rem;
  color: #cbd5e1;
}
.row-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
@media (max-width: 640px) {
  .header h1 {
    font-size: 1.3rem;
  }
  .actions {
    width: 100%;
  }
  .actions select {
    flex: 1;
    min-width: 0;
  }
}
</style>
