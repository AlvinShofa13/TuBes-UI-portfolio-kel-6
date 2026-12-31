<script setup>
import { computed } from 'vue';
import { RouterLink } from 'vue-router';

const props = defineProps({
  variant: {
    type: String,
    default: 'primary',
  },
  size: {
    type: String,
    default: 'md',
  },
  type: {
    type: String,
    default: 'button',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  block: {
    type: Boolean,
    default: false,
  },
  to: {
    type: [String, Object],
    default: null,
  },
  href: {
    type: String,
    default: null,
  },
});

const emit = defineEmits(['click']);

const isDisabled = computed(() => props.disabled || props.loading);

const classes = computed(() => [
  'ui-btn',
  `ui-btn--${props.variant || 'primary'}`,
  `ui-btn--${props.size || 'md'}`,
  props.block ? 'ui-btn--block' : '',
  isDisabled.value ? 'ui-btn--disabled' : '',
]);

function handleClick(event) {
  if (isDisabled.value) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    return;
  }
  emit('click', event);
}
</script>

<template>
  <RouterLink v-if="to" :to="to" :class="classes" @click="handleClick">
    <span v-if="loading" class="ui-btn__spinner" aria-hidden="true" />
    <slot />
  </RouterLink>
  <a v-else-if="href" :href="href" :class="classes" @click="handleClick">
    <span v-if="loading" class="ui-btn__spinner" aria-hidden="true" />
    <slot />
  </a>
  <button
    v-else
    :type="type"
    :disabled="isDisabled"
    :aria-busy="loading ? 'true' : undefined"
    :class="classes"
    @click="handleClick"
  >
    <span v-if="loading" class="ui-btn__spinner" aria-hidden="true" />
    <slot />
  </button>
</template>

<style scoped>
.ui-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-family: var(--ui-font, inherit);
  font-weight: var(--ui-btn-font-weight, 600);
  border-radius: var(--ui-btn-radius, 8px);
  border-width: 1px;
  border-style: solid;
  line-height: 1.25;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition:
    background-color 0.16s ease,
    border-color 0.16s ease,
    color 0.16s ease,
    box-shadow 0.16s ease,
    transform 0.12s ease,
    filter 0.16s ease;
}
.ui-btn:active:not(.ui-btn--disabled) {
  transform: scale(0.985);
}
.ui-btn--sm {
  font-size: 0.75rem;
  padding: 0.38rem 0.8rem;
}
.ui-btn--md {
  font-size: 0.875rem;
  padding: 0.5rem 1.05rem;
}
.ui-btn--lg {
  font-size: 0.94rem;
  padding: 0.65rem 1.35rem;
}
.ui-btn--block {
  width: 100%;
}
.ui-btn--disabled,
.ui-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  pointer-events: none;
}
.ui-btn--primary {
  background: var(--ui-btn-primary-bg, #3b82f6);
  color: var(--ui-btn-primary-color, #ffffff);
  border-color: var(--ui-btn-primary-border, transparent);
  box-shadow: var(--ui-btn-primary-shadow, none);
}
.ui-btn--primary:hover {
  background: var(--ui-btn-primary-hover, #2563eb);
}
.ui-btn--secondary {
  background: var(--ui-btn-secondary-bg, #e2e8f0);
  color: var(--ui-btn-secondary-color, #0f172a);
  border-color: var(--ui-btn-secondary-border, transparent);
}
.ui-btn--secondary:hover {
  background: var(--ui-btn-secondary-hover, #cbd5e1);
}
.ui-btn--outline {
  background: var(--ui-btn-outline-bg, transparent);
  color: var(--ui-btn-outline-color, #334155);
  border-color: var(--ui-btn-outline-border, #cbd5e1);
}
.ui-btn--outline:hover {
  background: var(--ui-btn-outline-hover, #f1f5f9);
}
.ui-btn--ghost {
  background: var(--ui-btn-ghost-bg, transparent);
  color: var(--ui-btn-ghost-color, #475569);
  border-color: var(--ui-btn-ghost-border, transparent);
}
.ui-btn--ghost:hover {
  background: var(--ui-btn-ghost-hover, #f1f5f9);
}
.ui-btn--danger {
  background: var(--ui-btn-danger-bg, #dc2626);
  color: var(--ui-btn-danger-color, #ffffff);
  border-color: var(--ui-btn-danger-border, transparent);
}
.ui-btn--danger:hover {
  background: var(--ui-btn-danger-hover, #b91c1c);
}
.ui-btn:focus-visible {
  outline: 2px solid var(--ui-accent, #3b82f6);
  outline-offset: 2px;
}
.ui-btn__spinner {
  width: 0.9rem;
  height: 0.9rem;
  border-radius: 999px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  animation: ui-btn-spin 0.7s linear infinite;
  flex-shrink: 0;
}
@keyframes ui-btn-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
