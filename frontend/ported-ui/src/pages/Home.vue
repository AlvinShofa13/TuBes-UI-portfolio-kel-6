<template>
  <div class="min-h-screen relative overflow-hidden">
    <div class="absolute inset-0 grid-bg opacity-60" />
    <div class="absolute -top-40 -left-40 w-96 h-96 rounded-full blur-3xl opacity-30" :style="{ background: 'radial-gradient(circle, #3b82f6, transparent)' }" />
    <div class="absolute top-20 right-0 w-96 h-96 rounded-full blur-3xl opacity-20" :style="{ background: 'radial-gradient(circle, #8b5cf6, transparent)' }" />

    <header class="relative z-10 flex items-center justify-between px-6 py-4 backdrop-blur-sm">
      <div class="font-display text-lg font-semibold tracking-wide">
        <span :style="{ color: '#3b82f6' }">KELOMPOK</span> <span :style="{ color: '#fff' }">6</span>
      </div>
      <nav class="flex gap-8 text-sm" :style="{ color: '#9aa3b2' }">
        <a href="/" class="hover:text-white transition-colors">Beranda</a>
        <a href="/#anggota" class="hover:text-white transition-colors">Anggota</a>
        <a href="/demo" class="hover:text-white transition-colors">Demo</a>
      </nav>
    </header>

    <main class="relative z-10 max-w-6xl mx-auto px-6 pt-8 pb-48">
      <div class="text-center mb-16">
        <p class="text-xs tracking-[0.4em] mb-3" :style="{ color: '#22d3ee' }">TEAM PORTFOLIO</p>
        <h1 class="font-display text-4xl md:text-6xl font-bold mb-3" :style="{ color: '#fff' }">KELOMPOK 6</h1>
        <p class="text-base" :style="{ color: '#9aa3b2' }">Meet Our Team — Five Minds, One Vision</p>
      </div>

      <div
        id="anggota"
        class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 md:gap-10 justify-items-center items-end max-w-6xl mx-auto"
        :style="{ paddingBottom: '100px' }"
        @mouseleave="activeId = null"
      >
        <div
          v-for="(m, i) in members"
          :key="m.id"
          :style="{ opacity: 1, transform: 'translateY(0)', transition: 'all 0.5s', transitionDelay: (0.1 + i * 0.08) + 's' }"
        >
          <MemberCard
            :member="m"
            :active="activeId === m.id"
            :dimmed="activeId !== null && activeId !== m.id"
            :on-hover="() => activeId = m.id"
            :on-leave="() => {}"
            :on-click="() => navigate(`/anggota/${m.slug}`)"
          />
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { members } from '../data/members'
import MemberCard from '../components/MemberCard.vue'

const activeId = ref<string | null>(null)
const router = useRouter()
const navigate = (path: string) => router.push(path)
</script>