<script setup>
import { computed } from 'vue';

const props = defineProps({
  variant: {
    type: String,
    default: 'primary',
    validator: (v) => ['primary', 'secondary', 'outline', 'ghost', 'danger'].includes(v),
  },
  size: {
    type: String,
    default: 'md',
    validator: (v) => ['sm', 'md', 'lg'].includes(v),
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
  to: {
    type: [String, Object],
    default: null,
  },
  href: {
    type: String,
    default: null,
  },
});

const variantClasses = {
  primary:
    'bg-gradient-to-r from-[#2563eb] via-[#6366f1] to-[#9333ea] text-white hover:brightness-110 border border-indigo-400/30 shadow-[0_6px_20px_rgba(99,102,241,0.3)]',
  secondary:
    'bg-indigo-500/15 text-indigo-100 hover:bg-indigo-500/25 border border-indigo-400/30',
  outline:
    'bg-white/[0.04] text-slate-200 border border-slate-400/20 hover:border-purple-400/50 hover:bg-white/[0.08] hover:text-white',
  ghost:
    'bg-transparent text-slate-300 border border-transparent hover:bg-white/[0.06] hover:text-white',
  danger:
    'bg-rose-600/90 text-white hover:bg-rose-600 border border-rose-400/30',
};

const sizeClasses = {
  sm: 'text-xs px-3.5 py-1.5 rounded-full gap-1.5',
  md: 'text-sm px-5 py-2 rounded-full gap-2',
  lg: 'text-sm px-6 py-2.5 rounded-full gap-2',
};

const isDisabled = computed(() => props.disabled || props.loading);

const classes = computed(() => [
  'inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer select-none',
  variantClasses[props.variant],
  sizeClasses[props.size],
  isDisabled.value ? 'opacity-50 pointer-events-none' : 'active:scale-[0.98]',
]);
</script>

<template>
  <RouterLink v-if="to" :to="to" :class="classes">
    <slot />
  </RouterLink>
  <a v-else-if="href" :href="href" :class="classes">
    <slot />
  </a>
  <button v-else :type="type" :disabled="isDisabled" :aria-busy="loading" :class="classes">
    <span
      v-if="loading"
      class="inline-block w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin"
      aria-hidden="true"
    />
    <slot />
  </button>
</template>
