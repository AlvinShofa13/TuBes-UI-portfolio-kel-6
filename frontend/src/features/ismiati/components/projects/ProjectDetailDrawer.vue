<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { fetchIsmiatiProjectBySlug } from '../../api/ismiatiApi';
import { resolveAssetUrl } from '@/api/client';

const props = defineProps({
  slug: {
    type: String,
    default: null,
  },
  bookmarked: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close', 'navigate', 'toggle-bookmark']);

const detail = ref(null);
const prevProject = ref(null);
const nextProject = ref(null);
const loading = ref(false);
const error = ref('');
const evidenceImageFailed = ref(false);
const lightboxOpen = ref(false);

const detailImages = computed(() => {
  if (!detail.value) return [];
  if (Array.isArray(detail.value.images) && detail.value.images.length) return detail.value.images;
  const fallback = detail.value.visualPreview?.image || detail.value.imageUrl || '';
  return fallback ? [fallback] : [];
});
const evidenceImageSrc = computed(() => resolveAssetUrl(detailImages.value[0] || ''));

async function loadDetail(targetSlug) {
  evidenceImageFailed.value = false;
  lightboxOpen.value = false;

  if (!targetSlug) {
    detail.value = null;
    prevProject.value = null;
    nextProject.value = null;
    error.value = '';
    return;
  }

  loading.value = true;
  error.value = '';
  try {
    const res = await fetchIsmiatiProjectBySlug(targetSlug);
    detail.value = res.project;
    prevProject.value = res.prev;
    nextProject.value = res.next;
  } catch (err) {
    error.value = err.message || 'Gagal memuat detail proyek.';
  } finally {
    loading.value = false;
  }
}

function handleKeydown(event) {
  if (event.key !== 'Escape') return;
  if (lightboxOpen.value) {
    lightboxOpen.value = false;
    return;
  }
  if (props.slug) {
    emit('close');
  }
}

watch(
  () => props.slug,
  (newSlug) => {
    if (newSlug) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeydown);
      loadDetail(newSlug);
    } else {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeydown);
    }
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  document.body.style.overflow = '';
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="slug"
      class="ismiati-theme fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      :aria-label="detail?.title || 'Detail Proyek'"
    >
      <div
        class="fixed inset-0 bg-[#03040a]/75 backdrop-blur-sm transition-opacity"
        aria-hidden="true"
        @click="emit('close')"
      />

      <aside
        class="relative z-10 w-full max-w-2xl h-full flex flex-col bg-[#0a0d1f] border-l border-indigo-300/20 shadow-[0_0_60px_rgba(2,4,15,0.8)]"
      >
        <header class="shrink-0 flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-4 border-b border-indigo-300/15 bg-[#0c1026]/90 backdrop-blur">
          <BaseButton variant="outline" size="sm" @click="emit('close')">
            <span aria-hidden="true">←</span>
            <span>Kembali ke Daftar</span>
          </BaseButton>

          <div class="flex items-center gap-2">
            <BaseButton
              v-if="detail"
              :variant="bookmarked ? 'primary' : 'outline'"
              size="sm"
              @click="emit('toggle-bookmark', detail)"
            >
              <span aria-hidden="true">{{ bookmarked ? '★' : '☆' }}</span>
              <span>{{ bookmarked ? 'Tersimpan' : 'Simpan' }}</span>
            </BaseButton>
            <button
              type="button"
              class="w-9 h-9 rounded-full border border-indigo-300/20 bg-white/[0.04] text-slate-300 hover:text-white hover:border-purple-400/50 transition-colors cursor-pointer"
              aria-label="Tutup panel detail proyek"
              @click="emit('close')"
            >
              ✕
            </button>
          </div>
        </header>

        <div class="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-6">
          <LoadingSkeleton v-if="loading" variant="detail" label="Memuat detail proyek..." />

          <ErrorState
            v-else-if="error"
            title="Gagal memuat detail proyek"
            :message="error"
            :retrying="loading"
            @retry="loadDetail(slug)"
          />

          <template v-else-if="detail">
            <div class="space-y-3">
              <div class="flex flex-wrap items-center gap-2">
                <BaseBadge variant="accent" size="sm">{{ detail.category }}</BaseBadge>
                <span v-if="detail.period" class="text-xs font-mono text-blue-300/90">
                  {{ detail.period }}
                </span>
              </div>
              <h2 class="ismi-heading ismi-gradient-text text-2xl sm:text-3xl font-semibold leading-tight">
                {{ detail.title }}
              </h2>
              <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
                {{ detail.summary }}
              </p>
            </div>

            <div
              class="rounded-2xl border border-purple-400/25 p-5 sm:p-6 relative overflow-hidden"
              style="background: linear-gradient(135deg, rgba(37,99,235,0.18) 0%, rgba(99,102,241,0.14) 52%, rgba(147,51,234,0.2) 100%)"
            >
              <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
                <span class="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-200">
                  Dokumentasi Visual · Evidence
                </span>
                <BaseButton
                  v-if="evidenceImageSrc && !evidenceImageFailed"
                  variant="outline"
                  size="sm"
                  @click="lightboxOpen = true"
                >
                  Perbesar Gambar
                </BaseButton>
                <div v-else class="flex items-center gap-1.5" aria-hidden="true">
                  <span class="w-2.5 h-2.5 rounded-full bg-blue-400/60" />
                  <span class="w-2.5 h-2.5 rounded-full bg-indigo-400/60" />
                  <span class="w-2.5 h-2.5 rounded-full bg-purple-400/60" />
                </div>
              </div>

              <div
                v-if="evidenceImageSrc && !evidenceImageFailed"
                class="space-y-3"
              >
                <button
                  type="button"
                  class="block w-full overflow-hidden rounded-xl border border-white/15 bg-[#070a18] cursor-zoom-in"
                  :aria-label="`Perbesar gambar evidence ${detail.title}`"
                  @click="lightboxOpen = true"
                >
                  <img
                    :src="evidenceImageSrc"
                    :alt="detail.visualPreview?.label || detail.title"
                    class="w-full max-h-80 object-contain mx-auto"
                    @error="evidenceImageFailed = true"
                  />
                </button>
                <p class="text-xs sm:text-sm text-slate-200/85 leading-relaxed">
                  <strong class="text-white">{{ detail.visualPreview?.label }}:</strong>
                  {{ detail.visualPreview?.caption || detail.summary }}
                </p>
                <div v-if="detailImages.length > 1" class="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                  <img
                    v-for="(img, idx) in detailImages"
                    :key="`${img}-${idx}`"
                    :src="resolveAssetUrl(img)"
                    :alt="`${detail.title} foto ${idx + 1}`"
                    class="w-full h-20 sm:h-24 object-cover rounded-lg border border-white/10 cursor-zoom-in"
                    @click="lightboxOpen = true"
                  />
                </div>
              </div>

              <div v-else class="rounded-xl border border-white/12 bg-[#070a18]/75 p-5 space-y-2.5">
                <p class="ismi-heading text-lg font-semibold text-slate-50">
                  {{ detail.visualPreview?.label || detail.title }}
                </p>
                <p class="text-xs sm:text-sm text-slate-300/85 leading-relaxed">
                  {{ detail.visualPreview?.caption || detail.summary }}
                </p>
                <div class="pt-2 flex flex-wrap gap-1.5">
                  <span
                    v-for="tool in detail.methodsAndTools"
                    :key="tool"
                    class="text-[11px] px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-indigo-300/20 text-indigo-200"
                  >
                    {{ tool }}
                  </span>
                </div>
              </div>
            </div>

            <section class="space-y-2">
              <h3 class="text-xs font-semibold uppercase tracking-[0.16em] text-purple-300">
                Latar Belakang
              </h3>
              <p class="text-sm text-slate-200/90 leading-relaxed">
                {{ detail.background }}
              </p>
            </section>

            <section v-if="detail.objectives?.length" class="space-y-2.5">
              <h3 class="text-xs font-semibold uppercase tracking-[0.16em] text-purple-300">
                Tujuan Proyek
              </h3>
              <ul class="space-y-2">
                <li
                  v-for="(item, idx) in detail.objectives"
                  :key="idx"
                  class="flex items-start gap-2.5 text-sm text-slate-200/90 leading-relaxed"
                >
                  <span class="mt-2 w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" aria-hidden="true" />
                  <span>{{ item }}</span>
                </li>
              </ul>
            </section>

            <section v-if="detail.deliverables?.length" class="space-y-2.5">
              <h3 class="text-xs font-semibold uppercase tracking-[0.16em] text-purple-300">
                Fitur &amp; Deliverable Utama
              </h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div
                  v-for="(item, idx) in detail.deliverables"
                  :key="idx"
                  class="rounded-xl border border-indigo-300/15 bg-white/[0.03] px-3.5 py-3 text-sm text-slate-200/90 leading-snug"
                >
                  {{ item }}
                </div>
              </div>
            </section>

            <section v-if="detail.methodsAndTools?.length" class="space-y-2.5">
              <h3 class="text-xs font-semibold uppercase tracking-[0.16em] text-purple-300">
                Metode &amp; Teknologi
              </h3>
              <div class="flex flex-wrap gap-2">
                <BaseBadge v-for="tool in detail.methodsAndTools" :key="tool" variant="primary" size="sm">
                  {{ tool }}
                </BaseBadge>
              </div>
            </section>

            <section class="rounded-2xl border border-indigo-400/25 bg-indigo-500/10 p-5 space-y-2">
              <h3 class="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-200">
                Kontribusi Ismiati Andini
              </h3>
              <p class="text-sm text-slate-100/95 leading-relaxed">
                {{ detail.contribution }}
              </p>
            </section>
          </template>
        </div>

        <footer class="shrink-0 px-5 sm:px-7 py-4 border-t border-indigo-300/15 bg-[#0c1026]/90 flex flex-wrap items-center justify-between gap-3">
          <BaseButton
            v-if="prevProject"
            variant="outline"
            size="sm"
            @click="emit('navigate', prevProject.slug)"
          >
            <span aria-hidden="true">←</span>
            <span class="max-w-[170px] truncate">{{ prevProject.title }}</span>
          </BaseButton>
          <span v-else class="text-xs text-slate-500">Awal daftar proyek</span>

          <BaseButton
            v-if="nextProject"
            variant="primary"
            size="sm"
            @click="emit('navigate', nextProject.slug)"
          >
            <span class="max-w-[170px] truncate">{{ nextProject.title }}</span>
            <span aria-hidden="true">→</span>
          </BaseButton>
          <BaseButton v-else variant="secondary" size="sm" @click="emit('close')">
            Selesai
          </BaseButton>
        </footer>
      </aside>

      <div
        v-if="lightboxOpen && evidenceImageSrc"
        class="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
        @click.self="lightboxOpen = false"
      >
        <button
          type="button"
          class="absolute top-4 right-4 w-10 h-10 rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          aria-label="Tutup tampilan perbesar"
          @click="lightboxOpen = false"
        >
          ✕
        </button>
        <img
          :src="evidenceImageSrc"
          :alt="detail?.visualPreview?.label || detail?.title"
          class="max-w-full max-h-[88vh] rounded-2xl border border-indigo-300/25 shadow-2xl object-contain"
        />
      </div>
    </div>
  </Teleport>
</template>
