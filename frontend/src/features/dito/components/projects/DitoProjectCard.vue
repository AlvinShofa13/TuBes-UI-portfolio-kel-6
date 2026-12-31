<script setup>
import { computed, ref } from 'vue';
import { resolveAssetUrl } from '@/api/client';

const props = defineProps({
  project: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['select']);
const imageError = ref(false);

const images = computed(() => {
  if (Array.isArray(props.project.images) && props.project.images.length) return props.project.images;
  return props.project.imageUrl ? [props.project.imageUrl] : [];
});
const coverImage = computed(() => resolveAssetUrl(images.value[0] || ''));

const categoryVariantMap = {
  'Web Development': 'web',
  'Game Development': 'game',
  'Technical Writing': 'writing',
};

const badgeVariant = computed(() => categoryVariantMap[props.project.category] || 'primary');

const visibleTech = computed(() => (props.project.techStack || []).slice(0, 4));
const extraTechCount = computed(() => Math.max(0, (props.project.techStack || []).length - 4));
</script>

<template>
  <article
    class="group bg-[#0d1430]/80 backdrop-blur-sm border border-white/10 hover:border-blue-400/55 rounded-2xl overflow-hidden shadow-lg hover:shadow-blue-950/50 transition-all flex flex-col"
  >
    <div class="relative h-40 bg-[#070d22] border-b border-white/10 overflow-hidden flex items-center justify-center p-5">
      <img
        v-if="coverImage && !imageError"
        :src="coverImage"
        :alt="project.title"
        class="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
        @error="imageError = true"
      />
      <span
        v-if="images.length > 1"
        class="absolute top-2 right-2 z-10 text-[10px] font-mono bg-[#050816]/85 border border-white/15 text-slate-100 px-2 py-0.5 rounded-full"
      >
        {{ images.length }} foto
      </span>
      <div v-if="!coverImage || imageError" class="text-center px-3">
        <span class="inline-block text-[11px] font-mono uppercase tracking-wider text-sky-300 bg-blue-500/15 border border-blue-400/30 px-2.5 py-0.5 rounded-md">
          {{ project.category }}
        </span>
        <p class="mt-2 text-xs font-medium text-slate-400 line-clamp-2 max-w-xs mx-auto">
          {{ project.visualLabel || 'Dokumentasi Visual Proyek' }}
        </p>
      </div>
    </div>

    <div class="p-6 flex-1 flex flex-col">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <BaseBadge :variant="badgeVariant" size="sm">
          {{ project.category }}
        </BaseBadge>
        <span v-if="project.period" class="text-xs font-mono text-slate-400">
          {{ project.period }}
        </span>
      </div>

      <h3 class="mt-3 text-lg font-bold text-white group-hover:text-sky-400 transition-colors leading-snug">
        {{ project.title }}
      </h3>

      <p class="mt-2 text-sm text-slate-300 leading-relaxed line-clamp-2">
        {{ project.summary }}
      </p>

      <div v-if="visibleTech.length" class="mt-4 flex flex-wrap gap-1.5">
        <span
          v-for="tech in visibleTech"
          :key="tech"
          class="px-2 py-0.5 text-[11px] font-mono bg-white/[0.06] text-slate-300 border border-white/10 rounded-md"
        >
          {{ tech }}
        </span>
        <span
          v-if="extraTechCount > 0"
          class="px-2 py-0.5 text-[11px] font-mono bg-white/[0.06] text-slate-400 border border-white/10 rounded-md"
        >
          +{{ extraTechCount }}
        </span>
      </div>

      <div class="mt-auto pt-5 border-t border-white/10 flex items-center justify-between gap-3">
        <span class="text-xs text-slate-400 truncate">
          {{ project.role || 'Kontributor Utama' }}
        </span>

        <router-link
          :to="`/anggota/nandito/projects/${project.id}`"
          class="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300 shrink-0 transition-colors"
          @click="emit('select', project)"
        >
          <span>Lihat Detail</span>
          <span aria-hidden="true">&rarr;</span>
        </router-link>
      </div>
    </div>
  </article>
</template>
