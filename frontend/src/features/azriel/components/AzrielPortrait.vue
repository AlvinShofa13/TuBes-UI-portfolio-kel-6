<script setup>
import { computed, ref, watch } from 'vue';

const props = defineProps({
  src: {
    type: String,
    default: '',
  },
  altSrc: {
    type: String,
    default: '',
  },
  fallbackSrc: {
    type: String,
    default: '',
  },
  alt: {
    type: String,
    default: 'Azriel Sabiq portrait',
  },
  alterAlt: {
    type: String,
    default: 'Azriel Sabiq alter ego portrait',
  },
  variant: {
    type: String,
    default: 'hero', // 'hero' | 'about'
  },
  showAlter: {
    type: Boolean,
    default: false,
  },
  energyRising: {
    type: Boolean,
    default: false,
  },
});

const primaryFailed = ref(false);
const altFailed = ref(false);
const fallbackFailed = ref(false);

const resolvedPrimary = computed(() => {
  if (props.src && !primaryFailed.value) return props.src;
  if (props.fallbackSrc && !fallbackFailed.value) return props.fallbackSrc;
  return '';
});

const usingGreenTintFallback = computed(() => Boolean(props.showAlter && (!props.altSrc || altFailed.value)));

watch(
  () => [props.src, props.altSrc, props.fallbackSrc],
  () => {
    primaryFailed.value = false;
    altFailed.value = false;
    fallbackFailed.value = false;
  }
);

function onPrimaryError() {
  if (props.src && !primaryFailed.value) {
    primaryFailed.value = true;
    return;
  }
  fallbackFailed.value = true;
}

function onAltError() {
  altFailed.value = true;
}
</script>

<template>
  <div
    class="az-portrait"
    :class="[
      `az-portrait--${variant}`,
      { 'is-alter': showAlter, 'is-rising': energyRising },
    ]"
  >
    <template v-if="resolvedPrimary">
      <!-- Primary portrait -->
      <img
        :src="resolvedPrimary"
        :alt="showAlter && usingGreenTintFallback ? alterAlt : alt"
        class="az-portrait__img az-portrait__img--primary"
        :class="{
          'is-hidden': showAlter && !usingGreenTintFallback,
          'is-tinted': usingGreenTintFallback,
        }"
        @error="onPrimaryError"
      />

      <!-- Alter portrait stacked at exact same size, pose, and position -->
      <img
        v-if="altSrc && !altFailed"
        :src="altSrc"
        :alt="alterAlt"
        class="az-portrait__img az-portrait__img--alter"
        :class="{ 'is-visible': showAlter }"
        @error="onAltError"
      />
    </template>

    <div v-else class="az-portrait__placeholder" role="img" :aria-label="alt">
      <svg viewBox="0 0 240 280" fill="none" class="az-portrait__silhouette" aria-hidden="true">
        <circle cx="120" cy="96" r="46" fill="currentColor" fill-opacity="0.22" />
        <path d="M36 272c4-56 38-92 84-92s80 36 84 92H36Z" fill="currentColor" fill-opacity="0.22" />
      </svg>
      <span class="az-portrait__initials">AS</span>
    </div>

    <!-- Rising emerald energy veil during Change Me sequence (0.4s -> 2.0s) -->
    <div class="az-energy-veil" aria-hidden="true" />
  </div>
</template>

<style scoped>
.az-portrait {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  overflow: hidden;
}
.az-portrait__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  display: block;
  transition: opacity 0.28s ease, filter 0.35s ease;
}
.az-portrait--hero .az-portrait__img {
  object-fit: contain;
  object-position: center bottom;
}
.az-portrait__img--primary {
  opacity: 1;
  z-index: 1;
}
.az-portrait__img--primary.is-hidden {
  opacity: 0;
}
.az-portrait__img--primary.is-tinted {
  filter: hue-rotate(115deg) saturate(1.45) contrast(1.06) brightness(0.92);
}
.az-portrait__img--alter {
  opacity: 0;
  z-index: 2;
}
.az-portrait__img--alter.is-visible {
  opacity: 1;
}

.az-energy-veil {
  position: absolute;
  left: -8%;
  right: -8%;
  bottom: -10%;
  height: 120%;
  z-index: 4;
  pointer-events: none;
  opacity: 0;
  transform: translateY(100%);
  background: linear-gradient(
    to top,
    rgba(61, 245, 107, 0.92) 0%,
    rgba(155, 255, 174, 0.72) 28%,
    rgba(61, 245, 107, 0.28) 62%,
    rgba(61, 245, 107, 0) 100%
  );
  mix-blend-mode: screen;
}
.az-portrait.is-rising .az-energy-veil {
  animation: azEnergyRise 1.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes azEnergyRise {
  0% {
    opacity: 0;
    transform: translateY(96%);
  }
  20% {
    opacity: 0.95;
  }
  58% {
    opacity: 1;
    transform: translateY(-4%);
  }
  82% {
    opacity: 0.72;
    transform: translateY(-18%);
  }
  100% {
    opacity: 0;
    transform: translateY(-34%);
  }
}

.az-portrait__placeholder {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  color: #22d3ee;
}
.az-portrait.is-alter .az-portrait__placeholder {
  color: #3df56b;
}
.az-portrait__silhouette {
  width: 82%;
  max-width: 240px;
  height: auto;
}
.az-portrait__initials {
  position: absolute;
  top: 26%;
  font-family: 'Playfair Display', Georgia, serif;
  font-style: italic;
  font-weight: 700;
  font-size: clamp(2.1rem, 4vw, 3rem);
  opacity: 0.8;
}

@media (prefers-reduced-motion: reduce) {
  .az-portrait__img {
    transition: opacity 0.25s ease;
  }
  .az-energy-veil,
  .az-portrait.is-rising .az-energy-veil {
    animation: none !important;
    opacity: 0 !important;
  }
}
</style>
