<script setup>
import { computed, onBeforeUnmount, onMounted, watch } from 'vue';

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
  },
  size: {
    type: String,
    default: 'md',
  },
  maxWidth: {
    type: String,
    default: '',
  },
  closeOnBackdrop: {
    type: Boolean,
    default: true,
  },
  theme: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['close']);

const resolvedSize = computed(() => props.maxWidth || props.size || 'md');

function close() {
  emit('close');
}

function handleBackdrop() {
  if (props.closeOnBackdrop) close();
}

function handleKeydown(event) {
  if (event.key === 'Escape' && props.open) close();
}

watch(
  () => props.open,
  (open) => {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = open ? 'hidden' : '';
  }
);

onMounted(() => {
  if (typeof window !== 'undefined') window.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') window.removeEventListener('keydown', handleKeydown);
  if (typeof document !== 'undefined') document.body.style.overflow = '';
});
</script>

<template>
  <Teleport to="body">
    <Transition name="ui-modal">
      <div
        v-if="open"
        class="ui-modal"
        :data-theme="theme || undefined"
        role="dialog"
        aria-modal="true"
        :aria-label="title || 'Dialog'"
      >
        <div class="ui-modal__backdrop" aria-hidden="true" @click="handleBackdrop" />
        <div class="ui-modal__card" :class="`ui-modal__card--${resolvedSize}`">
          <header v-if="title || description || $slots.header" class="ui-modal__header">
            <slot name="header">
              <div>
                <h3 v-if="title" class="ui-modal__title">{{ title }}</h3>
                <p v-if="description" class="ui-modal__description">{{ description }}</p>
              </div>
            </slot>
            <button type="button" class="ui-modal__close" aria-label="Tutup dialog" @click="close">
              ✕
            </button>
          </header>
          <div class="ui-modal__body">
            <slot />
          </div>
          <footer v-if="$slots.footer" class="ui-modal__footer">
            <slot name="footer" />
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.ui-modal {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
  font-family: var(--ui-font, inherit);
}
.ui-modal__backdrop {
  position: absolute;
  inset: 0;
  background: rgba(2, 6, 23, 0.72);
  backdrop-filter: blur(4px);
}
.ui-modal__card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 34rem;
  max-height: 88vh;
  overflow-y: auto;
  background: var(--ui-surface, #ffffff);
  color: var(--ui-text, #0f172a);
  border: 1px solid var(--ui-border, #e2e8f0);
  border-radius: var(--ui-card-radius, 1rem);
  box-shadow: 0 24px 60px rgba(2, 6, 23, 0.4);
}
.ui-modal__card--sm {
  max-width: 24rem;
}
.ui-modal__card--md {
  max-width: 32rem;
}
.ui-modal__card--lg {
  max-width: 42rem;
}
.ui-modal__card--xl {
  max-width: 52rem;
}
.ui-modal__card--full {
  max-width: none;
}
.ui-modal__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--ui-border, #e2e8f0);
}
.ui-modal__title {
  margin: 0;
  font-family: var(--ui-heading-font, inherit);
  font-size: 1.05rem;
  color: var(--ui-heading-color, var(--ui-text, #0f172a));
}
.ui-modal__description {
  margin: 0.25rem 0 0;
  font-size: 0.82rem;
  line-height: 1.5;
  color: var(--ui-text-muted, #64748b);
}
.ui-modal__close {
  border: none;
  background: transparent;
  color: var(--ui-text-muted, #64748b);
  cursor: pointer;
  font-size: 0.95rem;
  padding: 0.2rem 0.35rem;
}
.ui-modal__body {
  padding: 1.25rem;
}
.ui-modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
  padding: 0.9rem 1.25rem;
  border-top: 1px solid var(--ui-border, #e2e8f0);
}
.ui-modal-enter-active,
.ui-modal-leave-active {
  transition: opacity 0.16s ease;
}
.ui-modal-enter-from,
.ui-modal-leave-to {
  opacity: 0;
}
</style>
