<script setup>
import BaseButton from '@/features/dito/components/ui/BaseButton.vue';

defineProps({
  title: {
    type: String,
    default: 'Gagal memuat data',
  },
  message: {
    type: String,
    default: 'Terjadi kendala saat menghubungi server. Silakan periksa koneksi lalu coba kembali.',
  },
  retryLabel: {
    type: String,
    default: 'Coba Lagi',
  },
});

const emit = defineEmits(['retry']);
</script>

<template>
  <div
    role="alert"
    class="bg-red-50/60 border border-red-200 rounded-2xl p-6 sm:p-8 text-center max-w-xl mx-auto"
  >
    <div class="w-11 h-11 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v3.75m0 3.75h.008v.008H12v-.008zm9-.75a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </div>

    <h3 class="mt-3 text-base font-semibold text-slate-900">
      {{ title }}
    </h3>
    <p class="mt-1.5 text-sm text-slate-600 leading-relaxed">
      {{ message }}
    </p>

    <div class="mt-5">
      <BaseButton variant="primary" size="sm" @click="emit('retry')">
        {{ retryLabel }}
      </BaseButton>
    </div>
  </div>
</template>
