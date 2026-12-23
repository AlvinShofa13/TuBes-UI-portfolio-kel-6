<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import '@/features/ismiati/styles/ismiati.css';
import { resolveAssetUrl } from '@/api/client';
import { fetchIsmiatiProfile } from '@/features/ismiati/api/ismiatiApi';
import { useBookmarks } from '@/features/ismiati/composables/useBookmarks';
import { useMemberContent } from '@/composables/useMemberContent';
import ToastNotification from '@/features/ismiati/components/ui/ToastNotification.vue';
import HeroAboutSection from '@/features/ismiati/components/sections/HeroAboutSection.vue';
import ExperienceSection from '@/features/ismiati/components/sections/ExperienceSection.vue';
import SkillsSection from '@/features/ismiati/components/sections/SkillsSection.vue';
import ProjectShowcaseSection from '@/features/ismiati/components/sections/ProjectShowcaseSection.vue';
import ContactSection from '@/features/ismiati/components/sections/ContactSection.vue';

const navItems = [
  { id: 'profil', label: 'Profil & Pendidikan' },
  { id: 'pengalaman', label: 'Pengalaman' },
  { id: 'keahlian', label: 'Keahlian' },
  { id: 'proyek', label: 'Proyek Pilihan' },
  { id: 'kontak', label: 'Kontak' },
];

const activeSection = ref('profil');
const mobileMenuOpen = ref(false);
const photoUrl = '/assets/members/ismiati.jpg';
const photoError = ref(false);

const profile = ref(null);
const profileLoading = ref(true);
const profileError = ref('');
const { bookmarkCount } = useBookmarks();
const {
  experiences,
  groupedSkills,
  loading: contentLoading,
  error: contentError,
  reload: reloadContent,
} = useMemberContent('ismi');

let sectionObserver = null;

function setupSectionObserver() {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
  sectionObserver?.disconnect();

  sectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]?.target?.id) {
        activeSection.value = visible[0].target.id;
      }
    },
    { rootMargin: '-20% 0px -55% 0px', threshold: [0.1, 0.35] }
  );

  navItems.forEach((item) => {
    const el = document.getElementById(item.id);
    if (el) sectionObserver.observe(el);
  });
}

async function loadProfile() {
  profileLoading.value = true;
  profileError.value = '';
  try {
    profile.value = await fetchIsmiatiProfile();
  } catch (err) {
    profileError.value = err.message || 'Gagal memuat data profil Ismiati.';
  } finally {
    profileLoading.value = false;
    await nextTick();
    setupSectionObserver();
  }
}

