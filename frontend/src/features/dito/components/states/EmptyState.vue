<script setup>
import BaseButton from '@/features/dito/components/ui/BaseButton.vue';

defineProps({
  title: {
    type: String,
    default: 'Tidak ada proyek yang cocok',
  },
  description: {
    type: String,
    default: 'Coba gunakan kata kunci pencarian lain atau atur ulang filter kategori yang aktif.',
  },
  actionLabel: {
    type: String,
    default: 'Reset Filter',
  },
  showAction: {
    type: Boolean,
    default: true,
  },
});

const emit = defineEmits(['reset']);
</script>

<template>
  <div class="bg-white border border-dashed border-slate-300 rounded-2xl p-8 sm:p-10 text-center">
    <div class="w-11 h-11 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    </div>

    <h3 class="mt-3 text-base font-semibold text-slate-900">
      {{ title }}
    </h3>
    <p class="mt-1.5 text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
      {{ description }}
    </p>

    <div v-if="showAction" class="mt-5">
      <BaseButton variant="secondary" size="sm" @click="emit('reset')">
        {{ actionLabel }}
      </BaseButton>
    </div>
  </div>
</template>
