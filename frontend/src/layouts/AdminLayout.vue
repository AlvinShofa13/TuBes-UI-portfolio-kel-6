<script setup>
// Layout halaman admin. TODO: sidebar menu (Projects, Members) & tombol logout.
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
    <aside v-if="isLoggedIn">
      <!-- TODO: menu -->
      <button type="button" @click="handleLogout">Logout</button>
    </aside>
    <main><slot /></main>
  </div>
</template>

<style scoped></style>
