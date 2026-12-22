<script setup>
import BaseButton from '../ui/BaseButton.vue';

defineProps({
  title: {
    type: String,
    default: 'Gagal memuat data',
  },
  message: {
    type: String,
    default: 'Terjadi gangguan saat menghubungi server API. Silakan coba beberapa saat lagi.',
  },
  retryLabel: {
    type: String,
    default: 'Coba Lagi',
  },
  retrying: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['retry']);
</script>

<template>
  <div
    role="alert"
    class="ismi-card p-6 sm:p-8 text-center border-rose-400/30 bg-rose-950/20"
  >
    <div
      class="w-12 h-12 mx-auto rounded-2xl bg-rose-500/15 border border-rose-400/30 text-rose-200 flex items-center justify-center text-lg font-semibold"
      aria-hidden="true"
    >
      !
    </div>

    <h3 class="ismi-heading text-xl font-semibold text-slate-50 mt-4">
      {{ title }}
    </h3>
    <p class="text-sm text-slate-300/85 mt-2 max-w-md mx-auto">
      {{ message }}
    </p>

    <div class="mt-5 flex items-center justify-center gap-3">
      <BaseButton
        variant="primary"
        size="sm"
        :loading="retrying"
        @click="emit('retry')"
      >
        {{ retryLabel }}
      </BaseButton>
      <slot name="actions" />
    </div>
  </div>
</template>
