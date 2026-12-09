<script setup>
defineProps({
  variant: {
    type: String,
    default: 'cards',
  },
  count: {
    type: Number,
    default: 3,
  },
});
</script>

<template>
  <div role="status" aria-live="polite" class="w-full">
    <span class="sr-only">Memuat data...</span>

    <div v-if="variant === 'detail'" class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 space-y-6 animate-pulse">
      <div class="h-5 w-32 bg-slate-200 rounded-full" />
      <div class="h-8 w-3/4 bg-slate-200 rounded-lg" />
      <div class="h-4 w-1/2 bg-slate-100 rounded" />
      <div class="h-56 w-full bg-slate-100 rounded-xl" />
      <div class="space-y-3 pt-2">
        <div class="h-4 w-full bg-slate-100 rounded" />
        <div class="h-4 w-11/12 bg-slate-100 rounded" />
        <div class="h-4 w-4/5 bg-slate-100 rounded" />
      </div>
    </div>

    <div v-else-if="variant === 'table'" class="bg-white border border-slate-200 rounded-2xl overflow-hidden animate-pulse">
      <div class="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between">
        <div class="h-4 w-36 bg-slate-200 rounded" />
        <div class="h-4 w-24 bg-slate-200 rounded" />
      </div>
      <div v-for="n in count" :key="n" class="px-6 py-4 border-b border-slate-100 last:border-0 flex items-center justify-between gap-4">
        <div class="space-y-2 flex-1">
          <div class="h-4 w-2/5 bg-slate-200 rounded" />
          <div class="h-3 w-3/5 bg-slate-100 rounded" />
        </div>
        <div class="h-6 w-24 bg-slate-100 rounded-full" />
        <div class="h-8 w-20 bg-slate-100 rounded-lg" />
      </div>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div
        v-for="n in count"
        :key="n"
        class="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 animate-pulse"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="h-5 w-28 bg-slate-200 rounded-full" />
          <div class="h-4 w-24 bg-slate-100 rounded" />
        </div>
        <div class="h-6 w-4/5 bg-slate-200 rounded-md" />
        <div class="space-y-2">
          <div class="h-3.5 w-full bg-slate-100 rounded" />
          <div class="h-3.5 w-5/6 bg-slate-100 rounded" />
        </div>
        <div class="flex gap-2 pt-2">
          <div class="h-5 w-16 bg-slate-100 rounded-md" />
          <div class="h-5 w-20 bg-slate-100 rounded-md" />
          <div class="h-5 w-14 bg-slate-100 rounded-md" />
        </div>
      </div>
    </div>
  </div>
</template>
