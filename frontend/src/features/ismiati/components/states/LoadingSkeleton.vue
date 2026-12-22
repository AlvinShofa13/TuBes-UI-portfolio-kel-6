<script setup>
defineProps({
  variant: {
    type: String,
    default: 'cards',
    validator: (v) => ['cards', 'profile', 'detail'].includes(v),
  },
  count: {
    type: Number,
    default: 3,
  },
  label: {
    type: String,
    default: 'Memuat data...',
  },
});
</script>

<template>
  <div role="status" aria-busy="true" :aria-label="label" class="space-y-4">
    <span class="sr-only">{{ label }}</span>

    <div
      v-if="variant === 'profile'"
      class="ismi-card p-6 sm:p-8 space-y-5 animate-pulse"
    >
      <div class="flex flex-wrap gap-2">
        <div class="h-6 w-28 rounded-full bg-indigo-400/15" />
        <div class="h-6 w-36 rounded-full bg-purple-400/15" />
      </div>
      <div class="h-8 w-2/3 rounded-lg bg-slate-200/12" />
      <div class="space-y-2.5">
        <div class="h-4 w-full rounded bg-slate-200/10" />
        <div class="h-4 w-5/6 rounded bg-slate-200/10" />
        <div class="h-4 w-3/4 rounded bg-slate-200/10" />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
        <div v-for="n in 3" :key="n" class="h-16 rounded-xl bg-white/[0.04] border border-indigo-300/10" />
      </div>
    </div>

    <div
      v-else-if="variant === 'detail'"
      class="space-y-5 animate-pulse"
    >
      <div class="h-6 w-32 rounded-full bg-purple-400/15" />
      <div class="h-8 w-4/5 rounded-lg bg-slate-200/15" />
      <div class="h-44 w-full rounded-2xl bg-indigo-400/10 border border-indigo-300/15" />
      <div class="space-y-2.5">
        <div class="h-4 w-full rounded bg-slate-200/10" />
        <div class="h-4 w-11/12 rounded bg-slate-200/10" />
        <div class="h-4 w-2/3 rounded bg-slate-200/10" />
      </div>
    </div>

    <div
      v-else
      class="grid grid-cols-1 md:grid-cols-2 gap-5"
    >
      <div
        v-for="n in count"
        :key="n"
        class="ismi-card p-6 space-y-4 animate-pulse"
      >
        <div class="flex items-center justify-between gap-3">
          <div class="h-6 w-28 rounded-full bg-purple-400/15" />
          <div class="h-7 w-7 rounded-full bg-white/[0.06]" />
        </div>
        <div class="h-6 w-4/5 rounded-lg bg-slate-200/15" />
        <div class="space-y-2">
          <div class="h-3.5 w-full rounded bg-slate-200/10" />
          <div class="h-3.5 w-3/4 rounded bg-slate-200/10" />
        </div>
        <div class="flex gap-2 pt-2">
          <div class="h-6 w-20 rounded-full bg-blue-400/12" />
          <div class="h-6 w-24 rounded-full bg-indigo-400/12" />
        </div>
      </div>
    </div>
  </div>
</template>
