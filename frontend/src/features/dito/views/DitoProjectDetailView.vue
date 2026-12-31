<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getDitoProjectById } from '@/features/dito/api/ditoProjectsApi';
import { resolveAssetUrl } from '@/api/client';

const route = useRoute();
const router = useRouter();

const project = ref(null);
const loading = ref(true);
const error = ref('');
const imageError = ref(false);

const categoryVariantMap = {
  'Web Development': 'web',
  'Game Development': 'game',
  'Technical Writing': 'writing',
};

const badgeVariant = computed(() => categoryVariantMap[project.value?.category] || 'primary');
const galleryImages = computed(() => {
  if (!project.value) return [];
  if (Array.isArray(project.value.images) && project.value.images.length) return project.value.images;
  return project.value.imageUrl ? [project.value.imageUrl] : [];
});
const coverImage = computed(() => resolveAssetUrl(galleryImages.value[0] || ''));

async function loadProject() {
  loading.value = true;
  error.value = '';
  imageError.value = false;

  try {
    project.value = await getDitoProjectById(route.params.id);
  } catch (err) {
    project.value = null;
    error.value = err?.message || 'Detail proyek tidak dapat dimuat.';
  } finally {
    loading.value = false;
  }
}

watch(
  () => route.params.id,
  () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    loadProject();
  },
  { immediate: true }
);
</script>

