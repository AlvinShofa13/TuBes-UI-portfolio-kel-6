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
        <select v-model="selectedOwner" @change="loadProjects">
          <option value="">Semua Anggota</option>
          <option v-for="o in OWNERS" :key="o" :value="o">{{ o.toUpperCase() }}</option>
        </select>
        <RouterLink class="btn-primary" :to="{ name: 'admin-project-create' }">+ Tambah Project</RouterLink>
      </div>
    </div>

    <p v-if="loading">Memuat...</p>
    <p v-else-if="errorMsg" class="error">{{ errorMsg }}</p>
    <p v-else-if="!projects.length">Belum ada project.</p>

    <table v-else class="table">
      <thead>
        <tr>
          <th>Pemilik</th>
          <th>Judul</th>
          <th>Kategori</th>
          <th>Periode</th>
          <th>Aksi</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="p in projects" :key="p.id">
          <td><span class="badge">{{ p.owner }}</span></td>
          <td>{{ p.title }}</td>
          <td>{{ p.category }}</td>
          <td>{{ p.period || '-' }}</td>
          <td class="row-actions">
            <RouterLink :to="{ name: 'admin-project-edit', params: { id: p.id } }">Edit</RouterLink>
            <button type="button" class="btn-danger" @click="handleDelete(p)">Hapus</button>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}
.actions {
  display: flex;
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
.table {
  width: 100%;
  border-collapse: collapse;
  background: #1e293b;
  border-radius: 8px;
  overflow: hidden;
}
th, td {
  padding: 12px 14px;
  text-align: left;
  border-bottom: 1px solid #334155;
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
</style>
