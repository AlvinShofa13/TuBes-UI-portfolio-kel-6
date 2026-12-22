/**
 * State auth global sederhana (tanpa library tambahan).
 */
import { ref, computed } from 'vue';
import { TOKEN_KEY } from '@/api/client';
import { login as loginApi } from '@/api/auth';

const token = ref(localStorage.getItem(TOKEN_KEY));

export function useAuth() {
  const isLoggedIn = computed(() => Boolean(token.value));

  async function login(username, password) {
    const data = await loginApi(username, password);
    localStorage.setItem(TOKEN_KEY, data.token);
    token.value = data.token;
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    token.value = null;
  }

  return { token, isLoggedIn, login, logout };
}
