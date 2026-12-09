<script setup>
import { computed } from 'vue';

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
  loading: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  block: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['click']);

const variantClasses = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700 border-transparent focus-visible:ring-blue-600 shadow-xs',
  secondary: 'bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 border-slate-300 focus-visible:ring-slate-400',
  danger: 'bg-red-600 text-white hover:bg-red-700 border-transparent focus-visible:ring-red-600 shadow-xs',
  ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent focus-visible:ring-slate-400',
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-lg',
  md: 'px-4 py-2 text-sm gap-2 rounded-lg',
  lg: 'px-5 py-2.5 text-sm sm:text-base gap-2 rounded-xl',
};

const classes = computed(() => [
  'inline-flex items-center justify-center font-medium border transition-colors cursor-pointer select-none',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
  'disabled:opacity-55 disabled:cursor-not-allowed',
  variantClasses[props.variant] || variantClasses.primary,
  sizeClasses[props.size] || sizeClasses.md,
  props.block ? 'w-full' : '',
]);

function handleClick(event) {
  if (props.disabled || props.loading) return;
  emit('click', event);
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading"
    :class="classes"
    @click="handleClick"
  >
    <svg
      v-if="loading"
      class="w-4 h-4 animate-spin shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" />
      <path class="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z" />
    </svg>
    <slot />
  </button>
</template>
