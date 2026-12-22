<script setup>
import { watch, onUnmounted } from 'vue';

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  message: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    default: 'success',
  },
  duration: {
    type: Number,
    default: 3500,
  },
});

const emit = defineEmits(['close']);

let timer = null;

function clearTimer() {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
}

watch(
  () => props.show,
  (visible) => {
    clearTimer();
    if (visible && props.duration > 0) {
      timer = setTimeout(() => emit('close'), props.duration);
    }
  }
);

onUnmounted(clearTimer);

const styleMap = {
  success: 'bg-emerald-50 border-emerald-200 text-emerald-900',
  error: 'bg-red-50 border-red-200 text-red-900',
  info: 'bg-blue-50 border-blue-200 text-blue-900',
};

const iconColorMap = {
  success: 'text-emerald-600',
  error: 'text-red-600',
  info: 'text-blue-600',
};
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-3 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-2 opacity-0"
    >
      <div
        v-if="show"
        role="status"
        aria-live="polite"
        :class="[
          'fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100%-2.5rem)] sm:w-auto border rounded-xl px-4 py-3 shadow-lg flex items-start gap-3',
          styleMap[type] || styleMap.success,
        ]"
      >
        <svg
          v-if="type === 'error'"
          :class="['w-5 h-5 shrink-0 mt-0.5', iconColorMap.error]"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <svg
          v-else
          :class="['w-5 h-5 shrink-0 mt-0.5', iconColorMap[type] || iconColorMap.success]"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>

        <p class="text-sm font-medium leading-snug flex-1">
          {{ message }}
        </p>

        <button
          type="button"
          class="text-current/60 hover:text-current p-0.5 rounded cursor-pointer"
          aria-label="Tutup notifikasi"
          @click="emit('close')"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </Transition>
  </Teleport>
</template>
