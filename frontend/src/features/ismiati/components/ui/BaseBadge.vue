<script setup>
import { computed } from 'vue';

const props = defineProps({
  variant: {
    type: String,
    default: 'neutral',
    validator: (v) => ['primary', 'accent', 'neutral', 'success', 'warning', 'danger'].includes(v),
  },
  size: {
    type: String,
    default: 'sm',
    validator: (v) => ['sm', 'md'].includes(v),
  },
  active: {
    type: Boolean,
    default: false,
  },
});

const variantClasses = {
  primary: 'bg-[#f0fdfa] text-[#0f766e] border-[#99f6e4]',
  accent: 'bg-[#fdf3ef] text-[#c26d53] border-[#f2d4c8]',
  neutral: 'bg-[#f5f1eb] text-[#475569] border-[#e7e5e4]',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
};

const sizeClasses = {
  sm: 'text-xs px-3 py-1',
  md: 'text-xs sm:text-sm px-3.5 py-1.5',
};

const classes = computed(() => [
  'inline-flex items-center gap-1.5 rounded-full border font-medium leading-none transition-colors',
  sizeClasses[props.size],
  props.active
    ? 'bg-[#c26d53] text-white border-[#c26d53]'
    : variantClasses[props.variant],
]);
</script>

<template>
  <span :class="classes">
    <slot />
  </span>
</template>
