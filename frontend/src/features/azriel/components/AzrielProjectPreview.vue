<script setup>
import { computed, ref, watch } from 'vue';

const props = defineProps({
  project: {
    type: Object,
    required: true,
  },
  alter: {
    type: Boolean,
    default: false,
  },
});

const imageFailed = ref(false);

watch(
  () => props.project.image,
  () => {
    imageFailed.value = false;
  }
);

const variant = computed(() => {
  const group = String(props.project.group || '').toLowerCase();
  if (group === 'mobile') return 'mobile';
  if (group === 'design') return 'design';
  return 'web';
});

const previewLabel = computed(() => {
  if (variant.value === 'mobile') return 'Mobile UI Preview';
  if (variant.value === 'design') return 'Design Preview';
  return props.project.category || 'Web Preview';
});

const displayUrl = computed(
  () => props.project.slug || props.project.title || 'project-preview'
);
</script>

<template>
  <div
    class="az-preview"
    :class="[`az-preview--${variant}`, { 'is-alter': alter }]"
  >
    <!-- Real project image from the database/admin upload when available -->
    <img
      v-if="project.image && !imageFailed"
      :src="project.image"
      :alt="project.imageAlt"
      class="az-preview__img"
      loading="lazy"
      @error="imageFailed = true"
    />

    <!-- Mobile project without uploaded image: generic phone mockup -->
    <div
      v-else-if="variant === 'mobile'"
      class="az-mock az-mock--mobile"
      role="img"
      :aria-label="project.imageAlt"
    >
      <div class="phone-frame phone-frame--back">
        <div class="phone-notch"></div>
        <div class="phone-hero-card">
          <span class="ph-chip">Preview</span>
          <span class="ph-line"></span>
        </div>
        <div class="phone-row">
          <span class="ph-sq"></span>
          <span class="ph-sq"></span>
        </div>
      </div>
      <div class="phone-frame phone-frame--front">
        <div class="phone-notch"></div>
        <div class="phone-header">
          <span class="ph-brand">{{ project.title }}</span>
          <span class="ph-voucher">{{ project.period || 'App' }}</span>
        </div>
        <div class="phone-product">
          <div class="ph-thumb"></div>
          <div class="ph-meta">
            <span class="ph-title">{{ project.category || 'Mobile' }}</span>
            <span class="ph-sub">UI · Feature</span>
          </div>
        </div>
        <div class="phone-grid">
          <span class="ph-mini"></span>
          <span class="ph-mini alt"></span>
        </div>
        <div class="phone-btn">Explore</div>
      </div>
      <span class="az-mock__disclaimer">{{ previewLabel }}</span>
    </div>

    <!-- Design / analysis project without uploaded image: generic flow mockup -->
    <div
      v-else-if="variant === 'design'"
      class="az-mock az-mock--design"
      role="img"
      :aria-label="project.imageAlt"
    >
      <div class="flow-board">
        <div class="flow-node">
          <span class="fn-dot"></span>
          <span>User Flow</span>
        </div>
        <svg class="flow-arrow" viewBox="0 0 36 16" fill="none" aria-hidden="true">
          <path d="M2 8h30M26 3l6 5-6 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <div class="flow-node">
          <span class="fn-dot mid"></span>
          <span>Wireframe</span>
        </div>
        <svg class="flow-arrow" viewBox="0 0 36 16" fill="none" aria-hidden="true">
          <path d="M2 8h30M26 3l6 5-6 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <div class="flow-node">
          <span class="fn-dot end"></span>
          <span>Prototype</span>
        </div>
      </div>
      <div class="wire-card">
        <div class="wc-head">
          <span class="wc-pill">{{ project.title }}</span>
          <span class="wc-pill soft">{{ project.period || 'Design' }}</span>
        </div>
        <div class="wc-lines">
          <span></span>
          <span class="w70"></span>
          <span class="w50"></span>
        </div>
      </div>
      <span class="az-mock__disclaimer">{{ previewLabel }}</span>
    </div>

    <!-- Web project without uploaded image: generic browser mockup -->
    <div
      v-else
      class="az-mock az-mock--web"
      role="img"
      :aria-label="project.imageAlt"
    >
      <div class="az-mock__chrome">
        <span class="dot"></span><span class="dot"></span><span class="dot"></span>
        <span class="az-mock__url">{{ displayUrl }}</span>
      </div>
      <div class="web-preview-body">
        <div class="web-preview-hero">
          <span class="web-preview-badge">{{ project.category || 'Project' }}</span>
          <span class="web-preview-title">{{ project.title }}</span>
        </div>
        <div class="web-preview-grid">
          <span class="wp-card"></span>
          <span class="wp-card"></span>
          <span class="wp-card"></span>
        </div>
        <div class="web-preview-lines">
          <span></span>
          <span class="short"></span>
        </div>
      </div>
      <span class="az-mock__disclaimer">{{ previewLabel }}</span>
    </div>
  </div>
