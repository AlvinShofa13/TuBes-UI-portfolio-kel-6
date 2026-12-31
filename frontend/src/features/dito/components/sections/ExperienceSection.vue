<script setup>
import { ref } from 'vue';
import ExperienceDetailModal from '@/components/ExperienceDetailModal.vue';

defineProps({
  experiences: {
    type: Array,
    default: () => [],
  },
  certifications: {
    type: Array,
    default: () => [],
  },
});

const selectedExperience = ref(null);

function openExperienceDetail(exp) {
  selectedExperience.value = exp;
}

function closeExperienceDetail() {
  selectedExperience.value = null;
}
</script>

<template>
  <section class="scroll-mt-24 space-y-6">
    <div>
      <p class="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
        Rekam Jejak
      </p>
      <h2 class="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
        Pengalaman &amp; Sertifikasi
      </h2>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
      <div class="bg-[#0d1430]/80 backdrop-blur-sm border border-white/10 rounded-2xl p-6 sm:p-8 shadow-lg">
        <EmptyState
          v-if="!experiences.length"
          title="Belum ada pengalaman"
          description="Data pengalaman kerja dan organisasi belum ditambahkan untuk Nandito."
          :show-action="false"
        />
        <ol v-else class="relative border-l-2 border-slate-700/80 ml-3 space-y-8">
          <li
            v-for="item in experiences"
            :key="item.id"
            class="pl-6 relative"
          >
            <span
              :class="[
                'absolute -left-[9px] top-1.5 w-4 h-4 rounded-full border-2 border-[#0d1430]',
                item.current ? 'bg-blue-500 ring-4 ring-blue-500/25' : 'bg-slate-600',
              ]"
              aria-hidden="true"
            />

            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-base sm:text-lg font-semibold text-white">
                {{ item.role }}
              </h3>
              <BaseBadge :variant="item.current ? 'success' : 'neutral'" :dot="item.current" size="sm">
                {{ item.period }}
              </BaseBadge>
            </div>

            <p class="mt-0.5 text-sm font-medium text-sky-400">
              {{ item.organization || item.company }}
            </p>

            <p class="mt-2 text-sm text-slate-300 leading-relaxed">
              {{ item.description || item.summary }}
            </p>

            <button
              type="button"
              class="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 cursor-pointer transition-colors"
              @click="openExperienceDetail(item)"
            >
              Lihat Detail
              <span aria-hidden="true">&rarr;</span>
            </button>
          </li>
        </ol>
      </div>

      <aside class="space-y-4">
        <div
          v-for="cert in certifications"
          :key="cert.id"
          class="bg-[#0d1430]/80 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-lg relative overflow-hidden"
        >
          <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-400" aria-hidden="true" />

          <div class="flex items-start gap-3.5">
            <div class="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-400/30 text-sky-400 flex items-center justify-center shrink-0">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <BaseBadge variant="primary" size="sm">Sertifikasi Kompetensi</BaseBadge>
              <h3 class="mt-2 text-base font-bold text-white">
                {{ cert.title }}
              </h3>
              <p class="mt-0.5 text-sm text-slate-300">
                {{ cert.issuer }}
              </p>
            </div>
          </div>

          <p class="mt-4 pt-4 border-t border-white/10 text-xs text-slate-400 leading-relaxed">
            Sertifikasi kompetensi resmi di bidang perancangan aset dan pengembangan game 3D.
          </p>
        </div>
      </aside>
    </div>

    <ExperienceDetailModal
      :open="Boolean(selectedExperience)"
      :experience="selectedExperience"
      theme="dito"
      @close="closeExperienceDetail"
    />
  </section>
</template>
