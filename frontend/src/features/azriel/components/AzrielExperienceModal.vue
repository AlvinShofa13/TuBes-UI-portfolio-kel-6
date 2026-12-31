<script setup>
import { onBeforeUnmount, watch } from 'vue';

const props = defineProps({
  experience: {
    type: Object,
    default: null,
  },
  alter: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close']);

function onKeyDown(e) {
  if (e.key === 'Escape' && props.experience) emit('close');
}

watch(
  () => props.experience,
  (val) => {
    if (typeof document !== 'undefined') document.body.style.overflow = val ? 'hidden' : '';
    if (typeof window !== 'undefined') {
      if (val) window.addEventListener('keydown', onKeyDown);
      else window.removeEventListener('keydown', onKeyDown);
    }
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') document.body.style.overflow = '';
  if (typeof window !== 'undefined') window.removeEventListener('keydown', onKeyDown);
});
</script>

<template>
  <Teleport to="body">
    <Transition name="az-exp-modal">
      <div
        v-if="experience"
        class="az-exp-backdrop"
        :class="{ 'is-alter': alter }"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="`az-exp-title-${experience.id}`"
        data-testid="azriel-experience-modal"
        @click.self="emit('close')"
      >
        <div class="az-exp-dialog">
          <button
            type="button"
            class="az-exp-close"
            aria-label="Close experience details"
            @click="emit('close')"
          >
            ✕
          </button>

          <div class="az-exp-meta">
            <span v-if="experience.type" class="az-exp-pill">{{ experience.type }}</span>
            <span v-if="experience.current" class="az-exp-pill soft">Current</span>
            <span class="az-exp-period">{{ experience.period }}</span>
          </div>

          <h3 :id="`az-exp-title-${experience.id}`" class="az-exp-title">
            {{ experience.role }}
          </h3>
          <p class="az-exp-org">
            {{ experience.organization }}
            <span v-if="experience.location"> · {{ experience.location }}</span>
          </p>

          <p v-if="experience.description" class="az-exp-desc">
            {{ experience.description }}
          </p>

          <div v-if="experience.responsibilities?.length" class="az-exp-section">
            <h4>Responsibilities &amp; Highlights</h4>
            <ul>
              <li v-for="(item, idx) in experience.responsibilities" :key="idx">
                {{ item }}
              </li>
            </ul>
          </div>

          <div v-if="experience.tags?.length" class="az-exp-section">
            <h4>Focus Areas</h4>
            <div class="az-exp-tags">
              <span v-for="tag in experience.tags" :key="tag" class="az-exp-tag">
                {{ tag }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.az-exp-backdrop {
  --e-bg: #0b1124;
  --e-ink: #f8fafc;
  --e-muted: #9aa3b2;
  --e-border: rgba(255, 255, 255, 0.14);
  --e-accent: #3b82f6;
  --e-accent-soft: #bae6fd;
  --e-pill-bg: rgba(59, 130, 246, 0.2);

  position: fixed;
  inset: 0;
  z-index: 95;
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(2, 6, 20, 0.78);
  backdrop-filter: blur(8px);
}
.az-exp-backdrop.is-alter {
  --e-bg: #08120a;
  --e-ink: #f2fff5;
  --e-muted: #9ecba8;
  --e-border: rgba(61, 245, 107, 0.28);
  --e-accent: #3df56b;
  --e-accent-soft: #9bffae;
  --e-pill-bg: rgba(61, 245, 107, 0.16);
  background: rgba(3, 8, 4, 0.82);
}

.az-exp-dialog {
  position: relative;
  width: 100%;
  max-width: 600px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  padding: 28px;
  border-radius: 26px;
  background: var(--e-bg);
  color: var(--e-ink);
  font-family: 'Outfit', system-ui, -apple-system, sans-serif;
  box-shadow: 0 28px 64px rgba(0, 0, 0, 0.55);
  border: 1px solid var(--e-border);
}
.az-exp-close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: 1px solid var(--e-border);
  background: transparent;
  color: var(--e-ink);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.az-exp-close:hover { border-color: var(--e-accent); }
.az-exp-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding-right: 40px; }
.az-exp-pill {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  background: var(--e-pill-bg);
  color: var(--e-accent-soft);
  border: 1px solid var(--e-border);
}
.az-exp-pill.soft { background: rgba(16, 185, 129, 0.18); color: #9bffae; }
.az-exp-period { font-size: 0.82rem; font-weight: 600; color: var(--e-muted); }
.az-exp-title { margin: 14px 0 4px; font-size: 1.55rem; font-weight: 600; color: var(--e-ink); }
.az-exp-org {
  margin: 0;
  font-family: 'Playfair Display', Georgia, serif;
  font-style: italic;
  font-size: 1.02rem;
  color: var(--e-accent-soft);
}
.az-exp-desc { margin: 16px 0 0; font-size: 0.96rem; line-height: 1.65; color: var(--e-muted); }
.az-exp-section { margin-top: 20px; }
.az-exp-section h4 {
  margin: 0 0 8px;
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--e-accent-soft);
}
.az-exp-section ul {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.92rem;
  line-height: 1.55;
  color: var(--e-ink);
}
.az-exp-tags { display: flex; flex-wrap: wrap; gap: 8px; }
.az-exp-tag {
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--e-border);
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--e-ink);
}

.az-exp-modal-enter-active,
.az-exp-modal-leave-active { transition: opacity 0.24s ease; }
.az-exp-modal-enter-active .az-exp-dialog,
.az-exp-modal-leave-active .az-exp-dialog {
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease;
}
.az-exp-modal-enter-from,
.az-exp-modal-leave-to { opacity: 0; }
.az-exp-modal-enter-from .az-exp-dialog,
.az-exp-modal-leave-to .az-exp-dialog { transform: translateY(16px) scale(0.97); opacity: 0; }

@media (max-width: 640px) {
  .az-exp-dialog { padding: 20px; border-radius: 20px; }
  .az-exp-title { font-size: 1.32rem; }
}
@media (prefers-reduced-motion: reduce) {
  .az-exp-modal-enter-active,
  .az-exp-modal-leave-active,
  .az-exp-modal-enter-active .az-exp-dialog,
  .az-exp-modal-leave-active .az-exp-dialog { transition: none; }
}
</style>
