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
  primary: 'bg-blue-500/15 text-blue-200 border-blue-400/30',
  accent: 'bg-purple-500/15 text-purple-200 border-purple-400/35',
  neutral: 'bg-white/[0.06] text-slate-300 border-white/12',
  success: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30',
  warning: 'bg-amber-500/15 text-amber-200 border-amber-400/30',
  danger: 'bg-rose-500/15 text-rose-200 border-rose-400/30',
};

const sizeClasses = {
  sm: 'text-xs px-3 py-1',
  md: 'text-xs sm:text-sm px-3.5 py-1.5',
};

const classes = computed(() => [
  'inline-flex items-center gap-1.5 rounded-full border font-medium leading-none transition-all',
  sizeClasses[props.size],
  props.active
    ? 'bg-gradient-to-r from-[#2563eb] via-[#6366f1] to-[#9333ea] text-white border-transparent shadow-sm'
    : variantClasses[props.variant],
]);
</script>

<template>
  <span :class="classes">
    <slot />
  </span>
</template>
