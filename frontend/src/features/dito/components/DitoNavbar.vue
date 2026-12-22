<script setup>
import { ref } from 'vue';

const mobileMenuOpen = ref(false);

const navItems = [
  { label: 'Profil', href: '#profil' },
  { label: 'Pengalaman', href: '#pengalaman' },
  { label: 'Keahlian', href: '#keahlian' },
  { label: 'Proyek', href: '#proyek' },
  { label: 'Kontak', href: '#kontak' },
];

function scrollToSection(href) {
  mobileMenuOpen.value = false;
  const el = document.querySelector(href);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
</script>

<template>
  <header class="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200">
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <router-link
          to="/"
          class="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-blue-200 hover:bg-blue-50/60 transition-colors"
        >
          <span aria-hidden="true">&larr;</span>
          <span>Beranda Tim</span>
        </router-link>
        <span class="hidden sm:inline-block h-4 w-px bg-slate-200" />
        <span class="hidden sm:inline-block text-sm font-semibold text-slate-900 tracking-tight">
          Nandito M. Yedikar
        </span>
      </div>

      <nav class="hidden md:flex items-center gap-1" aria-label="Navigasi bagian portofolio">
        <a
          v-for="item in navItems"
          :key="item.href"
          :href="item.href"
          class="px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 hover:bg-slate-100/80 rounded-md transition-colors"
          @click.prevent="scrollToSection(item.href)"
        >
          {{ item.label }}
        </a>
      </nav>

      <div class="flex items-center gap-2">
        <router-link
          to="/anggota/nandito/admin"
          class="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-2 rounded-lg transition-colors"
        >
          Kelola Proyek
        </router-link>

        <button
          type="button"
          class="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          :aria-expanded="mobileMenuOpen"
          aria-label="Buka menu navigasi"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <svg v-if="!mobileMenuOpen" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>

    <div v-if="mobileMenuOpen" class="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
      <a
        v-for="item in navItems"
        :key="item.href"
        :href="item.href"
        class="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:text-blue-600 hover:bg-slate-50"
        @click.prevent="scrollToSection(item.href)"
      >
        {{ item.label }}
      </a>
      <router-link
        to="/anggota/nandito/admin"
        class="block mt-2 text-center text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-2 rounded-lg"
        @click="mobileMenuOpen = false"
      >
        Kelola Proyek (Admin)
      </router-link>
    </div>
  </header>
</template>
