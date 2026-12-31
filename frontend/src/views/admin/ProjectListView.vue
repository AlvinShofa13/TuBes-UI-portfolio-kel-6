<script setup>
import { ref, onMounted } from 'vue';
import { getProjects, deleteProject } from '@/api/projects';

const OWNERS = ['azriel', 'alif', 'ismi', 'dito', 'alvin'];

const projects = ref([]);
const selectedOwner = ref('');
const loading = ref(true);
const errorMsg = ref('');

async function loadProjects() {
  loading.value = true;
  errorMsg.value = '';
  try {
    projects.value = await getProjects(selectedOwner.value || undefined);
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat project';
  } finally {
    loading.value = false;
  }
}

async function handleDelete(project) {
  if (!confirm(`Hapus project "${project.title}"?`)) return;
  try {
    await deleteProject(project.id);
    projects.value = projects.value.filter((p) => p.id !== project.id);
  } catch (err) {
    alert(err.message || 'Gagal menghapus project');
  }
}

onMounted(loadProjects);
</script>

<template>
  <section class="admin-projects">
    <div class="header">
      <h1>Daftar Project Kelompok</h1>
      <div class="actions">
        <select v-model="selectedOwner" aria-label="Filter pemilik" @change="loadProjects">
          <option value="">Semua Anggota</option>
          <option v-for="o in OWNERS" :key="o" :value="o">{{ o.toUpperCase() }}</option>
        </select>
        <RouterLink class="btn-primary" :to="{ name: 'admin-project-create' }">+ Tambah Project</RouterLink>
      </div>
    </div>

    <p v-if="loading">Memuat...</p>
    <p v-else-if="errorMsg" class="error" role="alert">{{ errorMsg }}</p>
    <p v-else-if="!projects.length">Belum ada project.</p>

    <div v-else class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Pemilik / Kolaborator</th>
            <th>Judul</th>
            <th>Kategori</th>
            <th>Foto</th>
            <th>Periode</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in projects" :key="p.id">
            <td>
              <div class="owner-list">
                <span v-for="o in (p.owners?.length ? p.owners : [p.owner])" :key="o" class="badge">
                  {{ o }}
                </span>
              </div>
            </td>
            <td>{{ p.title }}</td>
            <td>{{ p.category }}</td>
            <td>{{ (p.images?.length || (p.imageUrl ? 1 : 0)) }}/5</td>
            <td>{{ p.period || '-' }}</td>
            <td>
              <div class="row-actions">
                <RouterLink :to="{ name: 'admin-project-edit', params: { id: p.id } }">Edit</RouterLink>
                <button type="button" class="btn-danger" @click="handleDelete(p)">Hapus</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.admin-projects {
  max-width: none;
  width: 100%;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}
.header h1 {
  margin: 0;
  font-size: 1.5rem;
}
.actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
select {
  padding: 8px 12px;
  background: #1e293b;
  color: #fff;
  border: 1px solid #475569;
  border-radius: 6px;
}
.btn-primary {
  padding: 8px 14px;
  background: #3b82f6;
  color: #fff;
  text-decoration: none;
  border-radius: 6px;
  font-size: 0.9rem;
}
.table-wrap {
  width: 100%;
  overflow-x: auto;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 8px;
}
.table {
  width: 100%;
  min-width: 620px;
  border-collapse: collapse;
  background: #1e293b;
}
th, td {
  padding: 12px 14px;
  text-align: left;
  border-bottom: 1px solid #334155;
}
.owner-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.badge {
  text-transform: capitalize;
  padding: 3px 8px;
  background: #334155;
  border-radius: 999px;
  font-size: 0.8rem;
}
.row-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}
.row-actions a {
  color: #38bdf8;
  text-decoration: none;
}
.btn-danger {
  padding: 4px 10px;
  background: #ef4444;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.error {
  color: #fca5a5;
}
@media (max-width: 640px) {
  .actions {
    width: 100%;
  }
  .actions select {
    flex: 1;
    min-width: 0;
  }
  .btn-primary {
    white-space: nowrap;
  }
}
</style>
