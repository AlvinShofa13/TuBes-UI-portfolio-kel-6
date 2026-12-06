<script setup>
import { computed } from 'vue';

const props = defineProps({
  variant: {
    type: String,
    default: 'neutral',
  },
  size: {
    type: String,
    default: 'md',
  },
  dot: {
    type: Boolean,
    default: false,
  },
});

const variantMap = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  primary: 'bg-blue-50 text-blue-700 border-blue-200',
  web: 'bg-sky-50 text-sky-700 border-sky-200',
  game: 'bg-violet-50 text-violet-700 border-violet-200',
  writing: 'bg-teal-50 text-teal-700 border-teal-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
};

const dotMap = {
  neutral: 'bg-slate-400',
  primary: 'bg-blue-600',
  web: 'bg-sky-600',
  game: 'bg-violet-600',
  writing: 'bg-teal-600',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
};

const sizeMap = {
  sm: 'px-2 py-0.5 text-[11px]',
  md: 'px-2.5 py-1 text-xs',
};

const badgeClasses = computed(() => [
  'inline-flex items-center gap-1.5 font-medium border rounded-full leading-none whitespace-nowrap',
  variantMap[props.variant] || variantMap.neutral,
  sizeMap[props.size] || sizeMap.md,
]);

const dotClass = computed(() => [
  'w-1.5 h-1.5 rounded-full shrink-0',
  dotMap[props.variant] || dotMap.neutral,
]);
</script>

<template>
  <span :class="badgeClasses">
    <span v-if="dot" :class="dotClass" aria-hidden="true" />
    <slot />
  </span>
</template>
