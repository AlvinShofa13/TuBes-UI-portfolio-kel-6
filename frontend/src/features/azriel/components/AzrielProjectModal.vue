<script setup>
import { onBeforeUnmount, watch } from 'vue';
import AzrielProjectPreview from './AzrielProjectPreview.vue';

const props = defineProps({
  project: {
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
  if (e.key === 'Escape' && props.project) emit('close');
}

watch(
  () => props.project,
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
    <Transition name="az-modal">
      <div
        v-if="project"
        class="az-modal-backdrop"
        :class="{ 'is-alter': alter }"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="`az-modal-title-${project.id}`"
        data-testid="azriel-project-modal"
        @click.self="emit('close')"
      >
        <div class="az-modal-card">
          <button
            type="button"
            class="az-modal-close"
            aria-label="Close project details"
            @click="emit('close')"
          >
            ✕
          </button>

          <AzrielProjectPreview :project="project" :alter="alter" />

          <div class="az-modal-body">
            <div class="az-modal-meta">
              <span class="az-modal-pill">{{ project.category }}</span>
              <span v-if="project.period" class="az-modal-year">{{ project.period }}</span>
              <span v-if="project.role" class="az-modal-role">· {{ project.role }}</span>
            </div>

            <h3 :id="`az-modal-title-${project.id}`" class="az-modal-title">
              {{ project.title }}
            </h3>
            <p v-if="project.subtitle" class="az-modal-sub">{{ project.subtitle }}</p>

            <p class="az-modal-summary">{{ project.summary }}</p>

            <div v-if="project.background" class="az-modal-section">
              <h4>Background</h4>
              <p class="az-modal-text">{{ project.background }}</p>
            </div>

            <div v-if="project.objective" class="az-modal-section">
              <h4>Objective</h4>
              <p class="az-modal-text">{{ project.objective }}</p>
            </div>

            <div v-if="project.features?.length" class="az-modal-section">
              <h4>Key Features &amp; Contributions</h4>
              <ul>
                <li v-for="(item, idx) in project.features" :key="idx">
                  {{ item }}
                </li>
              </ul>
            </div>

            <div v-if="project.contribution" class="az-modal-section">
              <h4>Contribution</h4>
              <p class="az-modal-text">{{ project.contribution }}</p>
            </div>

            <div v-if="project.techStack?.length" class="az-modal-section">
              <h4>Tech &amp; Tools</h4>
              <div class="az-modal-tags">
                <span v-for="tech in project.techStack" :key="tech" class="az-modal-tag">
                  {{ tech }}
                </span>
              </div>
            </div>

            <div v-if="project.repoUrl || project.demoUrl" class="az-modal-actions">
              <a
                v-if="project.repoUrl"
                :href="project.repoUrl"
                target="_blank"
                rel="noreferrer"
                class="az-modal-btn"
              >
                View Repository
              </a>
              <a
                v-if="project.demoUrl"
                :href="project.demoUrl"
                target="_blank"
                rel="noreferrer"
                class="az-modal-btn az-modal-btn--ghost"
              >
                Live Demo
              </a>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.az-modal-backdrop {
  --m-bg: #0b1124;
  --m-ink: #f8fafc;
  --m-muted: #9aa3b2;
  --m-border: rgba(255, 255, 255, 0.14);
  --m-accent: #3b82f6;
  --m-accent-soft: #bae6fd;
  --m-pill-bg: rgba(59, 130, 246, 0.2);
  --m-btn-ink: #ffffff;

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
.az-modal-backdrop.is-alter {
  --m-bg: #08120a;
  --m-ink: #f2fff5;
  --m-muted: #9ecba8;
  --m-border: rgba(61, 245, 107, 0.28);
  --m-accent: #3df56b;
  --m-accent-soft: #9bffae;
  --m-pill-bg: rgba(61, 245, 107, 0.16);
  --m-btn-ink: #050a06;
  background: rgba(3, 8, 4, 0.82);
}

.az-modal-card {
  position: relative;
  width: 100%;
  max-width: 680px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  padding: 22px;
  border-radius: 26px;
  background: var(--m-bg);
  color: var(--m-ink);
  font-family: 'Outfit', system-ui, -apple-system, sans-serif;
  box-shadow: 0 28px 64px rgba(0, 0, 0, 0.55);
  border: 1px solid var(--m-border);
}
.az-modal-close {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 5;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: 1px solid var(--m-border);
  background: rgba(5, 8, 22, 0.8);
  color: var(--m-ink);
  font-size: 0.9rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease, border-color 0.2s ease;
}
.az-modal-close:hover {
  transform: scale(1.06);
  border-color: var(--m-accent);
}
.az-modal-body { padding-top: 20px; }
.az-modal-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  color: var(--m-muted);
}
.az-modal-pill {
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--m-pill-bg);
  color: var(--m-accent-soft);
  border: 1px solid var(--m-border);
  font-weight: 600;
  font-size: 0.74rem;
}
.az-modal-role { font-weight: 500; }
.az-modal-year { font-weight: 600; color: var(--m-ink); }
.az-modal-title {
  margin: 12px 0 4px;
  font-size: 1.75rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--m-ink);
}
.az-modal-sub {
  margin: 0;
  font-family: 'Playfair Display', Georgia, serif;
  font-style: italic;
  font-size: 1.05rem;
  color: var(--m-accent-soft);
}
.az-modal-note {
  margin: 14px 0 0;
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 0.82rem;
  background: var(--m-pill-bg);
  color: var(--m-accent-soft);
  border: 1px solid var(--m-border);
}
.az-modal-summary {
  margin: 14px 0 0;
  font-size: 0.96rem;
  line-height: 1.68;
  color: var(--m-muted);
}
.az-modal-text {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.62;
  color: var(--m-ink);
}
.az-modal-section { margin-top: 18px; }
.az-modal-section h4 {
  margin: 0 0 8px;
  font-size: 0.76rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--m-accent-soft);
}
.az-modal-section ul {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.92rem;
  line-height: 1.55;
  color: var(--m-ink);
}
.az-modal-tags { display: flex; flex-wrap: wrap; gap: 8px; }
.az-modal-tag {
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--m-border);
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--m-ink);
}
.az-modal-actions {
  margin-top: 22px;
  padding-top: 16px;
  border-top: 1px solid var(--m-border);
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}
.az-modal-btn {
  padding: 10px 20px;
  border-radius: 999px;
  background: var(--m-accent);
  color: var(--m-btn-ink);
  font-size: 0.88rem;
  font-weight: 600;
  text-decoration: none;
}
.az-modal-btn--ghost {
  background: transparent;
  color: var(--m-ink);
  border: 1px solid var(--m-border);
}
.az-modal-link-note { font-size: 0.8rem; color: var(--m-muted); }

.az-modal-enter-active,
.az-modal-leave-active { transition: opacity 0.24s ease; }
.az-modal-enter-active .az-modal-card,
.az-modal-leave-active .az-modal-card {
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease;
}
.az-modal-enter-from,
.az-modal-leave-to { opacity: 0; }
.az-modal-enter-from .az-modal-card,
.az-modal-leave-to .az-modal-card { transform: translateY(18px) scale(0.97); opacity: 0; }

@media (max-width: 640px) {
  .az-modal-backdrop { padding: 12px; }
  .az-modal-card { padding: 16px; border-radius: 20px; }
  .az-modal-title { font-size: 1.45rem; }
}
@media (prefers-reduced-motion: reduce) {
  .az-modal-enter-active,
  .az-modal-leave-active,
  .az-modal-enter-active .az-modal-card,
  .az-modal-leave-active .az-modal-card { transition: none; }
}
</style>
