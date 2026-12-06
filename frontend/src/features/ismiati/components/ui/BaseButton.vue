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
  primary: 'bg-[#0f4c5c] text-white hover:bg-[#0b3a47] border border-transparent shadow-xs',
  secondary: 'bg-[#e8f3f5] text-[#0f4c5c] hover:bg-[#d6eaee] border border-transparent',
  outline: 'bg-white text-slate-700 border border-slate-200 hover:border-[#0f4c5c] hover:text-[#0f4c5c]',
  ghost: 'bg-transparent text-slate-600 border border-transparent hover:bg-slate-100 hover:text-slate-900',
  danger: 'bg-[#b91c1c] text-white hover:bg-[#991b1b] border border-transparent',
};

const sizeClasses = {
  sm: 'text-xs px-3 py-1.5 rounded-lg gap-1.5',
  md: 'text-sm px-4 py-2 rounded-lg gap-2',
  lg: 'text-sm px-5 py-2.5 rounded-xl gap-2',
};

const isDisabled = computed(() => props.disabled || props.loading);

const classes = computed(() => [
  'inline-flex items-center justify-center font-medium transition-colors cursor-pointer select-none',
  variantClasses[props.variant],
  sizeClasses[props.size],
  isDisabled.value ? 'opacity-55 pointer-events-none' : 'active:scale-[0.99]',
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
