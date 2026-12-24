<script setup>
import { computed } from 'vue';

const props = defineProps({
  name: {
    type: String,
    default: '',
  },
  label: {
    type: String,
    default: '',
  },
});

const monogram = computed(() => {
  const source = String(props.label || props.name || '').replace(/[^a-zA-Z0-9 ]/g, ' ').trim();
  if (!source) return '?';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
});
</script>

<template>
  <span class="az-icon-wrap" aria-hidden="true">
    <!-- Python -->
    <svg v-if="name === 'python'" viewBox="0 0 24 24" fill="none">
      <path d="M11.9 3C7.9 3 8.2 4.7 8.2 4.7V6.6H12V7.4H6.5S4 7.1 4 11.2s2.2 3.9 2.2 3.9h1.3v-1.9s-.1-2.2 2.2-2.2h3.8s2.1 0 2.1-2.1V5.2S15.9 3 11.9 3Zm-1.1 1.4a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4Z" fill="#3776AB"/>
      <path d="M12.1 21c4 0 3.7-1.7 3.7-1.7v-1.9H12v-.8h5.5s2.5.3 2.5-3.8-2.2-3.9-2.2-3.9h-1.3v1.9s.1 2.2-2.2 2.2h-3.8s-2.1 0-2.1 2.1v3.7S8.1 21 12.1 21Zm1.1-1.4a.7.7 0 1 1 0-1.4.7.7 0 0 1 0 1.4Z" fill="#E8A938"/>
    </svg>

    <!-- SQL -->
    <svg v-else-if="name === 'sql'" viewBox="0 0 24 24" fill="none">
      <ellipse cx="12" cy="6" rx="7" ry="2.8" stroke="#1E4E79" stroke-width="1.8" fill="#D2E7FB"/>
      <path d="M5 6v6c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8V6" stroke="#1E4E79" stroke-width="1.8"/>
      <path d="M5 12v6c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8v-6" stroke="#1E4E79" stroke-width="1.8"/>
    </svg>

    <!-- MySQL -->
    <svg v-else-if="name === 'mysql'" viewBox="0 0 24 24" fill="none">
      <path d="M4.5 16.5c1.7-5 4.2-9 9.5-9.5 1.8-.2 3.2.5 4 1.6-.6 1-1.5 1.7-2.7 2 1.2 1.2 1.8 2.8 2.2 4.7-.7-.4-1.5-.8-2.4-.9-.9 1.6-2.5 2.7-4.5 2.9 1-1.3 1.4-2.7 1.3-4.1-2.5.4-4.7 1.6-7.4 3.3Z" fill="#00758F"/>
      <circle cx="15" cy="9.2" r=".8" fill="#FBF8F3"/>
      <path d="M4 19h16" stroke="#E8893A" stroke-width="1.8" stroke-linecap="round"/>
    </svg>

    <!-- PHP -->
    <svg v-else-if="name === 'php'" viewBox="0 0 24 24" fill="none">
      <ellipse cx="12" cy="12" rx="10" ry="5.8" fill="#777BB4"/>
      <text x="12" y="14.2" text-anchor="middle" fill="#FFFFFF" font-size="6.8" font-weight="700" font-family="system-ui, sans-serif">php</text>
    </svg>

    <!-- Laravel -->
    <svg v-else-if="name === 'laravel'" viewBox="0 0 24 24" fill="none">
      <path d="M5 6.5 8.6 4.5l3.6 2v5l3.6-2 3.2 1.8v4.2L12 19.5l-7-4V6.5Z" stroke="#E24B3B" stroke-width="1.7" stroke-linejoin="round" fill="rgba(226,75,59,0.08)"/>
      <path d="M5 6.5 8.6 8.5 12.2 6.5M8.6 8.5v5l3.4 2 3.8-2.2m0-3.8-3.6 2m0 0v4" stroke="#E24B3B" stroke-width="1.4" stroke-linejoin="round"/>
    </svg>

    <!-- Dart -->
    <svg v-else-if="name === 'dart'" viewBox="0 0 24 24" fill="none">
      <path d="M6.5 7 12.5 4l6.5 6.5L15 19H8.5L4 14.5 6.5 7Z" fill="#0175C2"/>
      <path d="M6.5 7 15 19h4l-1.2-7.8L12.5 4 6.5 7Z" fill="#13B9FD" fill-opacity="0.85"/>
    </svg>

    <!-- Flutter -->
    <svg v-else-if="name === 'flutter'" viewBox="0 0 24 24" fill="none">
      <path d="M13.6 3 5.2 11.4l2.7 2.7L19 3h-5.4Z" fill="#47C5FB"/>
      <path d="M13.6 10.6 9.3 14.9 12 17.6l7-7h-5.4Z" fill="#47C5FB"/>
      <path d="M12 17.6 14.2 19.8H19l-4.6-4.6-2.4 2.4Z" fill="#00569E"/>
    </svg>

    <!-- GitHub -->
    <svg v-else-if="name === 'github'" viewBox="0 0 24 24" fill="none">
      <path d="M12 3a9 9 0 0 0-2.85 17.54c.45.08.62-.2.62-.43v-1.5c-2.5.54-3.03-1.2-3.03-1.2-.4-1.03-1-1.3-1-1.3-.82-.56.06-.55.06-.55.9.06 1.38.93 1.38.93.8 1.37 2.1.98 2.62.75.08-.58.31-.98.57-1.2-2-.23-4.1-1-4.1-4.44 0-.98.35-1.78.93-2.4-.1-.23-.4-1.15.08-2.4 0 0 .76-.24 2.48.92a8.6 8.6 0 0 1 4.52 0c1.72-1.16 2.48-.92 2.48-.92.48 1.25.18 2.17.08 2.4.58.62.93 1.42.93 2.4 0 3.45-2.1 4.2-4.1 4.43.32.28.6.82.6 1.66v2.46c0 .24.16.52.62.43A9 9 0 0 0 12 3Z" fill="#132238"/>
    </svg>

    <!-- Docker -->
    <svg v-else-if="name === 'docker'" viewBox="0 0 24 24" fill="none">
      <rect x="5" y="10" width="2.7" height="2.4" rx=".4" fill="#2496ED"/>
      <rect x="8.3" y="10" width="2.7" height="2.4" rx=".4" fill="#2496ED"/>
      <rect x="11.6" y="10" width="2.7" height="2.4" rx=".4" fill="#2496ED"/>
      <rect x="8.3" y="7" width="2.7" height="2.4" rx=".4" fill="#2496ED"/>
      <rect x="11.6" y="7" width="2.7" height="2.4" rx=".4" fill="#2496ED"/>
      <path d="M3.2 13.4h14.4c.7-.4 1.8-1 2.2-1.8.8.4 1.4 1.1 1.2 2-.2 1-.9 1.6-2 1.8-.9 2.9-3.6 4.6-7.6 4.6-4.5 0-7.6-2.2-8.2-6.6Z" fill="#1D63ED"/>
    </svg>

    <!-- Jira -->
    <svg v-else-if="name === 'jira'" viewBox="0 0 24 24" fill="none">
      <path d="M19.8 11.4 12.6 4.2 11.2 2.8 4.2 9.8c-.4.4-.4 1 0 1.4l4.7 4.7 2.3-2.3-2.4-2.4 2.4-2.4 5.2 5.2c.4.4 1 .4 1.4 0l2-2c.4-.4.4-.9 0-1.2Z" fill="#2684FF"/>
      <path d="M12.6 10.6 10.3 12.9l2.4 2.4-2.4 2.4 2.3 2.3 4.7-4.7c.4-.4.4-1 0-1.4l-4.7-3.3Z" fill="#0052CC"/>
    </svg>

    <!-- Figma -->
    <svg v-else-if="name === 'figma'" viewBox="0 0 24 24" fill="none">
      <path d="M9 3h3v6H9a3 3 0 0 1 0-6Z" fill="#F24E1E"/>
      <path d="M12 3h3a3 3 0 0 1 0 6h-3V3Z" fill="#FF7262"/>
      <path d="M9 9h3v6H9a3 3 0 0 1 0-6Z" fill="#A259FF"/>
      <circle cx="15" cy="12" r="3" fill="#1ABCFE"/>
      <path d="M9 15h3v3a3 3 0 1 1-3-3Z" fill="#0ACF83"/>
    </svg>

    <!-- Visual Paradigm -->
    <svg v-else-if="name === 'visual-paradigm'" viewBox="0 0 24 24" fill="none">
      <rect x="3.5" y="4.5" width="7" height="5" rx="1.2" fill="#CC2936"/>
      <rect x="13.5" y="14.5" width="7" height="5" rx="1.2" fill="#132238"/>
      <rect x="13.5" y="4.5" width="7" height="5" rx="1.2" stroke="#CC2936" stroke-width="1.6" fill="#FFE5E7"/>
      <path d="M10.5 7h3M7 9.5V17h6.5" stroke="#132238" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>

    <!-- Microsoft Office -->
    <svg v-else-if="name === 'office'" viewBox="0 0 24 24" fill="none">
      <path d="M14.8 3.2 5.5 6.8v10.4l3.1 1.1V8.6l6.2-1.8v12.5L5.5 17.2 14.8 21l4.2-1.4V4.5l-4.2-1.3Z" fill="#D83B01"/>
    </svg>

    <!-- Canva -->
    <svg v-else-if="name === 'canva'" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9.5" fill="url(#azCanvaGrad)"/>
      <text x="12" y="14.6" text-anchor="middle" fill="#FFFFFF" font-size="8.2" font-style="italic" font-weight="700" font-family="Georgia, serif">C</text>
      <defs>
        <linearGradient id="azCanvaGrad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop stop-color="#00C4CC"/>
          <stop offset="1" stop-color="#7D2AE8"/>
        </linearGradient>
      </defs>
    </svg>

    <!-- Fallback: monogram for skills without a bundled icon -->
    <span v-else class="az-tech-monogram">{{ monogram }}</span>
  </span>
</template>

<style scoped>
.az-icon-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
}
.az-icon-wrap svg {
  width: 100%;
  height: 100%;
  display: block;
}
.az-tech-monogram {
  width: 28px;
  height: 28px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(148, 163, 184, 0.16);
  border: 1px solid rgba(148, 163, 184, 0.28);
  color: #cbd5e1;
  font-family: 'Outfit', system-ui, -apple-system, sans-serif;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1;
}
</style>