<template>
  <div class="min-h-screen bg-[#050816] text-slate-100 flex flex-col relative overflow-x-clip" data-theme="dito">
    <div class="pointer-events-none fixed inset-0 grid-bg opacity-50" aria-hidden="true" />
    <div
      class="pointer-events-none fixed -top-40 -left-40 w-96 h-96 rounded-full blur-3xl opacity-25"
      style="background: radial-gradient(circle, #3b82f6, transparent)"
      aria-hidden="true"
    />
    <div
      class="pointer-events-none fixed top-24 right-0 w-96 h-96 rounded-full blur-3xl opacity-20"
      style="background: radial-gradient(circle, #8b5cf6, transparent)"
      aria-hidden="true"
    />

    <header class="sticky top-0 z-40 bg-[#050816]/85 backdrop-blur-md border-b border-white/10">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <nav class="flex items-center gap-2 text-xs sm:text-sm min-w-0" aria-label="Breadcrumb">
          <router-link
            to="/anggota/nandito"
            class="inline-flex items-center gap-1.5 font-medium text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-white/15 hover:border-blue-400/50 hover:bg-blue-500/15 transition-colors shrink-0"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Portofolio Nandito</span>
          </router-link>
          <span class="text-slate-600 hidden sm:inline" aria-hidden="true">/</span>
          <span class="text-slate-400 truncate hidden sm:inline">
            {{ project?.title || 'Detail Proyek' }}
          </span>
        </nav>

        <router-link
          to="/admin/projects"
          class="text-xs font-semibold text-sky-300 bg-blue-500/15 hover:bg-blue-500/25 border border-blue-400/35 px-3 py-2 rounded-lg transition-colors shrink-0"
        >
          Kelola Admin
        </router-link>
      </div>
    </header>

    <main class="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <LoadingSkeleton v-if="loading" variant="detail" />

      <div v-else-if="error" class="py-8 space-y-6 text-center">
        <ErrorState
          title="Detail Proyek Tidak Tersedia"
          :message="error"
          @retry="loadProject"
        />
        <BaseButton variant="ghost" size="sm" @click="router.push('/anggota/nandito')">
          &larr; Kembali ke Halaman Portofolio
        </BaseButton>
      </div>

      <article v-else-if="project" class="space-y-8">
        <div class="bg-[#0d1430]/80 backdrop-blur-sm border border-white/10 rounded-2xl p-6 sm:p-10 shadow-lg">
          <div class="flex flex-wrap items-center gap-2.5">
            <BaseBadge :variant="badgeVariant">
              {{ project.category }}
            </BaseBadge>
            <span v-if="project.period" class="text-xs font-mono text-slate-400">
              {{ project.period }}
            </span>
          </div>

          <h1 class="mt-3 text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
            {{ project.title }}
          </h1>

          <p class="mt-3 text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl">
            {{ project.summary }}
          </p>

          <div
            v-if="project.demoUrl || project.repoUrl"
            class="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center gap-3"
          >
            <a
              v-if="project.demoUrl"
              :href="project.demoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-500 transition-colors"
            >
              <span>Buka Live Demo</span>
              <span aria-hidden="true">&nearr;</span>
            </a>
            <a
              v-if="project.repoUrl"
              :href="project.repoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-white/5 text-slate-200 border border-white/15 hover:bg-white/10 transition-colors"
            >
              <span>Repositori Kode</span>
              <span aria-hidden="true">&nearr;</span>
            </a>
          </div>
        </div>

        <figure class="bg-[#0d1430]/80 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden shadow-lg">
          <div class="relative min-h-60 sm:min-h-80 bg-[#070d22] flex items-center justify-center p-6">
            <img
              v-if="coverImage && !imageError"
              :src="coverImage"
              :alt="project.title"
              class="absolute inset-0 w-full h-full object-cover"
              @error="imageError = true"
            />
            <div v-else class="text-center max-w-md space-y-2.5">
              <div class="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-400/30 text-sky-400 flex items-center justify-center mx-auto shadow-xs">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p class="text-xs font-mono uppercase tracking-wider text-slate-400">
                Placeholder Dokumentasi Visual
              </p>
              <p class="text-sm font-medium text-slate-200">
                {{ project.visualLabel || 'Pratinjau Antarmuka & Dokumentasi Proyek' }}
              </p>
            </div>
          </div>
          <figcaption class="px-6 py-3 bg-[#0a0f24] border-t border-white/10 text-xs text-slate-400">
            {{ project.visualLabel || `Dokumentasi visual untuk ${project.title}` }}
          </figcaption>
        </figure>

        <section v-if="galleryImages.length > 1" class="bg-[#0d1430]/80 backdrop-blur-sm border border-white/10 rounded-2xl p-5 sm:p-6 shadow-lg space-y-4">
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
              Galeri Foto Project
            </h2>
            <span class="text-xs font-mono text-slate-400">{{ galleryImages.length }}/5 foto</span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <img
              v-for="(img, idx) in galleryImages"
              :key="`${img}-${idx}`"
              :src="resolveAssetUrl(img)"
              :alt="`${project.title} foto ${idx + 1}`"
              class="w-full h-32 sm:h-40 object-cover rounded-xl border border-white/10"
            />
          </div>
        </section>

        <div class="grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-6 items-start">
          <div class="bg-[#0d1430]/80 backdrop-blur-sm border border-white/10 rounded-2xl p-6 sm:p-8 shadow-lg space-y-8">
            <section>
              <h2 class="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
                01 &middot; Latar Belakang
              </h2>
              <p class="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed">
                {{ project.background || 'Proyek ini dikembangkan untuk menjawab kebutuhan fungsional dan efisiensi sistem yang terstruktur.' }}
              </p>
            </section>

            <section class="pt-6 border-t border-white/10">
              <h2 class="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
                02 &middot; Tujuan Proyek
              </h2>
              <p class="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed">
                {{ project.objective || 'Menghadirkan solusi yang andal, mudah digunakan, dan terdokumentasi dengan baik.' }}
              </p>
            </section>

            <section v-if="project.features?.length" class="pt-6 border-t border-white/10">
              <h2 class="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
                03 &middot; Fitur Utama
              </h2>
              <ul class="mt-3 space-y-2.5">
                <li
                  v-for="(feature, idx) in project.features"
                  :key="idx"
                  class="flex items-start gap-2.5 text-sm sm:text-base text-slate-300"
                >
                  <svg class="w-5 h-5 text-sky-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>{{ feature }}</span>
                </li>
              </ul>
            </section>

            <section class="pt-6 border-t border-white/10">
              <h2 class="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
                04 &middot; Kontribusi Saya
              </h2>
              <div class="mt-3 p-4 sm:p-5 rounded-xl bg-blue-500/10 border-l-4 border-blue-500 text-sm sm:text-base text-slate-200 leading-relaxed">
                {{ project.contribution || 'Bertanggung jawab langsung pada perancangan, implementasi teknis, serta pengujian kualitas hasil akhir.' }}
              </div>
            </section>
          </div>

          <aside class="space-y-5">
            <div class="bg-[#0d1430]/80 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-lg space-y-4 text-sm">
              <h3 class="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
                Informasi Proyek
              </h3>

              <div>
                <p class="text-xs text-slate-400">Peran</p>
                <p class="mt-0.5 font-semibold text-white">
                  {{ project.role || 'Pengembang Utama' }}
                </p>
              </div>

              <div v-if="project.period">
                <p class="text-xs text-slate-400">Periode Pengerjaan</p>
                <p class="mt-0.5 font-medium text-slate-200">{{ project.period }}</p>
              </div>

              <div>
                <p class="text-xs text-slate-400">Kategori</p>
                <p class="mt-0.5 font-medium text-slate-200">{{ project.category }}</p>
              </div>
            </div>

            <div v-if="project.techStack?.length" class="bg-[#0d1430]/80 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-lg">
              <h3 class="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
                Teknologi &amp; Alat
              </h3>
              <div class="mt-3 flex flex-wrap gap-2">
                <span
                  v-for="tech in project.techStack"
                  :key="tech"
                  class="px-2.5 py-1 text-xs font-mono bg-white/[0.06] text-slate-200 border border-white/10 rounded-lg"
                >
                  {{ tech }}
                </span>
              </div>
            </div>

            <div class="bg-[#0d1430]/80 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-lg space-y-3">
              <p class="text-sm font-semibold text-white">Jelajahi Proyek Lainnya</p>
              <p class="text-xs text-slate-400 leading-relaxed">
                Lihat karya pengembangan web, game 3D, atau dokumentasi teknis lainnya di halaman utama portofolio.
              </p>
              <BaseButton
                variant="secondary"
                size="sm"
                block
                @click="router.push('/anggota/nandito')"
              >
                &larr; Semua Proyek Nandito
              </BaseButton>
            </div>
          </aside>
        </div>
      </article>
    </main>
  </div>
</template>
