<script setup>
import { computed } from 'vue';
import { useToast } from '../../composables/useToast';

const props = defineProps({
  items: {
    type: Array,
    default: null,
  },
});

const emit = defineEmits(['dismiss']);
const { toasts, dismissToast } = useToast();

const list = computed(() => props.items ?? toasts.value);

const typeStyles = {
  success: 'bg-[#0f766e] text-white border-[#115e59]',
  error: 'bg-[#991b1b] text-white border-[#7f1d1d]',
  warning: 'bg-[#92400e] text-white border-[#78350f]',
  info: 'bg-[#1e293b] text-[#faf8f5] border-[#334155]',
};

function handleDismiss(id) {
  if (props.items) {
    emit('dismiss', id);
  } else {
    dismissToast(id);
  }
}
</script>

<template>
  <div
    class="fixed bottom-5 right-5 z-50 flex flex-col gap-2 w-[calc(100vw-2.5rem)] max-w-sm pointer-events-none"
    role="status"
    aria-live="polite"
  >
    <div
      v-for="item in list"
      :key="item.id"
      class="pointer-events-auto flex items-start justify-between gap-3 px-4 py-3 rounded-2xl border shadow-lg text-sm"
      :class="typeStyles[item.type] || typeStyles.info"
    >
      <p class="leading-snug">{{ item.message }}</p>
      <button
        type="button"
        class="text-xs opacity-75 hover:opacity-100 shrink-0 px-1 cursor-pointer"
        aria-label="Tutup notifikasi"
        @click="handleDismiss(item.id)"
      >
        ✕
      </button>
    </div>
  </div>
</template>
