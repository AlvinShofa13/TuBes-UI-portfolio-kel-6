<script setup>
defineProps({
  active: {
    type: Boolean,
    default: false,
  },
  settled: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <div
    class="az-magic-stage"
    :class="{ 'is-active': active, 'is-settled': settled }"
    aria-hidden="true"
  >
    <div class="az-magic-plane">
      <svg class="az-magic-svg az-magic-svg--outer" viewBox="0 0 360 360" fill="none">
        <defs>
          <radialGradient id="azMagicCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#9BFFAE" stop-opacity="0.45" />
            <stop offset="55%" stop-color="#3DF56B" stop-opacity="0.16" />
            <stop offset="100%" stop-color="#3DF56B" stop-opacity="0" />
          </radialGradient>
        </defs>
        <circle cx="180" cy="180" r="168" fill="url(#azMagicCore)" />
        <circle cx="180" cy="180" r="162" stroke="#3DF56B" stroke-width="2.5" stroke-opacity="0.92" />
        <circle cx="180" cy="180" r="146" stroke="#9BFFAE" stroke-width="1.2" stroke-dasharray="10 8" stroke-opacity="0.82" />
        <circle cx="180" cy="180" r="126" stroke="#3DF56B" stroke-width="2" stroke-opacity="0.88" />
        <!-- Geometric octagram -->
        <rect x="92" y="92" width="176" height="176" stroke="#9BFFAE" stroke-width="1.6" stroke-opacity="0.72" />
        <rect
          x="92"
          y="92"
          width="176"
          height="176"
          transform="rotate(45 180 180)"
          stroke="#3DF56B"
          stroke-width="1.6"
          stroke-opacity="0.78"
        />
        <!-- Cardinal glyphs -->
        <g stroke="#9BFFAE" stroke-width="1.8" stroke-linecap="round">
          <path d="M180 10v16M180 334v16M10 180h16M334 180h16" />
          <path d="M60 60l12 12M288 288l12 12M300 60l-12 12M72 288l-12 12" />
        </g>
        <circle cx="180" cy="18" r="3.5" fill="#9BFFAE" />
        <circle cx="342" cy="180" r="3.5" fill="#9BFFAE" />
        <circle cx="180" cy="342" r="3.5" fill="#9BFFAE" />
        <circle cx="18" cy="180" r="3.5" fill="#9BFFAE" />
      </svg>

      <svg class="az-magic-svg az-magic-svg--inner" viewBox="0 0 360 360" fill="none">
        <circle cx="180" cy="180" r="102" stroke="#9BFFAE" stroke-width="1.5" stroke-dasharray="6 6" stroke-opacity="0.85" />
        <polygon points="180,82 265,228 95,228" stroke="#3DF56B" stroke-width="1.8" stroke-opacity="0.88" />
        <polygon points="180,278 95,132 265,132" stroke="#9BFFAE" stroke-width="1.5" stroke-opacity="0.72" />
        <circle cx="180" cy="180" r="46" stroke="#3DF56B" stroke-width="2" stroke-opacity="0.9" />
        <circle cx="180" cy="180" r="16" stroke="#9BFFAE" stroke-width="1.4" stroke-opacity="0.85" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.az-magic-stage {
  position: absolute;
  left: 50%;
  bottom: -24px;
  width: min(440px, 118%);
  aspect-ratio: 1;
  transform: translateX(-50%) perspective(760px) rotateX(70deg) scale(0.5);
  pointer-events: none;
  z-index: 1;
  opacity: 0;
  transition: opacity 0.45s ease, transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}
.az-magic-plane {
  position: relative;
  width: 100%;
  height: 100%;
}
.az-magic-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 0 12px rgba(61, 245, 107, 0.72)) drop-shadow(0 0 28px rgba(155, 255, 174, 0.42));
}
.az-magic-stage.is-active {
  opacity: 1;
  transform: translateX(-50%) perspective(760px) rotateX(70deg) scale(1);
}
.az-magic-stage.is-active .az-magic-svg--outer {
  animation: azSpinCW 2.6s linear infinite;
}
.az-magic-stage.is-active .az-magic-svg--inner {
  animation: azSpinCCW 1.9s linear infinite;
}
.az-magic-stage.is-settled {
  opacity: 0.62;
  transform: translateX(-50%) perspective(760px) rotateX(72deg) scale(0.9);
}
.az-magic-stage.is-settled .az-magic-svg--outer {
  animation: azSpinCW 22s linear infinite;
}
.az-magic-stage.is-settled .az-magic-svg--inner {
  animation: azSpinCCW 16s linear infinite;
}

@keyframes azSpinCW {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes azSpinCCW {
  from { transform: rotate(360deg); }
  to { transform: rotate(0deg); }
}

@media (prefers-reduced-motion: reduce) {
  .az-magic-stage,
  .az-magic-svg--outer,
  .az-magic-svg--inner {
    animation: none !important;
    transition: opacity 0.25s ease !important;
  }
  .az-magic-stage.is-active {
    opacity: 0;
  }
  .az-magic-stage.is-settled {
    opacity: 0.45;
    transform: translateX(-50%) perspective(760px) rotateX(72deg) scale(0.9);
  }
}
</style>
