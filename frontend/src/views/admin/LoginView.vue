<script setup>
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuth } from '@/composables/useAuth';

const router = useRouter();
const route = useRoute();
const { login } = useAuth();

const username = ref('');
const password = ref('');
const loading = ref(false);
const errorMsg = ref('');

async function handleSubmit() {
  errorMsg.value = '';
  loading.value = true;
  try {
    await login(username.value, password.value);
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : null;
    router.push(redirect || { name: 'admin-projects' });
  } catch (err) {
    errorMsg.value = err.message || 'Login gagal';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <section class="login-wrap">
    <form class="login-card" @submit.prevent="handleSubmit">
      <h1>Login Admin</h1>
      <p v-if="errorMsg" class="error">{{ errorMsg }}</p>

      <label>
        Username
        <input v-model="username" type="text" required autocomplete="username" />
      </label>

      <label>
        Password
        <input v-model="password" type="password" required autocomplete="current-password" />
      </label>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Memproses...' : 'Masuk' }}
      </button>
    </form>
  </section>
</template>

<style scoped>
.login-wrap {
  min-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
.login-card {
  width: 100%;
  max-width: 360px;
  padding: 28px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.login-card h1 {
  margin: 0 0 4px;
  font-size: 1.4rem;
}
label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.9rem;
}
input {
  padding: 10px;
  border-radius: 6px;
  border: 1px solid #475569;
  background: #0f172a;
  color: #fff;
}
button {
  margin-top: 6px;
  padding: 10px;
  background: #3b82f6;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
}
button:disabled {
  opacity: 0.6;
}
.error {
  margin: 0;
  padding: 8px 10px;
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid #ef4444;
  border-radius: 6px;
  color: #fca5a5;
  font-size: 0.85rem;
}
</style>
