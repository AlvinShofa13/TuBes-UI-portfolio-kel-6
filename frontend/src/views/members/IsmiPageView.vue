<script setup>
import { ref } from 'vue';
import '@/features/ismiati/styles/ismiati.css';
import BaseButton from '@/features/ismiati/components/ui/BaseButton.vue';
import BaseBadge from '@/features/ismiati/components/ui/BaseBadge.vue';
import SectionHeader from '@/features/ismiati/components/ui/SectionHeader.vue';
import ToastNotification from '@/features/ismiati/components/ui/ToastNotification.vue';

const navItems = [
  { id: 'profil', label: 'Profil & Pendidikan', eyebrow: '01 · Profil' },
  { id: 'pengalaman', label: 'Pengalaman', eyebrow: '02 · Riwayat Kerja' },
  { id: 'keahlian', label: 'Keahlian', eyebrow: '03 · Kompetensi' },
  { id: 'proyek', label: 'Proyek Pilihan', eyebrow: '04 · Portofolio' },
  { id: 'kontak', label: 'Kontak', eyebrow: '05 · Terhubung' },
];

const activeSection = ref('profil');
const mobileMenuOpen = ref(false);
const photoUrl = '/assets/members/ismiati.jpg';
const photoError = ref(false);

function scrollToSection(id) {
  activeSection.value = id;
  mobileMenuOpen.value = false;
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
</script>

<template>
  <div class="ismiati-theme min-h-screen">
    <header class="lg:hidden sticky top-0 z-30 bg-[#faf8f5]/95 backdrop-blur border-b border-[#e7e5e4]">
      <div class="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <BaseButton to="/" variant="outline" size="sm">
          <span aria-hidden="true">←</span>
          <span>Beranda</span>
        </BaseButton>
        <span class="ismi-heading text-base font-semibold text-[#1e293b] truncate">
          Ismiati Andini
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
        class="border-t border-[#e7e5e4] bg-white px-4 py-3 flex flex-wrap gap-2"
      >
        <button
          v-for="item in navItems"
          :key="item.id"
          type="button"
          class="px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer"
          :class="
            activeSection === item.id
              ? 'bg-[#c26d53] text-white border-[#c26d53]'
              : 'bg-[#faf8f5] text-[#64748b] border-[#e7e5e4] hover:border-[#0f766e] hover:text-[#0f766e]'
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

          <div class="ismi-card p-6">
            <div class="flex items-center lg:flex-col lg:items-start gap-4">
              <div
                class="w-16 h-16 lg:w-20 lg:h-20 rounded-2xl overflow-hidden border border-[#e7e5e4] bg-[#f0fdfa] flex items-center justify-center shrink-0"
              >
                <img
                  v-if="!photoError"
                  :src="photoUrl"
                  alt="Foto Ismiati Andini"
                  class="w-full h-full object-cover"
                  @error="photoError = true"
                />
                <span v-else class="ismi-heading text-xl lg:text-2xl font-semibold text-[#0f766e]">
                  IA
                </span>
              </div>

              <div class="min-w-0">
                <BaseBadge variant="accent" size="sm">Kelompok 6</BaseBadge>
                <h1 class="ismi-heading text-2xl font-semibold text-[#1e293b] mt-2 leading-tight">
                  Ismiati Andini
                </h1>
                <p class="text-xs font-mono text-[#0f766e] mt-1">NIM 1020423000056</p>
              </div>
            </div>

            <p class="text-sm text-[#64748b] mt-4 leading-relaxed">
              IT Project Administrator · System Analyst &amp; UI/UX Designer
            </p>
            <p class="text-xs text-[#64748b] mt-2">
              Kota Depok, Jawa Barat
            </p>

            <nav aria-label="Navigasi portofolio" class="hidden lg:flex flex-col gap-1 mt-6 pt-5 border-t border-[#e7e5e4]">
              <a
                v-for="item in navItems"
                :key="item.id"
                :href="`#${item.id}`"
                class="ismi-nav-link px-3 py-2 rounded-r-xl text-sm"
                :class="{ 'is-active': activeSection === item.id }"
                @click.prevent="scrollToSection(item.id)"
              >
                {{ item.label }}
              </a>
            </nav>

            <div class="mt-6 pt-5 border-t border-[#e7e5e4] flex flex-wrap gap-2">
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
            <section id="profil" class="scroll-mt-24 lg:scroll-mt-8 ismi-card p-6 sm:p-9">
              <SectionHeader
                eyebrow="01 · Profil"
                title="Tentang Ismiati Andini"
                subtitle="S1 Sistem Informasi — Telkom University Jakarta"
              />
              <p class="text-sm sm:text-base text-[#64748b] max-w-2xl">
                Kerangka halaman Warm Editorial Light sudah aktif. Konten profil lengkap,
                pendidikan, dan keahlian akan diisi pada Step 5.
              </p>
            </section>

            <section
              v-for="section in navItems.slice(1)"
              :id="section.id"
              :key="section.id"
              class="scroll-mt-24 lg:scroll-mt-8 ismi-card p-6 sm:p-9"
            >
              <SectionHeader
                :eyebrow="section.eyebrow"
                :title="section.label"
                :subtitle="`Bagian ${section.label.toLowerCase()} akan diisi pada tahap berikutnya.`"
              />
            </section>
          </main>

          <footer class="pt-6 border-t border-[#e7e5e4] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-[#64748b]">
            <p>Ismiati Andini · NIM 1020423000056 · Portofolio Kelompok 6</p>
            <RouterLink to="/" class="font-medium text-[#0f766e] hover:text-[#115e59] hover:underline">
              ← Kembali ke Beranda Kelompok
            </RouterLink>
          </footer>
        </div>
      </div>
    </div>

    <ToastNotification />
  </div>
</template>
