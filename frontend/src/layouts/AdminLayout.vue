<script setup>
import { useRouter } from 'vue-router';
import { useAuth } from '@/composables/useAuth';

const router = useRouter();
const { isLoggedIn, logout } = useAuth();

function handleLogout() {
  logout();
  router.push({ name: 'admin-login' });
}
</script>

<template>
  <div class="admin-layout">
    <aside v-if="isLoggedIn" class="sidebar">
      <div class="brand">Admin Panel</div>
      <nav class="nav">
        <RouterLink :to="{ name: 'admin-projects' }">Daftar Project</RouterLink>
        <RouterLink :to="{ name: 'admin-project-create' }">+ Tambah Project</RouterLink>
        <RouterLink to="/">Lihat Website</RouterLink>
      </nav>
      <button type="button" class="logout-btn" @click="handleLogout">Logout</button>
    </aside>
    <main class="content"><slot /></main>
  </div>
</template>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: #0f172a;
  color: #e2e8f0;
}
.sidebar {
  width: 220px;
  padding: 24px 16px;
  background: #1e293b;
  border-right: 1px solid #334155;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.brand {
  font-weight: 700;
  font-size: 1.1rem;
  color: #38bdf8;
}
.nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}
.nav a {
  color: #cbd5e1;
  text-decoration: none;
  padding: 8px 12px;
  border-radius: 6px;
}
.nav a.router-link-active {
  background: #334155;
  color: #fff;
}
.logout-btn {
  padding: 8px 12px;
  background: #ef4444;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
.content {
  flex: 1;
  padding: 32px;
  overflow-x: auto;
}
</style>
