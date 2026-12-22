<script setup>
import { computed, ref, watch } from 'vue';
import SectionHeader from '../ui/SectionHeader.vue';
import BaseButton from '../ui/BaseButton.vue';
import ExperienceCard from './ExperienceCard.vue';

const props = defineProps({
  experiences: {
    type: Array,
    default: () => [],
  },
});

const activeFilter = ref('Semua');
const expandedIds = ref([]);

watch(
  () => props.experiences,
  (list) => {
    if (list.length && expandedIds.value.length === 0) {
      expandedIds.value = [list[0].id];
    }
  },
  { immediate: true }
);

const filters = computed(() => [
  'Semua',
  ...new Set(props.experiences.map((item) => item.organization)),
]);

const filteredExperiences = computed(() => {
  if (activeFilter.value === 'Semua') return props.experiences;
  return props.experiences.filter((item) => item.organization === activeFilter.value);
});

const allExpanded = computed(
  () =>
    filteredExperiences.value.length > 0 &&
    filteredExperiences.value.every((item) => expandedIds.value.includes(item.id))
);

function toggleItem(id) {
  if (expandedIds.value.includes(id)) {
    expandedIds.value = expandedIds.value.filter((item) => item !== id);
  } else {
    expandedIds.value = [...expandedIds.value, id];
  }
}

function toggleAll() {
  if (allExpanded.value) {
    expandedIds.value = [];
  } else {
    expandedIds.value = filteredExperiences.value.map((item) => item.id);
  }
}
</script>

<template>
  <section id="pengalaman" class="scroll-mt-24 lg:scroll-mt-8 ismi-card p-6 sm:p-9">
    <SectionHeader
      eyebrow="02 · Riwayat Kerja"
      title="Pengalaman Profesional"
      subtitle="Klik setiap kartu pengalaman untuk membuka rincian tanggung jawab dan area kontribusi."
    >
      <template #actions>
        <BaseButton variant="outline" size="sm" @click="toggleAll">
          {{ allExpanded ? 'Tutup Semua' : 'Buka Semua' }}
        </BaseButton>
      </template>
    </SectionHeader>

    <div
      role="tablist"
      aria-label="Filter pengalaman berdasarkan instansi"
      class="flex flex-wrap gap-2 mb-6"
    >
      <button
        v-for="org in filters"
        :key="org"
        type="button"
        role="tab"
        :aria-selected="activeFilter === org"
        class="px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-all cursor-pointer"
        :class="
          activeFilter === org
            ? 'bg-gradient-to-r from-[#2563eb] via-[#6366f1] to-[#9333ea] text-white border-transparent shadow-[0_4px_16px_rgba(99,102,241,0.3)]'
            : 'bg-white/[0.04] text-slate-300 border-indigo-300/15 hover:border-purple-400/45 hover:text-white'
        "
        @click="activeFilter = org"
      >
        {{ org }}
      </button>
    </div>

    <div class="space-y-4">
      <ExperienceCard
        v-for="exp in filteredExperiences"
        :key="exp.id"
        :experience="exp"
        :expanded="expandedIds.includes(exp.id)"
        @toggle="toggleItem"
      />
    </div>
  </section>
</template>
