<script setup>
import DitoNavbar from '@/features/dito/components/DitoNavbar.vue';
import HeroAboutSection from '@/features/dito/components/sections/HeroAboutSection.vue';
import ExperienceSection from '@/features/dito/components/sections/ExperienceSection.vue';
import { profileData } from '@/features/dito/data/profileData';
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
    <DitoNavbar />

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
      <HeroAboutSection id="profil" :profile="profileData" />

      <ExperienceSection
        id="pengalaman"
        :experiences="profileData.experiences"
        :certifications="profileData.certifications"
      />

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
