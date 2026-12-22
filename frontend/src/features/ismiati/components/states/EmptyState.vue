<script setup>
import BaseButton from '../ui/BaseButton.vue';

defineProps({
  title: {
    type: String,
    default: 'Tidak ada data yang cocok',
  },
  description: {
    type: String,
    default: 'Coba ubah kata kunci pencarian atau pilih kategori lain untuk melihat seluruh proyek.',
  },
  resetLabel: {
    type: String,
    default: 'Reset Filter',
  },
  showReset: {
    type: Boolean,
    default: true,
  },
});

const emit = defineEmits(['reset']);
</script>

<template>
  <div class="ismi-card p-6 sm:p-8 text-center border-indigo-300/20">
    <div
      class="w-12 h-12 mx-auto rounded-2xl bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 flex items-center justify-center text-lg"
      aria-hidden="true"
    >
      ⌕
    </div>

    <h3 class="ismi-heading text-xl font-semibold text-slate-50 mt-4">
      {{ title }}
    </h3>
    <p class="text-sm text-slate-300/80 mt-2 max-w-md mx-auto">
      {{ description }}
    </p>

    <div v-if="showReset || $slots.actions" class="mt-5 flex items-center justify-center gap-3">
      <BaseButton
        v-if="showReset"
        variant="secondary"
        size="sm"
        @click="emit('reset')"
      >
        {{ resetLabel }}
      </BaseButton>
      <slot name="actions" />
    </div>
  </div>
</template>
