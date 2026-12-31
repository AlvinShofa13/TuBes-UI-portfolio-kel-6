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
  <header class="sticky top-0 z-40 bg-[#050816]/85 backdrop-blur-md border-b border-white/10">
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <router-link
          to="/"
          class="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-white/15 hover:border-blue-400/50 hover:bg-blue-500/15 transition-colors"
        >
          <span aria-hidden="true">&larr;</span>
          <span>Beranda Tim</span>
        </router-link>
        <span class="hidden sm:inline-block h-4 w-px bg-white/15" />
        <span class="hidden sm:inline-block text-sm font-semibold text-white tracking-tight">
          Nandito M. Yedikar
        </span>
      </div>

      <nav class="hidden md:flex items-center gap-1" aria-label="Navigasi bagian portofolio">
        <a
          v-for="item in navItems"
          :key="item.href"
          :href="item.href"
          class="px-3 py-1.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 rounded-md transition-colors"
          @click.prevent="scrollToSection(item.href)"
        >
          {{ item.label }}
        </a>
      </nav>

      <div class="flex items-center gap-2">
        <router-link
          to="/admin/projects"
          class="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 bg-blue-500/15 hover:bg-blue-500/25 border border-blue-400/35 px-3 py-2 rounded-lg transition-colors"
        >
          Kelola Admin
        </router-link>

        <button
          type="button"
          class="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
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

    <div v-if="mobileMenuOpen" class="md:hidden border-t border-white/10 bg-[#0a0f24] px-4 py-3 space-y-1">
      <a
        v-for="item in navItems"
        :key="item.href"
        :href="item.href"
        class="block px-3 py-2 rounded-md text-sm font-medium text-slate-200 hover:text-white hover:bg-white/10"
        @click.prevent="scrollToSection(item.href)"
      >
        {{ item.label }}
      </a>
      <router-link
        to="/admin/projects"
        class="block mt-2 text-center text-xs font-semibold text-sky-300 bg-blue-500/15 border border-blue-400/35 px-3 py-2 rounded-lg"
        @click="mobileMenuOpen = false"
      >
        Kelola Admin
      </router-link>
    </div>
  </header>
</template>
