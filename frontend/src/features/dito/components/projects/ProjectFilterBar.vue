<script setup>
import { computed } from 'vue';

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
    default: () => ['Semua', 'Web Development', 'Game Development', 'Technical Writing'],
  },
  totalCount: {
    type: Number,
    default: 0,
  },
  filteredCount: {
    type: Number,
    default: 0,
  },
  searchPlaceholder: {
    type: String,
    default: 'Cari judul proyek, deskripsi, atau teknologi...',
  },
});

const emit = defineEmits(['update:search', 'update:category', 'reset']);

const hasActiveFilter = computed(
  () => props.search.trim() !== '' || (props.category && props.category !== 'Semua')
);

function clearSearch() {
  emit('update:search', '');
}

function handleReset() {
  emit('update:search', '');
  emit('update:category', 'Semua');
  emit('reset');
}
</script>

<template>
  <div class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div class="relative flex-1">
        <svg
          class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>

        <input
          :value="search"
          type="search"
          :placeholder="searchPlaceholder"
          aria-label="Cari proyek"
          class="w-full pl-10 pr-9 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none transition-colors"
          @input="emit('update:search', $event.target.value)"
        />

        <button
          v-if="search"
          type="button"
          class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
          aria-label="Bersihkan kata kunci"
          @click="clearSearch"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="flex items-center justify-between md:justify-end gap-3 text-xs text-slate-500 shrink-0">
        <span>
          Menampilkan <strong class="text-slate-800 font-semibold">{{ filteredCount }}</strong> dari
          <strong class="text-slate-800 font-semibold">{{ totalCount }}</strong> proyek
        </span>
        <button
          v-if="hasActiveFilter"
          type="button"
          class="text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
          @click="handleReset"
        >
          Reset
        </button>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Filter kategori proyek">
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        :aria-pressed="category === cat"
        :class="[
          'px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer',
          category === cat
            ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50',
        ]"
        @click="emit('update:category', cat)"
      >
        {{ cat }}
      </button>
    </div>
  </div>
</template>
