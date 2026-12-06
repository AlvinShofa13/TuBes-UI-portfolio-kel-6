<script setup>
defineProps({
  eyebrow: {
    type: String,
    default: '',
  },
  title: {
    type: String,
    required: true,
  },
  subtitle: {
    type: String,
    default: '',
  },
  align: {
    type: String,
    default: 'left',
    validator: (v) => ['left', 'center'].includes(v),
  },
});
</script>

<template>
  <div
    class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-6"
    :class="align === 'center' ? 'sm:flex-col sm:items-center text-center' : ''"
  >
    <div class="max-w-2xl">
      <p
        v-if="eyebrow"
        class="text-xs font-semibold uppercase tracking-[0.18em] text-[#c26d53] mb-2"
      >
        {{ eyebrow }}
      </p>
      <h2 class="ismi-heading text-2xl sm:text-3xl font-semibold text-[#1e293b]">
        {{ title }}
      </h2>
      <p v-if="subtitle" class="text-sm sm:text-base text-[#64748b] mt-2">
        {{ subtitle }}
      </p>
    </div>

    <div v-if="$slots.actions" class="shrink-0">
      <slot name="actions" />
    </div>
  </div>
</template>
