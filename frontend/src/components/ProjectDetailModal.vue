<script setup>
import { computed } from 'vue';
import BaseModal from '@/components/ui/BaseModal.vue';
import BaseBadge from '@/components/ui/BaseBadge.vue';
import { resolveAssetUrl } from '@/api/client';

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  project: {
    type: Object,
    default: null,
  },
  theme: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['close']);

const images = computed(() => {
  const project = props.project;
  if (!project) return [];
  if (Array.isArray(project.images) && project.images.length) {
    return project.images.filter(Boolean);
  }
  const fallback = project.imageUrl || project.image_url;
  return fallback ? [fallback] : [];
});

const owners = computed(() =>
  Array.isArray(props.project?.owners) ? props.project.owners.filter(Boolean) : []
);
const features = computed(() =>
  Array.isArray(props.project?.features) ? props.project.features.filter(Boolean) : []
);
const techStack = computed(() => {
  const stack = props.project?.techStack ?? props.project?.tech_stack;
  return Array.isArray(stack) ? stack.filter(Boolean) : [];
});
const repoUrl = computed(() => props.project?.repoUrl || props.project?.repo_url || '');
const demoUrl = computed(() => props.project?.demoUrl || props.project?.demo_url || '');
</script>

<template>
  <BaseModal
    :open="open && Boolean(project)"
    :theme="theme"
    :title="project?.title || 'Detail Project'"
    :description="project?.category || ''"
    size="xl"
    @close="emit('close')"
  >
    <article v-if="project" class="project-detail" data-testid="project-detail">
      <div class="project-detail__meta">
        <BaseBadge v-if="project.category" variant="primary" size="sm">
          {{ project.category }}
        </BaseBadge>
        <span v-if="project.period" class="project-detail__period">{{ project.period }}</span>
        <span v-if="project.role" class="project-detail__role">{{ project.role }}</span>
      </div>

      <p v-if="project.summary || project.description" class="project-detail__summary">
        {{ project.summary || project.description }}
      </p>

      <div v-if="owners.length > 1" class="project-detail__owners">
        <span class="project-detail__label">Dikerjakan bersama</span>
        <div class="project-detail__owner-list">
          <BaseBadge v-for="owner in owners" :key="owner" variant="accent" size="sm">
            {{ owner.toUpperCase() }}
          </BaseBadge>
        </div>
      </div>

      <div v-if="images.length" class="project-detail__gallery">
        <img
          v-for="(image, idx) in images"
          :key="`${image}-${idx}`"
          :src="resolveAssetUrl(image)"
          :alt="`${project.title} foto ${idx + 1}`"
          class="project-detail__photo"
        />
      </div>

      <section v-if="project.background" class="project-detail__block">
        <h4>Latar Belakang</h4>
        <p>{{ project.background }}</p>
      </section>

      <section v-if="project.objective" class="project-detail__block">
        <h4>Tujuan</h4>
        <p>{{ project.objective }}</p>
      </section>

      <section v-if="features.length" class="project-detail__block">
        <h4>Fitur Utama</h4>
        <ul>
          <li v-for="(feature, idx) in features" :key="idx">{{ feature }}</li>
        </ul>
      </section>

      <section v-if="project.contribution" class="project-detail__block">
        <h4>Kontribusi</h4>
        <p>{{ project.contribution }}</p>
      </section>

      <section v-if="techStack.length" class="project-detail__block">
        <h4>Teknologi</h4>
        <div class="project-detail__tech">
          <BaseBadge v-for="tech in techStack" :key="tech" variant="neutral" size="sm">
            {{ tech }}
          </BaseBadge>
        </div>
      </section>

      <div v-if="repoUrl || demoUrl" class="project-detail__links">
        <a v-if="repoUrl" :href="repoUrl" target="_blank" rel="noreferrer" class="project-detail__link project-detail__link--outline">
          Repository
        </a>
        <a v-if="demoUrl" :href="demoUrl" target="_blank" rel="noreferrer" class="project-detail__link project-detail__link--primary">
          Live Demo
        </a>
      </div>
    </article>
  </BaseModal>
</template>

<style scoped>
.project-detail {
  display: flex;
  flex-direction: column;
  gap: 18px;
  color: var(--ui-text, #e2e8f0);
}
.project-detail__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.project-detail__period,
.project-detail__role {
  font-size: 0.78rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--ui-text-muted, #94a3b8);
}
.project-detail__summary {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.65;
  color: var(--ui-text, #e2e8f0);
}
.project-detail__owners {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.project-detail__label {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ui-accent, #38bdf8);
}
.project-detail__owner-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.project-detail__gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(150px, 100%), 1fr));
  gap: 10px;
}
.project-detail__photo {
  width: 100%;
  height: 130px;
  object-fit: cover;
  border-radius: 10px;
  border: 1px solid var(--ui-border, #334155);
  background: var(--ui-surface-muted, #0f172a);
}
.project-detail__block h4 {
  margin: 0 0 7px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ui-accent, #38bdf8);
}
.project-detail__block p,
.project-detail__block li {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.6;
  color: var(--ui-text, #e2e8f0);
}
.project-detail__block ul {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.project-detail__tech {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.project-detail__links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 2px;
}
.project-detail__link {
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: none;
}
.project-detail__link--primary {
  background: #3b82f6;
  color: #fff;
}
.project-detail__link--outline {
  border: 1px solid var(--ui-border, #334155);
  color: var(--ui-text, #e2e8f0);
}
</style>
