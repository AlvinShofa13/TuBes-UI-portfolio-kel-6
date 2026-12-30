<script setup>
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuth } from '@/composables/useAuth';

const router = useRouter();
const route = useRoute();
const { login } = useAuth();

const username = ref('');
const password = ref('');
const showPassword = ref(false);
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
        <span class="password-field">
          <input
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            required
            autocomplete="current-password"
          />
          <button
            type="button"
            class="password-toggle"
            :aria-label="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
            :aria-pressed="showPassword"
            :title="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
            @click="showPassword = !showPassword"
          >
            <svg
              v-if="showPassword"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20C7 20 2.73 16.11 1 12c.74-1.76 1.93-3.3 3.37-4.53" />
              <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c5 0 9.27 3.89 11 8a11.72 11.72 0 0 1-2.16 3.19" />
              <path d="M14.12 14.12A3 3 0 1 1 9.88 9.88" />
              <path d="M1 1l22 22" />
            </svg>
            <svg
              v-else
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
        </span>
      </label>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Memproses...' : 'Masuk' }}
      </button>
      <RouterLink to="/" class="back-home">← Kembali ke Halaman Utama</RouterLink>
    </form>
  </section>
</template>

<style scoped>
.login-wrap {
  min-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
@media (max-width: 480px) {
  .login-card {
    padding: 20px;
  }
}
.login-card {
  width: 100%;
  max-width: 400px;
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
  width: 100%;
  box-sizing: border-box;
  padding: 10px;
  border-radius: 6px;
  border: 1px solid #475569;
  background: #0f172a;
  color: #fff;
}
.password-field {
  position: relative;
  display: flex;
  align-items: center;
}
.password-field input {
  padding-right: 42px;
}
.password-toggle {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
}
.password-toggle:hover,
.password-toggle:focus-visible {
  color: #e2e8f0;
  background: rgba(148, 163, 184, 0.16);
  outline: none;
}
button[type='submit'] {
  margin-top: 6px;
  padding: 10px;
  background: #3b82f6;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
}
button[type='submit']:disabled {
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
.back-home {
  display: block;
  text-align: center;
  padding: 9px 12px;
  font-size: 0.88rem;
  font-weight: 500;
  color: #93c5fd;
  text-decoration: none;
  border: 1px solid #475569;
  border-radius: 6px;
  transition: background-color 0.2s, border-color 0.2s, color 0.2s;
}
.back-home:hover,
.back-home:focus-visible {
  background: rgba(59, 130, 246, 0.15);
  border-color: #3b82f6;
  color: #e0f2fe;
  outline: none;
}
</style>
