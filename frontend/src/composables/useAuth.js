/**
 * State auth global sederhana (tanpa library tambahan).
 * TODO login: panggil api login, simpan token ke localStorage & state.
 */
import { ref, computed } from 'vue';
import { TOKEN_KEY } from '@/api/client';
// import { login as loginApi } from '@/api/auth';

const token = ref(localStorage.getItem(TOKEN_KEY));

export function useAuth() {
  const isLoggedIn = computed(() => Boolean(token.value));

  async function login(username, password) {
    // TODO
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    token.value = null;
  }

  return { token, isLoggedIn, login, logout };
}
