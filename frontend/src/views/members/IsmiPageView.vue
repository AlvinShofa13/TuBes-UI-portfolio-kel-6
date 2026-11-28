<script setup>
import { useMember } from '@/composables/useMember';

const { member, loading, error } = useMember('anggota-5');
</script>

<template>
  <section class="member-page">
    <p v-if="loading">Memuat...</p>
    <p v-else-if="error">Gagal memuat data.</p>
    <template v-else-if="member">
      <!-- TODO: profil -->
      <!-- TODO: daftar project (member.projects) -->
    </template>
  </section>
</template>

<style scoped></style>
