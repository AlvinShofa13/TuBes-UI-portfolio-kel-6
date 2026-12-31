<script setup>
import { computed } from 'vue';
import { resolveAssetUrl } from '@/api/client';

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  experience: {
    type: Object,
    default: null,
  },
  theme: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['close']);

const responsibilities = computed(() =>
  Array.isArray(props.experience?.responsibilities)
    ? props.experience.responsibilities.filter(Boolean)
    : []
);
const tags = computed(() =>
  Array.isArray(props.experience?.tags) ? props.experience.tags.filter(Boolean) : []
);
const evidenceImages = computed(() =>
  (Array.isArray(props.experience?.evidenceImages) ? props.experience.evidenceImages : []).filter(
    (image) => image && image.src
  )
);
const hasExtraDetail = computed(
  () =>
    Boolean(props.experience?.description) ||
    responsibilities.value.length > 0 ||
    tags.value.length > 0 ||
    evidenceImages.value.length > 0
);
</script>

<template>
  <BaseModal
    :open="open && Boolean(experience)"
    :theme="theme"
    :title="experience?.role || 'Detail Pengalaman'"
    :description="experience?.organization || ''"
    size="lg"
    @close="emit('close')"
  >
    <article v-if="experience" class="exp-detail" data-testid="experience-detail">
      <div class="exp-detail__meta">
        <BaseBadge v-if="experience.type" variant="primary" size="sm">
          {{ experience.type }}
        </BaseBadge>
        <BaseBadge v-if="experience.current" variant="success" size="sm" dot>
          Saat ini
        </BaseBadge>
        <span v-if="experience.period" class="exp-detail__period">
          {{ experience.period }}
        </span>
      </div>

      <p v-if="experience.organization || experience.location" class="exp-detail__org">
        {{ experience.organization }}
        <span v-if="experience.location"> · {{ experience.location }}</span>
      </p>

      <section v-if="experience.description" class="exp-detail__block">
        <h4>Deskripsi</h4>
        <p>{{ experience.description }}</p>
      </section>

      <section v-if="responsibilities.length" class="exp-detail__block">
        <h4>Tanggung Jawab</h4>
        <ul>
          <li v-for="(item, idx) in responsibilities" :key="idx">{{ item }}</li>
        </ul>
      </section>

      <section v-if="tags.length" class="exp-detail__block">
        <h4>Tags &amp; Keahlian</h4>
        <div class="exp-detail__tags">
          <BaseBadge v-for="tag in tags" :key="tag" variant="neutral" size="sm">
            {{ tag }}
          </BaseBadge>
        </div>
      </section>

      <section v-if="evidenceImages.length" class="exp-detail__block">
        <h4>Dokumentasi Kegiatan</h4>
        <div class="exp-detail__gallery">
          <figure
            v-for="(image, idx) in evidenceImages"
            :key="`${image.src}-${idx}`"
            class="exp-detail__figure"
          >
            <img
              :src="resolveAssetUrl(image.src)"
              :alt="image.caption || `${experience.role} dokumentasi ${idx + 1}`"
              class="exp-detail__photo"
            />
            <figcaption v-if="image.caption">{{ image.caption }}</figcaption>
          </figure>
        </div>
      </section>

      <p v-if="!hasExtraDetail" class="exp-detail__empty">
        Belum ada rincian tambahan untuk pengalaman ini.
      </p>
    </article>
  </BaseModal>
</template>

<style scoped>
.exp-detail {
  display: flex;
  flex-direction: column;
  gap: 18px;
  color: var(--ui-text, #e2e8f0);
  font-family: var(--ui-font, inherit);
}
.exp-detail__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.exp-detail__period {
  font-size: 0.78rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--ui-text-muted, #94a3b8);
}
.exp-detail__org {
  margin: -8px 0 0;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--ui-accent, #38bdf8);
}
.exp-detail__block h4 {
  margin: 0 0 7px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ui-accent, #38bdf8);
}
.exp-detail__block p,
.exp-detail__block li {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.6;
  color: var(--ui-text, #e2e8f0);
}
.exp-detail__block ul {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.exp-detail__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.exp-detail__gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(150px, 100%), 1fr));
  gap: 10px;
}
.exp-detail__figure {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.exp-detail__photo {
  width: 100%;
  height: 112px;
  object-fit: cover;
  border-radius: 10px;
  border: 1px solid var(--ui-border, #334155);
  background: var(--ui-surface-muted, #0f172a);
}
.exp-detail__figure figcaption {
  font-size: 0.72rem;
  line-height: 1.4;
  color: var(--ui-text-muted, #94a3b8);
}
.exp-detail__empty {
  margin: 0;
  font-size: 0.85rem;
  color: var(--ui-text-muted, #94a3b8);
}
</style>