function scrollToSection(id) {
  activeSection.value = id;
  mobileMenuOpen.value = false;
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

onMounted(() => {
  loadProfile();
  setupSectionObserver();
});

onBeforeUnmount(() => {
  sectionObserver?.disconnect();
});
</script>

<template>
  <div class="ismiati-theme min-h-screen" data-theme="ismiati">
    <header class="lg:hidden sticky top-0 z-30 bg-[#080a18]/85 backdrop-blur-md border-b border-indigo-300/15">
      <div class="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <BaseButton to="/" variant="outline" size="sm">
          <span aria-hidden="true">←</span>
          <span>Beranda</span>
        </BaseButton>
        <span class="ismi-heading text-base font-semibold text-slate-50 truncate min-w-0 flex-1 text-center">
          {{ profile?.name || 'Ismiati Andini' }}
        </span>
        <BaseButton
          variant="outline"
          size="sm"
          :aria-expanded="mobileMenuOpen"
          aria-controls="ismi-mobile-nav"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          {{ mobileMenuOpen ? 'Tutup' : 'Menu' }}
        </BaseButton>
      </div>

      <nav
        v-if="mobileMenuOpen"
        id="ismi-mobile-nav"
        aria-label="Navigasi mobile"
        class="border-t border-indigo-300/15 bg-[#0c0f24]/95 px-4 py-3 flex flex-wrap gap-2"
      >
        <button
          v-for="item in navItems"
          :key="item.id"
          type="button"
          class="px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer"
          :class="
            activeSection === item.id
              ? 'bg-gradient-to-r from-[#2563eb] via-[#6366f1] to-[#9333ea] text-white border-transparent'
              : 'bg-white/[0.04] text-slate-300 border-white/12 hover:border-purple-400/50 hover:text-white'
          "
          @click="scrollToSection(item.id)"
        >
          {{ item.label }}
        </button>
      </nav>
    </header>

    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div class="grid grid-cols-1 lg:grid-cols-[276px_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
        <aside class="lg:sticky lg:top-8 space-y-6">
          <div class="hidden lg:block">
            <BaseButton to="/" variant="outline" size="sm">
              <span aria-hidden="true">←</span>
              <span>Beranda Kelompok 6</span>
            </BaseButton>
          </div>

          <div class="ismi-card p-6 relative overflow-hidden">
            <div
              class="pointer-events-none absolute -top-16 -right-16 w-40 h-40 rounded-full blur-3xl opacity-30"
              style="background: radial-gradient(circle, #8b5cf6 0%, #2563eb 55%, transparent 75%)"
              aria-hidden="true"
            />

            <div class="relative flex items-center lg:flex-col lg:items-start gap-4">
              <div
                class="w-18 h-18 lg:w-24 lg:h-24 rounded-2xl overflow-hidden border border-purple-400/35 bg-gradient-to-br from-[#1e2959] via-[#271b59] to-[#0f172a] flex items-center justify-center shrink-0 shadow-[0_8px_24px_rgba(99,102,241,0.28)]"
              >
                <img
                  v-if="!photoError"
                  :src="resolveAssetUrl(profile?.photo || photoUrl)"
                  :alt="`Foto ${profile?.name || 'Ismiati Andini'}`"
                  class="w-full h-full object-cover object-top"
                  @error="photoError = true"
                />
                <span v-else class="ismi-heading text-xl lg:text-2xl font-semibold text-indigo-100">
                  {{ profile?.initials || 'IA' }}
                </span>
              </div>

              <div class="min-w-0">
                <BaseBadge variant="accent" size="sm">Kelompok 6</BaseBadge>
                <h1 class="ismi-heading ismi-gradient-text text-2xl font-semibold mt-2 leading-tight">
                  {{ profile?.name || 'Ismiati Andini' }}
                </h1>
                <p class="text-xs font-mono text-blue-300/90 mt-1">
                  NIM {{ profile?.nim || '1020423000056' }}
                </p>
              </div>
            </div>

            <p class="relative text-sm text-slate-300 mt-4 leading-relaxed">
              {{ profile?.headline || 'IT Project Administrator | System Analyst & UI/UX Designer' }}
            </p>
            <p class="relative text-xs text-slate-400 mt-1.5">
              {{ profile?.location || 'Kota Depok, Jawa Barat' }}
            </p>

            <nav aria-label="Navigasi portofolio" class="relative hidden lg:flex flex-col gap-1 mt-6 pt-5 border-t border-indigo-300/15">
              <a
                v-for="item in navItems"
                :key="item.id"
                :href="`#${item.id}`"
                class="ismi-nav-link px-3 py-2 rounded-r-xl text-sm flex items-center justify-between gap-2"
                :class="{ 'is-active': activeSection === item.id }"
                @click.prevent="scrollToSection(item.id)"
              >
                <span>{{ item.label }}</span>
                <span
                  v-if="item.id === 'proyek' && bookmarkCount > 0"
                  class="text-[11px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-200 border border-purple-400/35"
                  :title="`${bookmarkCount} proyek tersimpan`"
                >
                  ★ {{ bookmarkCount }}
                </span>
              </a>
            </nav>

            <div class="relative mt-6 pt-5 border-t border-indigo-300/15 flex flex-wrap gap-2">
              <BaseButton size="sm" variant="primary" @click="scrollToSection('proyek')">
                Lihat Proyek
              </BaseButton>
              <BaseButton size="sm" variant="secondary" @click="scrollToSection('kontak')">
                Hubungi
              </BaseButton>
            </div>
          </div>
        </aside>

        <div class="min-w-0 space-y-10">
          <main class="space-y-8">
            <LoadingSkeleton v-if="profileLoading" variant="profile" label="Memuat profil Ismiati..." />

            <ErrorState
              v-else-if="profileError"
              title="Gagal memuat data profil"
              :message="profileError"
              :retrying="profileLoading"
              @retry="loadProfile"
            />

            <template v-else-if="profile">
              <HeroAboutSection :profile="profile" @navigate="scrollToSection" />

              <LoadingSkeleton
                v-if="contentLoading"
                variant="cards"
                :count="2"
                label="Memuat pengalaman dan keahlian..."
              />

              <ErrorState
                v-else-if="contentError"
                title="Gagal memuat pengalaman & keahlian"
                :message="contentError"
                :retrying="contentLoading"
                @retry="reloadContent"
              />

              <template v-else>
                <ExperienceSection :experiences="experiences" />

                <SkillsSection :skill-groups="groupedSkills" />
              </template>
            </template>

            <ProjectShowcaseSection />

            <ContactSection :contact="profile?.contact" />
          </main>

          <footer class="pt-6 border-t border-indigo-300/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-slate-400">
            <p>Ismiati Andini · NIM {{ profile?.nim || '1020423000056' }} · Portofolio Kelompok 6</p>
            <RouterLink to="/" class="font-medium text-indigo-300 hover:text-purple-200 hover:underline transition-colors">
              ← Kembali ke Beranda Kelompok
            </RouterLink>
          </footer>
        </div>
      </div>
    </div>

    <ToastNotification />
  </div>
</template>
