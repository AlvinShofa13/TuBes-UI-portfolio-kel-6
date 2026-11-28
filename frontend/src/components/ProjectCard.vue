<script setup>
// Kartu project generik. Anggota boleh membuat versi sendiri di halamannya.
defineProps({
  project: { type: Object, required: true },
});
</script>

<template>
  <article class="project-card">
    <!-- TODO: thumbnail, judul, deskripsi, tech stack, link repo/demo -->
    {{ project.title }}
  </article>
</template>

<style scoped></style>
