<template>
  <div class="min-h-screen relative overflow-hidden">
    <div class="absolute inset-0 grid-bg opacity-40" />
    <header class="relative z-10 flex items-center justify-between px-8 py-6">
      <router-link to="/" class="font-display text-lg font-semibold">
        <span :style="{ color: '#3b82f6' }">KELOMPOK</span> <span :style="{ color: '#fff' }">6</span>
      </router-link>
      <button @click="router.push('/')" class="text-sm px-4 py-2 rounded-lg border" :style="{ borderColor: 'rgba(255,255,255,0.15)', color: '#9aa3b2' }">
        ← Back to team
      </button>
    </header>

    <div v-if="!member" class="min-h-screen flex items-center justify-center">
      <div class="text-center">
        <p class="text-xl mb-4">Member not found.</p>
        <router-link to="/" class="underline" :style="{ color: '#3b82f6' }">Back</router-link>
      </div>
    </div>

    <main v-else class="relative z-10 max-w-5xl mx-auto px-6 py-12 grid md:grid-cols-[260px_1fr] gap-10">
      <div class="flex flex-col items-center">
        <div
          class="w-56 h-72 rounded-2xl overflow-hidden border relative"
          :style="{ borderColor: 'rgba(59,130,246,0.6)', boxShadow: '0 0 30px rgba(59,130,246,0.3)' }"
        >
          <div class="absolute inset-0 flex items-center justify-center text-4xl font-display" :style="{ background: 'linear-gradient(160deg,#0d1430,#050816)', color: '#e6eaf2' }">
            {{ member.initials }}
          </div>
          <img :src="member.photo" :alt="member.name" class="absolute inset-0 w-full h-full object-cover" @error="(e) => ((e.target as HTMLImageElement).style.display = 'none')" />
        </div>
        <h2 class="font-display text-2xl mt-6 text-center">{{ member.name }}</h2>
        <p class="text-sm mt-1 font-mono" :style="{ color: '#8b5cf6' }">NIM {{ member.nim }}</p>
        <div class="flex gap-3 mt-4">
          <a v-for="s in member.socialLinks" :key="s.label" :href="s.url" class="text-xs px-3 py-1.5 rounded-md border" :style="{ borderColor: 'rgba(255,255,255,0.15)', color: '#9aa3b2' }">
            {{ s.label }}
          </a>
        </div>
      </div>

      <div class="space-y-8">
        <section>
          <h3 class="font-display text-lg mb-2" :style="{ color: '#22d3ee' }">About</h3>
          <p :style="{ color: '#9aa3b2' }">{{ member.description }}</p>
        </section>
        <section>
          <h3 class="font-display text-lg mb-3" :style="{ color: '#22d3ee' }">Skills</h3>
          <div class="flex flex-wrap gap-2">
            <span v-for="s in member.skills" :key="s" class="text-xs px-3 py-1.5 rounded-md" :style="{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.3)', color: '#e6eaf2' }">
              {{ s }}
            </span>
          </div>
        </section>
        <section>
          <h3 class="font-display text-lg mb-3" :style="{ color: '#22d3ee' }">Projects</h3>
          <div class="space-y-3">
            <div v-for="p in member.projects" :key="p.title" class="p-4 rounded-xl border" :style="{ borderColor: 'rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)' }">
              <p class="font-medium">{{ p.title }}</p>
              <p class="text-sm mt-1" :style="{ color: '#9aa3b2' }">{{ p.description }}</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { members } from '../data/members'

const route = useRoute()
const router = useRouter()
const member = computed(() => members.find(m => m.slug === route.params.slug))
</script>