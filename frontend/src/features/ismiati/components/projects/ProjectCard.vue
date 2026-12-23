<script setup>
import { computed, ref, watch } from 'vue';
import { resolveAssetUrl } from '@/api/client';

const props = defineProps({
  project: {
    type: Object,
    required: true,
  },
  bookmarked: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['select', 'toggle-bookmark']);

const imageFailed = ref(false);
const projectImages = computed(() => {
  if (Array.isArray(props.project.images) && props.project.images.length) return props.project.images;
  const fallback = props.project.visualPreview?.image || props.project.imageUrl || '';
  return fallback ? [fallback] : [];
});
const thumbnailSrc = computed(() => resolveAssetUrl(projectImages.value[0] || ''));

watch(thumbnailSrc, () => {
  imageFailed.value = false;
});

function categoryVariant(category) {
  if (category === 'UI/UX Design') return 'accent';
  if (category === 'Enterprise Architecture' || category === 'System Analysis') return 'primary';
  return 'neutral';
}
</script>

<template>
  <article
    class="group flex flex-col justify-between rounded-2xl border border-indigo-300/15 bg-white/[0.03] p-5 sm:p-6 transition-all duration-200 hover:border-purple-400/45 hover:bg-white/[0.05] hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(37,99,235,0.16)]"
  >
    <div class="space-y-4">
      <div
        v-if="thumbnailSrc && !imageFailed"
        class="relative aspect-video w-full overflow-hidden rounded-xl border border-indigo-300/20 bg-[#070a18] cursor-pointer"
        @click="emit('select', project)"
      >
        <img
          :src="thumbnailSrc"
          :alt="`Evidence ${project.title}`"
          loading="lazy"
          class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          @error="imageFailed = true"
        />
        <div
          class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070a18]/55 via-transparent to-transparent"
          aria-hidden="true"
        />
        <span
          v-if="projectImages.length > 1"
          class="absolute top-2 right-2 text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/65 text-indigo-100 border border-white/15"
        >
          {{ projectImages.length }} foto
        </span>
      </div>

      <div class="flex items-start justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <BaseBadge :variant="categoryVariant(project.category)" size="sm">
            {{ project.category }}
          </BaseBadge>
          <span v-if="project.period" class="text-xs font-mono text-slate-400">
            {{ project.period }}
          </span>
        </div>

        <button
          type="button"
          class="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full border transition-all cursor-pointer"
          :class="
            bookmarked
              ? 'bg-purple-500/25 border-purple-400/60 text-purple-100 shadow-[0_0_14px_rgba(167,139,250,0.35)]'
              : 'bg-white/[0.04] border-indigo-300/20 text-slate-400 hover:border-purple-400/45 hover:text-purple-200'
          "
          :aria-pressed="bookmarked"
          :aria-label="
            bookmarked
              ? `Hapus ${project.title} dari tersimpan`
              : `Simpan ${project.title} ke favorit`
          "
          :title="bookmarked ? 'Tersimpan di favorit' : 'Simpan proyek'"
          @click.stop="emit('toggle-bookmark', project)"
        >
          <span aria-hidden="true" class="text-sm leading-none">{{ bookmarked ? '★' : '☆' }}</span>
        </button>
      </div>

      <div>
        <h3
          class="ismi-heading text-lg sm:text-xl font-semibold text-slate-50 leading-snug group-hover:text-indigo-200 transition-colors"
        >
          {{ project.title }}
        </h3>
        <div v-if="project.owners?.length > 1" class="flex flex-wrap gap-1.5 mt-2">
          <span
            v-for="owner in project.owners"
            :key="owner"
            class="text-[10px] uppercase px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/25 text-purple-200"
          >
            {{ owner }}
          </span>
        </div>
        <p class="text-sm text-slate-300/85 mt-2 leading-relaxed">
          {{ project.summary }}
        </p>
      </div>

      <div v-if="project.methodsAndTools?.length" class="flex flex-wrap gap-1.5">
        <span
          v-for="tool in project.methodsAndTools.slice(0, 4)"
          :key="tool"
          class="text-[11px] px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-300/15 text-indigo-200/90"
        >
          {{ tool }}
        </span>
      </div>
    </div>

    <div class="mt-5 pt-4 border-t border-indigo-300/12 flex items-center justify-between gap-3">
      <span class="text-xs text-slate-400">
        {{ project.deliverables?.length || 0 }} deliverable utama
      </span>
      <BaseButton variant="secondary" size="sm" @click="emit('select', project)">
        <span>Lihat Detail</span>
        <span aria-hidden="true">→</span>
      </BaseButton>
    </div>
  </article>
</template>
