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

  onMounted(async () => {
    try {
      member.value = await getMemberBySlug(slug);
    } catch (err) {
      error.value = err;
    } finally {
      loading.value = false;
    }
  });

  return { member, loading, error };
}
