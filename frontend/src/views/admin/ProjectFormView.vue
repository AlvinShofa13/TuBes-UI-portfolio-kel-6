<script setup>
/**
 * Form tambah / edit project (mode edit jika ada prop id).
 * Field: title, description, thumbnailUrl, repoUrl, demoUrl, techStack,
 *        memberIds (multi-select / checkbox dari getMembers()).
 * TODO: load data saat edit, submit -> createProject / updateProject.
 */
defineProps({
  id: { type: String, default: null },
});
</script>

<template>
  <section class="admin-project-form">
    <!-- TODO: form project + pilih anggota pemilik -->
  </section>
</template>

<style scoped></style>
