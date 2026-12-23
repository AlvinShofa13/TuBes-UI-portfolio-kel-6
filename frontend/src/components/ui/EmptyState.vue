<script setup>
import { computed } from 'vue';
import BaseButton from './BaseButton.vue';

const props = defineProps({
  title: {
    type: String,
    default: 'Data tidak ditemukan',
  },
  description: {
    type: String,
    default: '',
  },
  resetLabel: {
    type: String,
    default: '',
  },
  actionLabel: {
    type: String,
    default: '',
  },
  showAction: {
    type: Boolean,
    default: true,
  },
});

const emit = defineEmits(['reset']);

const buttonLabel = computed(
  () => props.resetLabel || props.actionLabel || 'Reset Filter'
);
</script>

<template>
  <div class="ui-state ui-state--empty">
    <div class="ui-state__icon" aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
        <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    </div>
    <h3 class="ui-state__title">{{ title }}</h3>
    <p v-if="description" class="ui-state__message">{{ description }}</p>
    <div v-if="showAction" class="ui-state__actions">
      <BaseButton variant="secondary" size="sm" @click="emit('reset')">
        {{ buttonLabel }}
      </BaseButton>
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.ui-state {
  font-family: var(--ui-font, inherit);
  border-radius: var(--ui-card-radius, 1rem);
  border: 1px dashed var(--ui-border, #cbd5e1);
  background: var(--ui-surface, #ffffff);
  padding: 2rem 1.5rem;
  text-align: center;
}
.ui-state__icon {
  width: 2.75rem;
  height: 2.75rem;
  margin: 0 auto;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--ui-text-muted, #64748b);
  background: var(--ui-surface-muted, #f8fafc);
  border: 1px solid var(--ui-border, #e2e8f0);
}
.ui-state__title {
  margin: 0.85rem 0 0;
  font-family: var(--ui-heading-font, inherit);
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--ui-heading-color, var(--ui-text, #0f172a));
}
.ui-state__message {
  margin: 0.4rem auto 0;
  max-width: 32rem;
  font-size: 0.86rem;
  line-height: 1.6;
  color: var(--ui-text-muted, #64748b);
}
.ui-state__actions {
  margin-top: 1.15rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}
</style>
