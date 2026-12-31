<script setup>
import { computed } from 'vue';

const props = defineProps({
  variant: {
    type: String,
    default: 'neutral',
  },
  size: {
    type: String,
    default: 'sm',
  },
  active: {
    type: Boolean,
    default: false,
  },
  dot: {
    type: Boolean,
    default: false,
  },
});

const badgeClasses = computed(() => [
  'ui-badge',
  `ui-badge--${props.variant || 'neutral'}`,
  `ui-badge--${props.size || 'sm'}`,
  props.active ? 'ui-badge--active' : '',
]);
</script>

<template>
  <span :class="badgeClasses">
    <span v-if="dot" class="ui-badge__dot" aria-hidden="true" />
    <slot />
  </span>
</template>

<style scoped>
.ui-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font-family: var(--ui-font, inherit);
  font-weight: 500;
  line-height: 1;
  border-radius: var(--ui-badge-radius, 999px);
  border: 1px solid transparent;
  white-space: nowrap;
  vertical-align: middle;
}
.ui-badge--sm {
  font-size: 0.7rem;
  padding: 0.28rem 0.65rem;
}
.ui-badge--md {
  font-size: 0.78rem;
  padding: 0.36rem 0.75rem;
}
.ui-badge--primary {
  background: var(--ui-badge-primary-bg, rgba(59, 130, 246, 0.14));
  color: var(--ui-badge-primary-color, #1d4ed8);
  border-color: var(--ui-badge-primary-border, transparent);
}
.ui-badge--accent {
  background: var(--ui-badge-accent-bg, rgba(139, 92, 246, 0.14));
  color: var(--ui-badge-accent-color, #6d28d9);
  border-color: var(--ui-badge-accent-border, transparent);
}
.ui-badge--neutral {
  background: var(--ui-badge-neutral-bg, rgba(148, 163, 184, 0.14));
  color: var(--ui-badge-neutral-color, #334155);
  border-color: var(--ui-badge-neutral-border, transparent);
}
.ui-badge--success {
  background: var(--ui-badge-success-bg, rgba(16, 185, 129, 0.14));
  color: var(--ui-badge-success-color, #047857);
  border-color: var(--ui-badge-success-border, transparent);
}
.ui-badge--warning {
  background: var(--ui-badge-warning-bg, rgba(245, 158, 11, 0.14));
  color: var(--ui-badge-warning-color, #b45309);
  border-color: var(--ui-badge-warning-border, transparent);
}
.ui-badge--danger {
  background: var(--ui-badge-danger-bg, rgba(244, 63, 94, 0.14));
  color: var(--ui-badge-danger-color, #be123c);
  border-color: var(--ui-badge-danger-border, transparent);
}
.ui-badge--web {
  background: var(--ui-badge-web-bg, rgba(14, 165, 233, 0.14));
  color: var(--ui-badge-web-color, #0369a1);
  border-color: var(--ui-badge-web-border, transparent);
}
.ui-badge--game {
  background: var(--ui-badge-game-bg, rgba(139, 92, 246, 0.14));
  color: var(--ui-badge-game-color, #6d28d9);
  border-color: var(--ui-badge-game-border, transparent);
}
.ui-badge--writing {
  background: var(--ui-badge-writing-bg, rgba(20, 184, 166, 0.14));
  color: var(--ui-badge-writing-color, #0f766e);
  border-color: var(--ui-badge-writing-border, transparent);
}
.ui-badge--active {
  background: var(--ui-badge-active-bg, linear-gradient(135deg, #2563eb, #9333ea));
  color: var(--ui-badge-active-color, #ffffff);
  border-color: var(--ui-badge-active-border, transparent);
}
.ui-badge__dot {
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 999px;
  flex-shrink: 0;
  background: var(--ui-badge-dot, currentColor);
}
.ui-badge--neutral .ui-badge__dot {
  background: var(--ui-badge-neutral-dot, var(--ui-badge-dot, currentColor));
}
.ui-badge--primary .ui-badge__dot {
  background: var(--ui-badge-primary-dot, var(--ui-badge-dot, currentColor));
}
.ui-badge--accent .ui-badge__dot {
  background: var(--ui-badge-accent-dot, var(--ui-badge-dot, currentColor));
}
.ui-badge--success .ui-badge__dot {
  background: var(--ui-badge-success-dot, var(--ui-badge-dot, currentColor));
}
.ui-badge--warning .ui-badge__dot {
  background: var(--ui-badge-warning-dot, var(--ui-badge-dot, currentColor));
}
.ui-badge--danger .ui-badge__dot {
  background: var(--ui-badge-danger-dot, var(--ui-badge-dot, currentColor));
}
.ui-badge--web .ui-badge__dot {
  background: var(--ui-badge-web-dot, var(--ui-badge-dot, currentColor));
}
.ui-badge--game .ui-badge__dot {
  background: var(--ui-badge-game-dot, var(--ui-badge-dot, currentColor));
}
.ui-badge--writing .ui-badge__dot {
  background: var(--ui-badge-writing-dot, var(--ui-badge-dot, currentColor));
}
</style>
