<script setup>
import BaseBadge from '../ui/BaseBadge.vue';

defineProps({
  experience: {
    type: Object,
    required: true,
  },
  expanded: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['toggle']);
</script>

<template>
  <article
    class="rounded-2xl border transition-all duration-200 overflow-hidden"
    :class="
      expanded
        ? 'border-purple-400/40 bg-white/[0.05] shadow-[0_10px_28px_rgba(37,99,235,0.12)]'
        : 'border-indigo-300/15 bg-white/[0.025] hover:border-indigo-300/35'
    "
  >
    <button
      type="button"
      class="w-full text-left p-5 sm:p-6 flex items-start justify-between gap-4 cursor-pointer"
      :aria-expanded="expanded"
      :aria-controls="`exp-panel-${experience.id}`"
      @click="emit('toggle', experience.id)"
    >
      <div class="min-w-0 space-y-2">
        <div class="flex flex-wrap items-center gap-2">
          <BaseBadge :variant="experience.type === 'Magang' ? 'accent' : 'primary'" size="sm">
            {{ experience.type }}
          </BaseBadge>
          <span class="text-xs font-mono text-blue-300/90">
            {{ experience.period }}
          </span>
        </div>

        <div>
          <h3 class="ismi-heading text-lg sm:text-xl font-semibold text-slate-50 leading-snug">
            {{ experience.role }}
          </h3>
          <p class="text-sm text-indigo-200/90 mt-0.5">
            {{ experience.organization }} · {{ experience.location }}
          </p>
        </div>

        <p class="text-sm text-slate-300/80 leading-relaxed">
          {{ experience.summary }}
        </p>
      </div>

      <span
        class="shrink-0 w-8 h-8 rounded-full border border-indigo-300/20 bg-white/[0.04] text-indigo-200 flex items-center justify-center text-xs transition-transform duration-200 mt-1"
        :class="expanded ? 'rotate-180 border-purple-400/50 text-white' : ''"
        aria-hidden="true"
      >
        ▾
      </span>
    </button>

    <div
      v-if="expanded"
      :id="`exp-panel-${experience.id}`"
      class="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 border-t border-indigo-300/12 space-y-4"
    >
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.14em] text-purple-300 mb-2.5">
          Tanggung Jawab Utama
        </p>
        <ul class="space-y-2">
          <li
            v-for="(item, idx) in experience.responsibilities"
            :key="idx"
            class="flex items-start gap-2.5 text-sm text-slate-200/90 leading-relaxed"
          >
            <span class="mt-2 w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" aria-hidden="true" />
            <span>{{ item }}</span>
          </li>
        </ul>
      </div>

      <div v-if="experience.tags?.length" class="flex flex-wrap gap-2 pt-1">
        <BaseBadge v-for="tag in experience.tags" :key="tag" variant="neutral" size="sm">
          {{ tag }}
        </BaseBadge>
      </div>
    </div>
  </article>
</template>