</template>

<style scoped>
.az-preview {
  --p-accent: #3b82f6;
  --p-accent-2: #22d3ee;
  --p-accent-3: #8b5cf6;
  --p-ink: #f8fafc;
  --p-muted: #9aa3b2;
  --p-card: rgba(9, 15, 36, 0.92);
  --p-line: rgba(255, 255, 255, 0.12);
  --p-soft: rgba(59, 130, 246, 0.14);

  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  border-radius: 18px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at 25% 20%, rgba(59, 130, 246, 0.28), transparent 58%),
    radial-gradient(circle at 80% 80%, rgba(139, 92, 246, 0.22), transparent 55%),
    linear-gradient(155deg, #0b1433 0%, #060b1d 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: var(--p-ink);
  transition: background 0.35s ease, border-color 0.35s ease;
}
.az-preview.is-alter {
  --p-accent: #3df56b;
  --p-accent-2: #9bffae;
  --p-accent-3: #16a34a;
  --p-ink: #f2fff5;
  --p-muted: #9ecba8;
  --p-card: rgba(6, 17, 9, 0.94);
  --p-line: rgba(61, 245, 107, 0.22);
  --p-soft: rgba(61, 245, 107, 0.14);

  background: radial-gradient(circle at 25% 20%, rgba(61, 245, 107, 0.22), transparent 58%),
    radial-gradient(circle at 80% 80%, rgba(22, 163, 74, 0.2), transparent 55%),
    linear-gradient(155deg, #08180c 0%, #050a06 100%);
  border-color: rgba(61, 245, 107, 0.22);
}

.az-preview__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.az-mock {
  position: relative;
  width: 86%;
  height: 80%;
  border-radius: 14px;
  background: var(--p-card);
  border: 1px solid var(--p-line);
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.36);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.az-mock__chrome {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 7px 10px;
  background: rgba(255, 255, 255, 0.04);
  border-bottom: 1px solid var(--p-line);
  flex-shrink: 0;
}
.az-mock__chrome .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.25);
}
.az-mock__chrome .dot:first-child { background: #f87171; }
.az-mock__chrome .dot:nth-child(2) { background: #fbbf24; }
.az-mock__chrome .dot:nth-child(3) { background: #34d399; }
.az-mock__url {
  margin-left: 6px;
  font-size: 0.62rem;
  color: var(--p-muted);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.az-mock__disclaimer {
  position: absolute;
  right: 8px;
  bottom: 7px;
  font-size: 0.56rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--p-soft);
  border: 1px solid var(--p-line);
  color: var(--p-accent-2);
  white-space: nowrap;
}

/* Mobile fallback */
.az-mock--mobile {
  background: transparent;
  border: none;
  box-shadow: none;
  justify-content: center;
  align-items: center;
  flex-direction: row;
  gap: 0;
}
.az-preview--mobile .az-mock__disclaimer {
  background: rgba(5, 8, 22, 0.75);
}
.az-preview--mobile.is-alter .az-mock__disclaimer {
  background: rgba(5, 10, 6, 0.78);
}
.phone-frame {
  width: 112px;
  height: 158px;
  border-radius: 18px;
  background: var(--p-card);
  border: 2px solid var(--p-line);
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.45);
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-shrink: 0;
}
.phone-frame--back {
  transform: translateX(12px) translateY(6px) rotate(-8deg) scale(0.9);
  opacity: 0.78;
}
.phone-frame--front {
  transform: translateX(-10px) rotate(3deg);
  z-index: 2;
  border-color: color-mix(in srgb, var(--p-accent) 55%, transparent);
}
.phone-notch { width: 34px; height: 4px; border-radius: 99px; background: rgba(255, 255, 255, 0.2); margin: 0 auto 2px; }
.phone-header { display: flex; align-items: center; justify-content: space-between; gap: 4px; }
.ph-brand {
  font-size: 0.62rem;
  font-weight: 700;
  color: var(--p-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.ph-voucher {
  font-size: 0.48rem;
  font-weight: 600;
  padding: 2px 5px;
  border-radius: 999px;
  background: var(--p-soft);
  color: var(--p-accent-2);
  white-space: nowrap;
  flex-shrink: 0;
}
.phone-hero-card {
  padding: 10px 8px;
  border-radius: 10px;
  background: linear-gradient(135deg, color-mix(in srgb, var(--p-accent) 32%, transparent), color-mix(in srgb, var(--p-accent-3) 26%, transparent));
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ph-chip { font-size: 0.48rem; font-weight: 700; color: var(--p-ink); }
.ph-line { height: 5px; width: 70%; border-radius: 99px; background: rgba(255, 255, 255, 0.28); }
.phone-row { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; flex: 1; }
.ph-sq { border-radius: 8px; background: rgba(255, 255, 255, 0.08); }
.phone-product { display: flex; align-items: center; gap: 6px; padding: 6px; border-radius: 9px; background: rgba(255, 255, 255, 0.06); }
.ph-thumb { width: 24px; height: 24px; border-radius: 7px; background: linear-gradient(135deg, var(--p-accent), var(--p-accent-2)); flex-shrink: 0; }
.ph-meta { display: flex; flex-direction: column; min-width: 0; }
.ph-title { font-size: 0.56rem; font-weight: 700; color: var(--p-ink); line-height: 1.1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ph-sub { font-size: 0.44rem; color: var(--p-muted); }
.phone-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; flex: 1; }
.ph-mini { border-radius: 8px; background: color-mix(in srgb, var(--p-accent) 22%, transparent); }
.ph-mini.alt { background: color-mix(in srgb, var(--p-accent-3) 26%, transparent); }
.phone-btn {
  text-align: center;
  font-size: 0.52rem;
  font-weight: 600;
  padding: 5px;
  border-radius: 999px;
  background: var(--p-accent);
  color: #050a06;
}
.az-preview:not(.is-alter) .phone-btn { color: #ffffff; }

/* Design fallback */
.az-mock--design { padding: 14px; gap: 12px; justify-content: center; }
.flow-board { display: flex; align-items: center; justify-content: center; gap: 4px; flex-wrap: nowrap; }
.flow-node {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 7px 10px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--p-line);
  font-size: 0.6rem;
  font-weight: 600;
  color: var(--p-ink);
  white-space: nowrap;
}
.fn-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--p-accent); }
.fn-dot.mid { background: var(--p-accent-2); }
.fn-dot.end { background: var(--p-accent-3); }
.flow-arrow { width: 20px; height: 12px; flex-shrink: 0; color: var(--p-accent-2); }
.wire-card {
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px dashed var(--p-line);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.wc-head { display: flex; gap: 6px; flex-wrap: wrap; }
.wc-pill {
  font-size: 0.54rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--p-accent);
  color: #050a06;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.az-preview:not(.is-alter) .wc-pill { color: #ffffff; }
.wc-pill.soft { background: var(--p-soft); color: var(--p-accent-2); }
.wc-lines { display: flex; flex-direction: column; gap: 5px; }
.wc-lines span { height: 5px; border-radius: 99px; background: rgba(255, 255, 255, 0.16); width: 92%; }
.wc-lines .w70 { width: 70%; }
.wc-lines .w50 { width: 50%; }

/* Web fallback */
.web-preview-body {
  flex: 1;
  min-height: 0;
  padding: 12px 14px 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.web-preview-hero {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  border-radius: 12px;
  background: linear-gradient(135deg, color-mix(in srgb, var(--p-accent) 24%, transparent), color-mix(in srgb, var(--p-accent-3) 20%, transparent));
  border: 1px solid var(--p-line);
}
.web-preview-badge {
  font-size: 0.54rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--p-accent-2);
}
.web-preview-title {
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.25;
  color: var(--p-ink);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.web-preview-grid {
  flex: 1;
  min-height: 36px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.wp-card {
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid var(--p-line);
}
.wp-card:first-child {
  background: color-mix(in srgb, var(--p-accent) 22%, transparent);
}
.web-preview-lines { display: flex; flex-direction: column; gap: 5px; }
.web-preview-lines span { height: 5px; width: 88%; border-radius: 99px; background: rgba(255, 255, 255, 0.14); }
.web-preview-lines .short { width: 58%; }
</style>
