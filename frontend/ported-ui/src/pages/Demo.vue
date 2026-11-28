<template>
  <div ref="containerRef" class="min-h-screen relative overflow-hidden">
    <div class="absolute inset-0 grid-bg opacity-60" />
    <div class="absolute -top-40 -left-40 w-96 h-96 rounded-full blur-3xl opacity-30" :style="{ background: 'radial-gradient(circle, #3b82f6, transparent)' }" />

    <header class="relative z-10 flex items-center justify-between px-8 py-6">
      <div class="font-display text-lg font-semibold">
        <span :style="{ color: '#3b82f6' }">KELOMPOK</span> <span :style="{ color: '#fff' }">6</span>
        <span class="ml-3 text-xs" :style="{ color: '#9aa3b2' }">/ DEMO MODE</span>
      </div>
      <a href="/" class="text-sm" :style="{ color: '#9aa3b2' }">Exit demo</a>
    </header>

    <div v-if="phase === 'intro'" class="absolute inset-0 flex items-center justify-center z-20">
      <h1 class="font-display text-5xl md:text-7xl font-bold" :style="{ color: '#fff', textShadow: '0 0 40px rgba(59,130,246,0.6)' }">
        {{ caption }}
      </h1>
    </div>

    <main v-if="phase === 'cards' || phase === 'interact' || phase === 'click'" class="relative z-10 max-w-6xl mx-auto px-6 pt-24 pb-24">
      <div class="text-center mb-16">
        <p class="text-xs tracking-[0.4em] mb-4" :style="{ color: '#22d3ee' }">TEAM PORTFOLIO</p>
        <h1 class="font-display text-5xl md:text-7xl font-bold mb-4" :style="{ color: '#fff' }">KELOMPOK 6</h1>
        <p class="text-lg" :style="{ color: '#9aa3b2' }">Meet Our Team — Five Minds, One Vision</p>
        <p class="mt-6 text-sm" :style="{ color: '#8b5cf6' }">{{ caption }}</p>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 md:gap-8 justify-items-center items-end max-w-6xl mx-auto">
        <div v-for="m in members" :key="m.id" :ref="el => setCardRef(m.id, el as HTMLDivElement | null)">
          <MemberCard
            :member="m"
            :active="activeId === m.id"
            :dimmed="activeId !== null && activeId !== m.id"
            :on-hover="() => {}"
            :on-leave="() => {}"
            :on-click="() => {}"
          />
        </div>
      </div>
    </main>

    <div v-if="phase === 'profile'" class="relative z-10 max-w-3xl mx-auto mt-24 p-10 rounded-2xl border text-center" :style="{ borderColor: 'rgba(59,130,246,0.4)', background: 'rgba(255,255,255,0.03)' }">
      <div class="w-24 h-24 mx-auto rounded-full flex items-center justify-center text-2xl font-display" :style="{ background: 'linear-gradient(135deg,rgba(59,130,246,0.3),rgba(139,92,246,0.3))', border: '1px solid rgba(255,255,255,0.2)' }">
        {{ members[0].initials }}
      </div>
      <p class="text-sm mt-2 font-mono" :style="{ color: '#8b5cf6' }">NIM {{ members[0].nim }}</p>
      <h2 class="font-display text-3xl mt-6">{{ members[0].name }}</h2>
      <p class="font-mono" :style="{ color: '#8b5cf6' }">NIM {{ members[0].nim }}</p>
      <p class="mt-4" :style="{ color: '#9aa3b2' }">{{ members[0].description }}</p>
    </div>

    <div v-if="cursor.visible && phase !== 'intro' && phase !== 'profile'" class="absolute z-50 pointer-events-none" :style="{ left: cursor.x + 'px', top: cursor.y + 'px', width: '24px', height: '24px' }">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M5 3L19 12L12 13L9 20L5 3Z" fill="#fff" stroke="#3b82f6" stroke-width="1.5" />
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { members } from '../data/members'
import MemberCard from '../components/MemberCard.vue'

const activeId = ref<string | null>(null)
const cursor = ref({ x: -100, y: -100, visible: false })
const caption = ref('WELCOME TO KELOMPOK 6')
const phase = ref<'intro' | 'cards' | 'interact' | 'click' | 'profile'>('intro')
const containerRef = ref<HTMLDivElement | null>(null)
const cardRefs = ref<Record<string, HTMLDivElement | null>>({})
const timers = ref<number[]>([])

const setCardRef = (id: string, el: HTMLDivElement | null) => {
  cardRefs.value[id] = el
}

const moveCursorTo = (id: string) => {
  const el = cardRefs.value[id]
  const c = containerRef.value
  if (!el || !c) return
  const er = el.getBoundingClientRect()
  const cr = c.getBoundingClientRect()
  cursor.value = { x: er.left - cr.left + er.width / 2, y: er.top - cr.top + er.height / 2, visible: true }
}

onMounted(() => {
  const seq: { delay: number; fn: () => void }[] = []
  let acc = 0
  const add = (delay: number, fn: () => void) => { acc += delay; seq.push({ delay: acc, fn }) }

  add(0, () => { phase.value = 'intro'; caption.value = 'WELCOME TO KELOMPOK 6' })
  add(3000, () => { phase.value = 'cards'; caption.value = 'Meet Our Team' })
  add(3000, () => { phase.value = 'interact'; activeId.value = 'nandito'; moveCursorTo('nandito'); caption.value = 'Nandito Maulana Yedikar' })
  add(4000, () => { activeId.value = 'ismiati'; moveCursorTo('ismiati'); caption.value = 'Ismiati Andini' })
  add(4000, () => { activeId.value = 'azriel'; moveCursorTo('azriel'); caption.value = 'Azriel Sabiq' })
  add(4000, () => { activeId.value = 'ahmad-alvin'; moveCursorTo('ahmad-alvin'); caption.value = 'Ahmad Alvin Shofa' })
  add(4000, () => { activeId.value = 'alif'; moveCursorTo('alif'); caption.value = 'Alif Syailendra Mursalim' })
  add(4000, () => { phase.value = 'click'; caption.value = 'Opening profile…' })
  add(1500, () => { phase.value = 'profile' })

  seq.forEach(s => {
    const id = window.setTimeout(s.fn, s.delay)
    timers.value.push(id)
  })
})

onBeforeUnmount(() => {
  timers.value.forEach(clearTimeout)
})
</script>