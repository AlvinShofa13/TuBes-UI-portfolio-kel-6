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
        <RouterLink :to="{ name: 'admin-experiences' }">Daftar Experience</RouterLink>
        <RouterLink :to="{ name: 'admin-experience-create' }">+ Tambah Experience</RouterLink>
        <RouterLink :to="{ name: 'admin-skills' }">Daftar Skill</RouterLink>
        <RouterLink :to="{ name: 'admin-skill-create' }">+ Tambah Skill</RouterLink>
        <RouterLink :to="{ name: 'admin-members' }">Anggota</RouterLink>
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
  flex: 0 0 220px;
  height: 100vh;
  min-height: 100vh;
  max-height: 100vh;
  position: sticky;
  top: 0;
  align-self: flex-start;
  overflow-y: auto;
  box-sizing: border-box;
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
  min-width: 0;
  padding: 32px;
  overflow-x: auto;
}
@media (max-width: 900px) {
  .admin-layout {
    flex-direction: column;
  }
  .sidebar {
    width: 100%;
    flex: 0 0 auto;
    height: auto;
    min-height: 0;
    max-height: none;
    position: static;
    overflow-y: visible;
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    padding: 12px 16px;
    border-right: none;
    border-bottom: 1px solid #334155;
  }
  .brand {
    flex: 0 0 auto;
  }
  .nav {
    flex-direction: row;
    flex-wrap: nowrap;
    align-items: center;
    gap: 6px;
    overflow-x: auto;
    padding-bottom: 2px;
    scrollbar-width: thin;
  }
  .nav a {
    white-space: nowrap;
    padding: 6px 10px;
    font-size: 0.85rem;
  }
  .logout-btn {
    margin-left: auto;
    padding: 6px 10px;
    font-size: 0.85rem;
  }
  .content {
    padding: 20px 16px;
  }
}
@media (max-width: 480px) {
  .sidebar {
    gap: 8px;
  }
  .nav {
    order: 3;
    flex-basis: 100%;
  }
  .logout-btn {
    margin-left: auto;
  }
  .content {
    padding: 16px 12px;
  }
}
</style>
