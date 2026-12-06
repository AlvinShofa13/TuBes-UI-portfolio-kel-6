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
  success: 'bg-emerald-950 text-emerald-50 border-emerald-700',
  error: 'bg-red-950 text-red-50 border-red-700',
  warning: 'bg-amber-950 text-amber-50 border-amber-700',
  info: 'bg-[#0f4c5c] text-white border-[#1b6b80]',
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
    class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
    role="status"
    aria-live="polite"
  >
    <div
      v-for="item in list"
      :key="item.id"
      class="pointer-events-auto flex items-start justify-between gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm"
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
