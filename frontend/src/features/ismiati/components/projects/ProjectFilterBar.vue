<script setup>
import { computed } from 'vue';
import BaseButton from '../ui/BaseButton.vue';

const props = defineProps({
  search: {
    type: String,
    default: '',
  },
  category: {
    type: String,
    default: 'Semua',
  },
  categories: {
    type: Array,
    default: () => [
      'Semua',
      'Enterprise Architecture',
      'System Analysis',
      'UI/UX Design',
      'Business Process',
      'Project Management',
    ],
  },
  sortBy: {
    type: String,
    default: 'default',
  },
  onlyBookmarked: {
    type: Boolean,
    default: false,
  },
  bookmarkCount: {
    type: Number,
    default: 0,
  },
  shownCount: {
    type: Number,
    default: 0,
  },
  totalCount: {
    type: Number,
    default: 0,
  },
});

const emit = defineEmits([
  'update:search',
  'update:category',
  'update:sortBy',
  'update:onlyBookmarked',
  'reset',
]);

const hasActiveFilter = computed(
  () =>
    props.search.trim() !== '' ||
    props.category !== 'Semua' ||
    props.onlyBookmarked ||
    props.sortBy !== 'default'
);
</script>

<template>
  <div class="space-y-4">
    <div class="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_180px] gap-3">
      <div class="relative">
        <label for="ismi-project-search" class="sr-only">Cari proyek</label>
        <input
          id="ismi-project-search"
          type="search"
          :value="search"
          placeholder="Cari judul, metode (TOGAF, BPMN, Figma), atau kategori..."
          class="w-full rounded-full bg-[#090d20]/80 border border-indigo-300/20 px-4 py-2.5 pr-10 text-sm text-slate-100 placeholder:text-slate-400 focus:border-purple-400/60 focus:outline-none transition-colors"
          @input="emit('update:search', $event.target.value)"
        />
        <button
          v-if="search"
          type="button"
          class="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white px-1 cursor-pointer"
          aria-label="Hapus kata kunci pencarian"
          @click="emit('update:search', '')"
        >
          ✕
        </button>
      </div>

      <div>
        <label for="ismi-project-sort" class="sr-only">Urutkan proyek</label>
        <select
          id="ismi-project-sort"
          :value="sortBy"
          class="w-full rounded-full bg-[#090d20]/80 border border-indigo-300/20 px-4 py-2.5 text-sm text-slate-100 focus:border-purple-400/60 focus:outline-none cursor-pointer"
          @change="emit('update:sortBy', $event.target.value)"
        >
          <option value="default" class="bg-[#0b0f24]">Urutan Default</option>
          <option value="title-asc" class="bg-[#0b0f24]">Judul (A – Z)</option>
          <option value="title-desc" class="bg-[#0b0f24]">Judul (Z – A)</option>
        </select>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Filter kategori proyek">
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        :aria-pressed="category === cat"
        class="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-all cursor-pointer"
        :class="
          category === cat
            ? 'bg-gradient-to-r from-[#2563eb] via-[#6366f1] to-[#9333ea] text-white border-transparent shadow-[0_4px_14px_rgba(99,102,241,0.3)]'
            : 'bg-white/[0.04] text-slate-300 border-indigo-300/15 hover:border-purple-400/45 hover:text-white'
        "
        @click="emit('update:category', cat)"
      >
        {{ cat }}
      </button>

      <button
        type="button"
        :aria-pressed="onlyBookmarked"
        class="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-all inline-flex items-center gap-1.5 cursor-pointer"
        :class="
          onlyBookmarked
            ? 'bg-purple-500/30 text-purple-100 border-purple-400/60'
            : 'bg-white/[0.04] text-slate-300 border-indigo-300/15 hover:border-purple-400/45 hover:text-white'
        "
        @click="emit('update:onlyBookmarked', !onlyBookmarked)"
      >
        <span aria-hidden="true">{{ onlyBookmarked ? '★' : '☆' }}</span>
        <span>Tersimpan ({{ bookmarkCount }})</span>
      </button>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-400">
      <p aria-live="polite">
        Menampilkan <strong class="text-slate-100">{{ shownCount }}</strong> dari
        <strong class="text-slate-100">{{ totalCount }}</strong> proyek
      </p>

      <BaseButton
        v-if="hasActiveFilter"
        variant="ghost"
        size="sm"
        @click="emit('reset')"
      >
        Reset Filter
      </BaseButton>
    </div>
  </div>
</template>
