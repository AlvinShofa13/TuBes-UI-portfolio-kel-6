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
</script>

<template>
  <Teleport to="body">
    <Transition name="ui-toast">
      <div
        v-if="show"
        role="status"
        aria-live="polite"
        class="ui-toast"
        :class="`ui-toast--${type || 'success'}`"
      >
        <p class="ui-toast__message">{{ message }}</p>
        <button
          type="button"
          class="ui-toast__close"
          aria-label="Tutup notifikasi"
          @click="emit('close')"
        >
          ✕
        </button>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.ui-toast {
  position: fixed;
  right: 1.25rem;
  bottom: 1.25rem;
  z-index: 80;
  max-width: 24rem;
  width: calc(100% - 2.5rem);
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.85rem 1rem;
  border-radius: var(--ui-card-radius, 0.75rem);
  border: 1px solid var(--ui-border, #cbd5e1);
  background: var(--ui-surface, #ffffff);
  color: var(--ui-text, #0f172a);
  box-shadow: 0 16px 40px rgba(2, 6, 23, 0.25);
  font-family: var(--ui-font, inherit);
  font-size: 0.86rem;
}
.ui-toast--success {
  border-color: var(--ui-badge-success-border, #a7f3d0);
  background: var(--ui-badge-success-bg, #ecfdf5);
  color: var(--ui-badge-success-color, #047857);
}
.ui-toast--error {
  border-color: var(--ui-danger-border, #fecaca);
  background: var(--ui-danger-bg, #fef2f2);
  color: var(--ui-danger-text, #b91c1c);
}
.ui-toast--info {
  border-color: var(--ui-badge-primary-border, #bfdbfe);
  background: var(--ui-badge-primary-bg, #eff6ff);
  color: var(--ui-badge-primary-color, #1d4ed8);
}
.ui-toast__message {
  margin: 0;
  line-height: 1.5;
}
.ui-toast__close {
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  opacity: 0.7;
  padding: 0 0.15rem;
  font-size: 0.8rem;
}
.ui-toast__close:hover {
  opacity: 1;
}
.ui-toast-enter-active,
.ui-toast-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.ui-toast-enter-from,
.ui-toast-leave-to {
  opacity: 0;
  transform: translateY(0.5rem);
}
</style>
