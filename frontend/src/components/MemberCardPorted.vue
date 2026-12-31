<template>
  <button
    type="button"
    @click="onClick()"
    @mouseenter="onHover()"
    @mouseleave="onLeave()"
    @focus="onHover()"
    @blur="onLeave()"
    @touchstart="onHover()"
    class="relative group flex flex-col items-center text-center focus:outline-none w-full max-w-[164px]"
    :style="buttonStyle"
  >
    <div
      class="relative rounded-2xl overflow-hidden border transition-all duration-300 group"
      :style="cardStyle"
    >
      <div class="absolute inset-0 grid-bg opacity-40" />
      <div class="absolute inset-0 flex items-center justify-center z-10">
        <div
          class="initials-box w-20 h-20 rounded-full flex items-center justify-center text-2xl font-display font-semibold"
          :style="avatarStyle"
        >
          {{ initials }}
        </div>
      </div>
      <div
        v-if="member.photo"
        class="avatar-reveal absolute inset-0 overflow-hidden"
      >
        <img
          :src="resolveAssetUrl(member.photo)"
          :alt="member.name"
          class="avatar-img absolute bottom-0 w-full object-cover"
          :style="imgStyle"
          @error="(e) => (e.target.style.display = 'none')"
        />
      </div>
      <div
        v-if="active"
        class="absolute inset-0 pointer-events-none"
        :style="{ background: 'radial-gradient(circle at 50% 30%, rgba(59,130,246,0.25), transparent 60%)' }"
      />
    </div>
    <div class="member-meta mt-3 w-full transition-all duration-300" :style="nameStyle">
      <p class="member-name font-display text-sm">{{ member.name }}</p>
      <p class="text-xs mt-1 font-mono" :style="{ color: active ? 'rgba(139,92,246,0.9)' : 'rgba(154,163,178,0.8)' }">
        {{ member.nim }}
      </p>
    </div>
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { resolveAssetUrl } from '@/api/client'

const props = defineProps({
  member: {
    type: Object,
    required: true,
  },
  active: {
    type: Boolean,
    default: false,
  },
  dimmed: {
    type: Boolean,
    default: false,
  },
  onHover: {
    type: Function,
    default: () => {},
  },
  onLeave: {
    type: Function,
    default: () => {},
  },
  onClick: {
    type: Function,
    default: () => {},
  },
})

const initials = computed(() => props.member.initials)

const buttonStyle = computed(() => ({
  transformOrigin: 'center bottom',
  transform: `scale(${props.active ? 1.15 : props.dimmed ? 0.95 : 1}) translateY(${props.active ? -12 : 0}px)`,
  opacity: props.dimmed ? 0.55 : 1,
  filter: props.active ? 'brightness(1.15)' : 'brightness(0.9)',
  transition: 'transform 0.3s, opacity 0.3s, filter 0.3s',
  maxWidth: '100%',
}))

const cardStyle = computed(() => ({
  width: '100%',
  aspectRatio: '164 / 216',
  borderColor: props.active ? 'rgba(59,130,246,0.9)' : 'rgba(255,255,255,0.12)',
  boxShadow: props.active
    ? '0 0 18px rgba(59,130,246,0.5), 0 0 48px rgba(139,92,246,0.35), 0 24px 48px rgba(0,0,0,0.5)'
    : '0 8px 24px rgba(0,0,0,0.4)',
  background: 'linear-gradient(160deg, #0d1430, #050816)',
}))

const avatarStyle = computed(() => ({
  background: 'linear-gradient(135deg, rgba(59,130,246,0.25), rgba(139,92,246,0.25))',
  border: '1px solid rgba(255,255,255,0.15)',
  color: '#e6eaf2',
}))

const imgStyle = computed(() => ({
  opacity: 1,
  filter: props.active ? 'brightness(1.1)' : 'brightness(0.9)',
}))

const nameStyle = computed(() => ({
  color: props.active ? '#ffffff' : 'rgba(230,234,242,0.7)',
  fontWeight: props.active ? 600 : 500,
  textShadow: props.active ? '0 0 12px rgba(59,130,246,0.6)' : 'none',
}))
</script>

<style scoped>
.member-meta {
  min-height: 3.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
}
.avatar-reveal {
  overflow: hidden;
}
.initials-box {
  transition: opacity 0.3s ease 0.15s;
}
.group:hover .initials-box {
  opacity: 0;
}
.avatar-img {
  position: absolute;
  bottom: 0;
  width: 100%;
  height: 0%;
  object-fit: cover;
  transition: height 0.45s cubic-bezier(0.4, 0, 0.2, 1) 0.25s;
}
.group:hover .avatar-img {
  height: 100%;
}
.member-name {
  min-height: 2.5rem;
  line-height: 1.25rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  width: 100%;
}
</style>