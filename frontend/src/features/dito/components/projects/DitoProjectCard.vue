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
    class="group bg-white border border-slate-200 hover:border-blue-300 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
  >
    <div class="relative h-40 bg-slate-100 border-b border-slate-100 overflow-hidden flex items-center justify-center p-5">
      <img
        v-if="coverImage && !imageError"
        :src="coverImage"
        :alt="project.title"
        class="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
        @error="imageError = true"
      />
      <span
        v-if="images.length > 1"
        class="absolute top-2 right-2 z-10 text-[10px] font-mono bg-slate-900/75 text-white px-2 py-0.5 rounded-full"
      >
        {{ images.length }} foto
      </span>
      <div v-else class="text-center px-3">
        <span class="inline-block text-[11px] font-mono uppercase tracking-wider text-blue-600/80 bg-white/90 border border-slate-200/80 px-2.5 py-0.5 rounded-md">
          {{ project.category }}
        </span>
        <p class="mt-2 text-xs font-medium text-slate-500 line-clamp-2 max-w-xs mx-auto">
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

      <h3 class="mt-3 text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
        {{ project.title }}
      </h3>

      <p class="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-2">
        {{ project.summary }}
      </p>

      <div v-if="visibleTech.length" class="mt-4 flex flex-wrap gap-1.5">
        <span
          v-for="tech in visibleTech"
          :key="tech"
          class="px-2 py-0.5 text-[11px] font-mono bg-slate-100 text-slate-600 rounded-md"
        >
          {{ tech }}
        </span>
        <span
          v-if="extraTechCount > 0"
          class="px-2 py-0.5 text-[11px] font-mono bg-slate-100 text-slate-500 rounded-md"
        >
          +{{ extraTechCount }}
        </span>
      </div>

      <div class="mt-auto pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
        <span class="text-xs text-slate-500 truncate">
          {{ project.role || 'Kontributor Utama' }}
        </span>

        <router-link
          :to="`/anggota/nandito/projects/${project.id}`"
          class="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 shrink-0"
          @click="emit('select', project)"
        >
          <span>Lihat Detail</span>
          <span aria-hidden="true">&rarr;</span>
        </router-link>
      </div>
    </div>
  </article>
</template>
