<script setup>
// Kartu anggota di halaman utama. TODO: desain kartu.
defineProps({
  member: { type: Object, required: true },
});
</script>

<template>
  <RouterLink :to="`/${member.slug}`" class="member-card">
    <!-- TODO: avatar, nama, role -->
    {{ member.name }}
  </RouterLink>
</template>

<style scoped></style>
