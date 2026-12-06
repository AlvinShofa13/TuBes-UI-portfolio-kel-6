<script setup>
import { ref } from 'vue';
import '@/features/ismiati/styles/ismiati.css';
import BaseButton from '@/features/ismiati/components/ui/BaseButton.vue';
import BaseBadge from '@/features/ismiati/components/ui/BaseBadge.vue';
import SectionHeader from '@/features/ismiati/components/ui/SectionHeader.vue';
import ToastNotification from '@/features/ismiati/components/ui/ToastNotification.vue';

const navItems = [
  { id: 'profil', label: 'Profil', eyebrow: 'Tentang Saya' },
  { id: 'pengalaman', label: 'Pengalaman', eyebrow: 'Riwayat Profesional' },
  { id: 'keahlian', label: 'Keahlian', eyebrow: 'Kompetensi' },
  { id: 'proyek', label: 'Proyek', eyebrow: 'Portofolio Karya' },
  { id: 'kontak', label: 'Kontak', eyebrow: 'Terhubung' },
];

const activeSection = ref('profil');
const mobileMenuOpen = ref(false);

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
  <div class="ismiati-theme min-h-screen flex flex-col">
    <header class="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <BaseButton to="/" variant="outline" size="sm" class="shrink-0">
            <span aria-hidden="true">←</span>
            <span>Beranda</span>
          </BaseButton>
          <div class="hidden sm:flex items-center gap-2 min-w-0">
            <span class="h-4 w-px bg-slate-200" aria-hidden="true" />
            <span class="ismi-heading text-sm font-bold text-slate-900 truncate">
              Ismiati Andini
            </span>
          </div>
        </div>

        <nav aria-label="Navigasi portofolio Ismiati" class="hidden md:flex items-center gap-1">
          <a
            v-for="item in navItems"
            :key="item.id"
            :href="`#${item.id}`"
            class="ismi-nav-link px-3 py-1.5 rounded-lg text-sm font-medium"
            :class="{ 'is-active': activeSection === item.id }"
            @click.prevent="scrollToSection(item.id)"
          >
            {{ item.label }}
          </a>
        </nav>

        <BaseButton
          variant="outline"
          size="sm"
          class="md:hidden"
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
        class="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-wrap gap-2"
      >
        <a
          v-for="item in navItems"
          :key="item.id"
          :href="`#${item.id}`"
          class="ismi-nav-link px-3 py-1.5 rounded-lg text-sm font-medium"
          :class="{ 'is-active': activeSection === item.id }"
          @click.prevent="scrollToSection(item.id)"
        >
          {{ item.label }}
        </a>
      </nav>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 space-y-12">
      <section id="profil" class="scroll-mt-24 ismi-surface rounded-2xl p-6 sm:p-8">
        <div class="flex flex-wrap items-center gap-2 mb-3">
          <BaseBadge variant="accent">Portofolio Individu · Kelompok 6</BaseBadge>
          <BaseBadge variant="primary">NIM 1020423000056</BaseBadge>
        </div>
        <h1 class="ismi-heading text-3xl sm:text-4xl font-bold text-slate-900">
          Ismiati Andini
        </h1>
        <p class="text-slate-600 mt-3 max-w-2xl">
          IT Project Administrator | System Analyst &amp; UI/UX Designer — S1 Sistem Informasi,
          Telkom University Jakarta.
        </p>
      </section>

      <section
        v-for="section in navItems.slice(1)"
        :id="section.id"
        :key="section.id"
        class="scroll-mt-24 ismi-surface rounded-2xl p-6 sm:p-8"
      >
        <SectionHeader
          :eyebrow="section.eyebrow"
          :title="section.label"
          :subtitle="`Bagian ${section.label.toLowerCase()} akan diisi pada tahap berikutnya.`"
        />
      </section>
    </main>

    <footer class="border-t border-slate-200 bg-white">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-500">
        <p>Ismiati Andini · NIM 1020423000056 · Portofolio Kelompok 6</p>
        <RouterLink to="/" class="font-medium text-[#0f4c5c] hover:underline">
          ← Kembali ke Beranda Kelompok
        </RouterLink>
      </div>
    </footer>

    <ToastNotification />
  </div>
</template>
