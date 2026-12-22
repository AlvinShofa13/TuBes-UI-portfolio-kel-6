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
  success: 'bg-[#0c1f24]/95 text-emerald-100 border-emerald-400/35',
  error: 'bg-[#250d18]/95 text-rose-100 border-rose-400/35',
  warning: 'bg-[#241b0d]/95 text-amber-100 border-amber-400/35',
  info: 'bg-[#121633]/95 text-indigo-100 border-indigo-400/35',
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
      class="pointer-events-auto flex items-start justify-between gap-3 px-4 py-3 rounded-2xl border backdrop-blur-md shadow-2xl text-sm"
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
