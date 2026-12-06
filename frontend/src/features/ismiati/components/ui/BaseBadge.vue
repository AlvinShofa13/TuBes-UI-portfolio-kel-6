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
  primary: 'bg-[#e8f3f5] text-[#0f4c5c] border-[#c4dfe5]',
  accent: 'bg-[#fdf1ec] text-[#9a4a38] border-[#f4d4c6]',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
};

const sizeClasses = {
  sm: 'text-xs px-2.5 py-1',
  md: 'text-xs sm:text-sm px-3 py-1.5',
};

const classes = computed(() => [
  'inline-flex items-center gap-1.5 rounded-full border font-medium leading-none transition-colors',
  sizeClasses[props.size],
  props.active
    ? 'bg-[#0f4c5c] text-white border-[#0f4c5c]'
    : variantClasses[props.variant],
]);
</script>

<template>
  <span :class="classes">
    <slot />
  </span>
</template>
