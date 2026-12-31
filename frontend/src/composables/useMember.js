/**
 * Ambil data 1 anggota beserta project-nya berdasarkan slug.
 * Dipakai oleh semua halaman di views/members agar datanya konsisten.
 */
import { ref, onMounted } from 'vue';
import { getMemberBySlug } from '@/api/members';

export function useMember(slug) {
  const member = ref(null);
  const loading = ref(true);
  const error = ref(null);

  async function load() {
    loading.value = true;
    error.value = null;
    try {
      member.value = await getMemberBySlug(slug);
    } catch (err) {
      error.value = err;
    } finally {
      loading.value = false;
    }
  }

  onMounted(load);

  return { member, loading, error, reload: load };
}
