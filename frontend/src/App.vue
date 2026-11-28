<script setup>
// Root component: layout ditentukan lewat meta.layout di router.
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import PublicLayout from '@/layouts/PublicLayout.vue';
import AdminLayout from '@/layouts/AdminLayout.vue';

const route = useRoute();
const layout = computed(() => (route.meta.layout === 'admin' ? AdminLayout : PublicLayout));
</script>

<template>
  <component :is="layout">
    <RouterView />
  </component>
</template>
