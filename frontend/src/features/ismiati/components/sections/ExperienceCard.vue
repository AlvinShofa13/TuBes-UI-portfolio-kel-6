<script setup>
import { onBeforeUnmount, ref, watch } from 'vue';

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
const activeImage = ref(null);

function handleKeydown(event) {
  if (event.key === 'Escape') {
    activeImage.value = null;
  }
}

watch(activeImage, (img) => {
  if (img) {
    window.addEventListener('keydown', handleKeydown);
  } else {
    window.removeEventListener('keydown', handleKeydown);
  }
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown);
});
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
          <BaseBadge
            v-if="experience.type"
            :variant="experience.type === 'Magang' ? 'accent' : 'primary'"
            size="sm"
          >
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
          {{ experience.description || experience.summary }}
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
      <div v-if="experience.responsibilities?.length">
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

      <div v-if="experience.evidenceImages?.length" class="space-y-2.5 pt-1">
        <p class="text-xs font-semibold uppercase tracking-[0.14em] text-purple-300">
          Dokumentasi Kegiatan ({{ experience.evidenceImages.length }} Foto)
        </p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            v-for="(photo, idx) in experience.evidenceImages"
            :key="photo.src || idx"
            type="button"
            class="group relative aspect-[4/3] overflow-hidden rounded-xl border border-indigo-300/20 bg-[#070a18] cursor-zoom-in"
            :aria-label="`Perbesar ${photo.caption || 'dokumentasi kegiatan'}`"
            @click="activeImage = photo"
          >
            <img
              :src="photo.src"
              :alt="photo.caption || experience.organization"
              loading="lazy"
              class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div
              class="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent px-2.5 py-2 text-left"
            >
              <span class="text-[11px] text-slate-100/95">Klik untuk perbesar</span>
            </div>
          </button>
        </div>
      </div>

      <div v-if="experience.tags?.length" class="flex flex-wrap gap-2 pt-1">
        <BaseBadge v-for="tag in experience.tags" :key="tag" variant="neutral" size="sm">
          {{ tag }}
        </BaseBadge>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="activeImage"
        class="ismiati-theme fixed inset-0 z-[60] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8 gap-3"
        role="dialog"
        aria-modal="true"
        :aria-label="activeImage.caption || 'Dokumentasi kegiatan'"
        @click.self="activeImage = null"
      >
        <button
          type="button"
          class="absolute top-4 right-4 w-10 h-10 rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          aria-label="Tutup pratinjau foto"
          @click="activeImage = null"
        >
          ✕
        </button>
        <img
          :src="activeImage.src"
          :alt="activeImage.caption"
          class="max-w-full max-h-[82vh] rounded-2xl border border-indigo-300/25 shadow-2xl object-contain"
        />
        <p v-if="activeImage.caption" class="text-xs sm:text-sm text-slate-200 text-center">
          {{ activeImage.caption }}
        </p>
      </div>
    </Teleport>
  </article>
</template>
