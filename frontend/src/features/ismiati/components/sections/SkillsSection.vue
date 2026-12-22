<script setup>
import { computed, ref } from 'vue';
import SectionHeader from '../ui/SectionHeader.vue';
import BaseBadge from '../ui/BaseBadge.vue';

const props = defineProps({
  skillGroups: {
    type: Array,
    default: () => [],
  },
});

const activeCategory = ref('Semua');

const categories = computed(() => [
  'Semua',
  ...props.skillGroups.map((group) => group.category),
]);

const visibleGroups = computed(() => {
  if (activeCategory.value === 'Semua') return props.skillGroups;
  return props.skillGroups.filter((group) => group.category === activeCategory.value);
});

const totalVisibleSkills = computed(() =>
  visibleGroups.value.reduce((sum, group) => sum + (group.items?.length || 0), 0)
);
</script>

<template>
  <section id="keahlian" class="scroll-mt-24 lg:scroll-mt-8 ismi-card p-6 sm:p-9">
    <SectionHeader
      eyebrow="03 · Kompetensi"
      title="Keahlian & Bidang Fokus"
      subtitle="Kombinasi keterampilan interpersonal, administrasi proyek IT, analisis sistem, dan perancangan antarmuka."
    >
      <template #actions>
        <BaseBadge variant="neutral" size="sm">
          {{ totalVisibleSkills }} keahlian ditampilkan
        </BaseBadge>
      </template>
    </SectionHeader>

    <div
      role="tablist"
      aria-label="Filter kategori keahlian"
      class="flex flex-wrap gap-2 mb-6"
    >
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        role="tab"
        :aria-selected="activeCategory === cat"
        class="px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-all cursor-pointer"
        :class="
          activeCategory === cat
            ? 'bg-gradient-to-r from-[#2563eb] via-[#6366f1] to-[#9333ea] text-white border-transparent shadow-[0_4px_16px_rgba(99,102,241,0.3)]'
            : 'bg-white/[0.04] text-slate-300 border-indigo-300/15 hover:border-purple-400/45 hover:text-white'
        "
        @click="activeCategory = cat"
      >
        {{ cat }}
      </button>
    </div>

    <div class="space-y-6">
      <div
        v-for="group in visibleGroups"
        :key="group.category"
        class="space-y-3"
      >
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-sm font-semibold text-indigo-200 tracking-wide">
            {{ group.category }}
          </h3>
          <span class="text-xs text-slate-400">
            {{ group.items.length }} item
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div
            v-for="skill in group.items"
            :key="skill.name"
            class="flex items-center justify-between gap-3 rounded-2xl border border-indigo-300/15 bg-white/[0.03] px-4 py-3 hover:border-purple-400/40 hover:bg-white/[0.05] transition-colors"
          >
            <span class="text-sm font-medium text-slate-100">
              {{ skill.name }}
            </span>
            <BaseBadge
              :variant="group.category.includes('Technical') ? 'primary' : 'accent'"
              size="sm"
            >
              {{ skill.level }}
            </BaseBadge>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
