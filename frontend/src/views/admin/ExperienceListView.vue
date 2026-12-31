<script setup>
import { ref, reactive, onMounted } from 'vue';
import { getExperiences, deleteExperience } from '@/api/experiences';

const OWNERS = ['azriel', 'alif', 'ismi', 'dito', 'alvin'];

const experiences = ref([]);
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

async function loadExperiences() {
  loading.value = true;
  errorMsg.value = '';
  try {
    experiences.value = await getExperiences(selectedOwner.value || undefined);
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat experience';
  } finally {
    loading.value = false;
  }
}

async function handleDelete(experience) {
  if (!confirm(`Hapus experience "${experience.role}" di ${experience.organization}?`)) return;
  deletingId.value = experience.id;
  try {
    await deleteExperience(experience.id);
    experiences.value = experiences.value.filter((item) => item.id !== experience.id);
    showToast('Experience berhasil dihapus.');
  } catch (err) {
    showToast(err.message || 'Gagal menghapus experience', 'error');
  } finally {
    deletingId.value = null;
  }
}

onMounted(loadExperiences);
</script>

<template>
  <section class="admin-page">
    <div class="header">
      <div>
        <p class="eyebrow">Manajemen Data</p>
        <h1>Daftar Experience Anggota</h1>
      </div>
      <div class="actions">
        <select v-model="selectedOwner" aria-label="Filter pemilik" @change="loadExperiences">
          <option value="">Semua Anggota</option>
          <option v-for="o in OWNERS" :key="o" :value="o">{{ o.toUpperCase() }}</option>
        </select>
        <BaseButton :to="{ name: 'admin-experience-create' }" variant="primary" size="sm">
          + Tambah Experience
        </BaseButton>
      </div>
    </div>

    <LoadingSkeleton v-if="loading" variant="table" :count="4" label="Memuat experience..." />

    <ErrorState
      v-else-if="errorMsg"
      title="Gagal memuat experience"
      :message="errorMsg"
      :retrying="loading"
      @retry="loadExperiences"
    />

    <EmptyState
      v-else-if="!experiences.length"
      title="Belum ada experience"
      description="Tambahkan pengalaman kerja atau organisasi untuk anggota kelompok."
      :show-action="false"
    />

    <div v-else class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Pemilik</th>
            <th>Role & Organisasi</th>
            <th>Periode</th>
            <th>Tipe</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="exp in experiences" :key="exp.id">
            <td><BaseBadge variant="neutral" size="sm">{{ exp.owner }}</BaseBadge></td>
            <td>
              <p class="cell-title">{{ exp.role }}</p>
              <p class="cell-sub">{{ exp.organization }}<span v-if="exp.location"> · {{ exp.location }}</span></p>
            </td>
            <td class="mono">{{ exp.period || '-' }}</td>
            <td>{{ exp.type || '-' }}</td>
            <td>
              <div class="row-actions">
                <BaseButton
                  :to="{ name: 'admin-experience-edit', params: { id: exp.id } }"
                  variant="outline"
                  size="sm"
                >
                  Edit
                </BaseButton>
                <BaseButton
                  variant="danger"
                  size="sm"
                  :loading="deletingId === exp.id"
                  @click="handleDelete(exp)"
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
  margin: 0;
  font-weight: 600;
  color: #f8fafc;
}
.cell-sub {
  margin: 2px 0 0;
  font-size: 0.82rem;
  color: #94a3b8;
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
  .table-wrap {
    border-radius: 8px;
  }
}
</style>
