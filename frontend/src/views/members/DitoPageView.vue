<script setup>
import DitoNavbar from '@/features/dito/components/DitoNavbar.vue';
import { profileData } from '@/features/dito/data/profileData';
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
    <DitoNavbar />

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
      <section id="profil" class="scroll-mt-24 bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-xs">
        <p class="text-xs font-mono uppercase tracking-wider text-blue-600 font-semibold">
          NIM {{ profileData.nim }} &middot; {{ profileData.location }}
        </p>
        <h1 class="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          {{ profileData.fullName }}
        </h1>
        <p class="mt-2 text-base sm:text-lg font-medium text-slate-700">
          {{ profileData.headline }}
        </p>
        <p class="mt-4 max-w-3xl text-sm sm:text-base text-slate-600 leading-relaxed">
          {{ profileData.about }}
        </p>
      </section>

      <section id="pengalaman" class="scroll-mt-24 border border-dashed border-slate-300 rounded-2xl p-6 sm:p-8 bg-white/60">
        <h2 class="text-lg font-semibold text-slate-800">Pengalaman &amp; Sertifikasi</h2>
        <p class="mt-1 text-sm text-slate-500">Bagian timeline pengalaman dan sertifikasi profesi.</p>
      </section>

      <section id="keahlian" class="scroll-mt-24 border border-dashed border-slate-300 rounded-2xl p-6 sm:p-8 bg-white/60">
        <h2 class="text-lg font-semibold text-slate-800">Keahlian</h2>
        <p class="mt-1 text-sm text-slate-500">Bagian daftar technical skills dan soft skills.</p>
      </section>

      <section id="proyek" class="scroll-mt-24 border border-dashed border-slate-300 rounded-2xl p-6 sm:p-8 bg-white/60">
        <h2 class="text-lg font-semibold text-slate-800">Showcase Proyek</h2>
        <p class="mt-1 text-sm text-slate-500">Bagian katalog proyek terintegrasi REST API.</p>
      </section>

      <section id="kontak" class="scroll-mt-24 border border-dashed border-slate-300 rounded-2xl p-6 sm:p-8 bg-white/60">
        <h2 class="text-lg font-semibold text-slate-800">Kontak</h2>
        <p class="mt-1 text-sm text-slate-500">Bagian informasi kontak dan formulir pesan langsung.</p>
      </section>
    </main>

    <footer class="border-t border-slate-200 bg-white py-6">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <p>&copy; {{ new Date().getFullYear() }} {{ profileData.fullName }} &mdash; Kelompok 6 UI Lanjut</p>
        <router-link to="/" class="text-blue-600 hover:text-blue-700 font-medium">
          Kembali ke Beranda Kelompok
        </router-link>
      </div>
    </footer>
  </div>
</template>
