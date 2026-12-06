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
  primary: 'bg-[#0f766e] text-white hover:bg-[#115e59] border border-transparent shadow-xs',
  secondary: 'bg-[#f0fdfa] text-[#0f766e] hover:bg-[#ccfbf1] border border-[#99f6e4]/70',
  outline: 'bg-white text-[#1e293b] border border-[#e7e5e4] hover:border-[#0f766e] hover:text-[#0f766e]',
  ghost: 'bg-transparent text-[#64748b] border border-transparent hover:bg-[#f5f1eb] hover:text-[#1e293b]',
  danger: 'bg-[#b91c1c] text-white hover:bg-[#991b1b] border border-transparent',
};

const sizeClasses = {
  sm: 'text-xs px-3.5 py-1.5 rounded-full gap-1.5',
  md: 'text-sm px-5 py-2 rounded-full gap-2',
  lg: 'text-sm px-6 py-2.5 rounded-full gap-2',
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
