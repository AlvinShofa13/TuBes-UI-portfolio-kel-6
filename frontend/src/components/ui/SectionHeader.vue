<script setup>
defineProps({
  eyebrow: {
    type: String,
    default: '',
  },
  title: {
    type: String,
    required: true,
  },
  subtitle: {
    type: String,
    default: '',
  },
  align: {
    type: String,
    default: 'left',
  },
});
</script>

<template>
  <div class="ui-section-header" :class="[align === 'center' ? 'is-center' : '']">
    <div class="ui-section-header__main">
      <p v-if="eyebrow" class="ui-section-header__eyebrow">{{ eyebrow }}</p>
      <h2 class="ui-section-header__title">{{ title }}</h2>
      <p v-if="subtitle" class="ui-section-header__subtitle">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.actions" class="ui-section-header__actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.ui-section-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}
.ui-section-header.is-center {
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.ui-section-header__main {
  max-width: 42rem;
  min-width: 0;
}
.ui-section-header__eyebrow {
  margin: 0 0 0.5rem;
  font-family: var(--ui-font, inherit);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ui-accent, #6366f1);
}
.ui-section-header__title {
  margin: 0;
  font-family: var(--ui-heading-font, inherit);
  font-size: clamp(1.5rem, 2.4vw, 1.9rem);
  font-weight: 600;
  line-height: 1.2;
  color: var(--ui-heading-color, var(--ui-text, #0f172a));
}
.ui-section-header__subtitle {
  margin: 0.5rem 0 0;
  font-family: var(--ui-font, inherit);
  font-size: 0.9rem;
  line-height: 1.6;
  color: var(--ui-text-muted, #64748b);
}
.ui-section-header__actions {
  flex-shrink: 0;
}
</style>
