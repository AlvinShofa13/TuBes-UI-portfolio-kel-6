<script setup>
import BaseButton from './BaseButton.vue';

defineProps({
  title: {
    type: String,
    default: 'Gagal memuat data',
  },
  message: {
    type: String,
    default: 'Terjadi gangguan saat menghubungi server API. Silakan coba beberapa saat lagi.',
  },
  retryLabel: {
    type: String,
    default: 'Coba Lagi',
  },
  retrying: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['retry']);
</script>

<template>
  <div role="alert" class="ui-state ui-state--error">
    <div class="ui-state__icon" aria-hidden="true">!</div>
    <h3 class="ui-state__title">{{ title }}</h3>
    <p class="ui-state__message">{{ message }}</p>
    <div class="ui-state__actions">
      <BaseButton variant="primary" size="sm" :loading="retrying" @click="emit('retry')">
        {{ retryLabel }}
      </BaseButton>
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.ui-state {
  font-family: var(--ui-font, inherit);
  border-radius: var(--ui-card-radius, 1rem);
  border: 1px solid var(--ui-border, #e2e8f0);
  background: var(--ui-surface, #ffffff);
  padding: 1.75rem;
  text-align: center;
}
.ui-state--error {
  border-color: var(--ui-danger-border, #fecaca);
  background: var(--ui-danger-bg, #fef2f2);
}
.ui-state__icon {
  width: 2.75rem;
  height: 2.75rem;
  margin: 0 auto;
  border-radius: 0.85rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--ui-danger-text, #b91c1c);
  background: color-mix(in srgb, currentColor 12%, transparent);
  border: 1px solid var(--ui-danger-border, #fecaca);
}
.ui-state__title {
  margin: 1rem 0 0;
  font-family: var(--ui-heading-font, inherit);
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--ui-heading-color, var(--ui-text, #0f172a));
}
.ui-state__message {
  margin: 0.5rem auto 0;
  max-width: 32rem;
  font-size: 0.88rem;
  line-height: 1.6;
  color: var(--ui-text-muted, #64748b);
}
.ui-state__actions {
  margin-top: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}
</style>
