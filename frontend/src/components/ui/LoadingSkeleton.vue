<script setup>
defineProps({
  variant: {
    type: String,
    default: 'cards',
  },
  count: {
    type: Number,
    default: 3,
  },
  label: {
    type: String,
    default: 'Memuat data...',
  },
});
</script>

<template>
  <div role="status" aria-busy="true" :aria-label="label" class="ui-skeleton">
    <span class="ui-skeleton__sr">{{ label }}</span>

    <div v-if="variant === 'profile'" class="ui-skeleton__panel ui-skeleton__pulse">
      <div class="ui-skeleton__row">
        <span class="ui-skeleton__bar ui-skeleton__bar--pill" style="width: 7rem" />
        <span class="ui-skeleton__bar ui-skeleton__bar--pill" style="width: 9rem" />
      </div>
      <span class="ui-skeleton__bar ui-skeleton__bar--title" style="width: 66%" />
      <div class="ui-skeleton__lines">
        <span class="ui-skeleton__bar" style="width: 100%" />
        <span class="ui-skeleton__bar" style="width: 83%" />
        <span class="ui-skeleton__bar" style="width: 75%" />
      </div>
      <div class="ui-skeleton__grid">
        <span v-for="n in 3" :key="n" class="ui-skeleton__tile" />
      </div>
    </div>

    <div v-else-if="variant === 'detail'" class="ui-skeleton__pulse ui-skeleton__stack">
      <span class="ui-skeleton__bar ui-skeleton__bar--pill" style="width: 8rem" />
      <span class="ui-skeleton__bar ui-skeleton__bar--title" style="width: 80%" />
      <span class="ui-skeleton__hero" />
      <div class="ui-skeleton__lines">
        <span class="ui-skeleton__bar" style="width: 100%" />
        <span class="ui-skeleton__bar" style="width: 92%" />
        <span class="ui-skeleton__bar" style="width: 66%" />
      </div>
    </div>

    <div v-else-if="variant === 'table'" class="ui-skeleton__row-list">
      <div
        v-for="n in count"
        :key="n"
        class="ui-skeleton-row ui-skeleton__pulse"
      >
        <span class="ui-skeleton__bar ui-skeleton__bar--pill" style="width: 5rem" />
        <span class="ui-skeleton__bar" style="flex: 1" />
        <span class="ui-skeleton__bar" style="width: 7rem" />
        <span class="ui-skeleton__bar" style="width: 5rem" />
      </div>
    </div>

    <div v-else class="ui-skeleton__cards">
      <div
        v-for="n in count"
        :key="n"
        class="ui-skeleton-card ui-skeleton__pulse"
      >
        <div class="ui-skeleton__between">
          <span class="ui-skeleton__bar ui-skeleton__bar--pill" style="width: 7rem" />
          <span class="ui-skeleton__dot" />
        </div>
        <span class="ui-skeleton__bar ui-skeleton__bar--title" style="width: 80%" />
        <div class="ui-skeleton__lines">
          <span class="ui-skeleton__bar" style="width: 100%" />
          <span class="ui-skeleton__bar" style="width: 75%" />
        </div>
        <div class="ui-skeleton__row">
          <span class="ui-skeleton__bar ui-skeleton__bar--pill" style="width: 5rem" />
          <span class="ui-skeleton__bar ui-skeleton__bar--pill" style="width: 6rem" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ui-skeleton {
  font-family: var(--ui-font, inherit);
}
.ui-skeleton__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.ui-skeleton__pulse {
  animation: ui-skeleton-pulse 1.6s ease-in-out infinite;
}
.ui-skeleton__panel {
  background: var(--ui-surface, #ffffff);
  border: 1px solid var(--ui-border, #e2e8f0);
  border-radius: var(--ui-card-radius, 1rem);
  padding: 1.75rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.ui-skeleton__stack {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.ui-skeleton__cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.25rem;
}
.ui-skeleton-card {
  background: var(--ui-surface, #ffffff);
  border: 1px solid var(--ui-border, #e2e8f0);
  border-radius: var(--ui-card-radius, 1rem);
  padding: 1.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}
.ui-skeleton__row,
.ui-skeleton__between {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}
.ui-skeleton__between {
  justify-content: space-between;
}
.ui-skeleton__bar {
  display: block;
  height: 0.8rem;
  border-radius: 0.4rem;
  background: var(--ui-skeleton-bg, #e2e8f0);
}
.ui-skeleton__bar--pill {
  height: 1.35rem;
  border-radius: 999px;
  background: var(--ui-skeleton-strong, #cbd5e1);
}
.ui-skeleton__bar--title {
  height: 1.4rem;
  background: var(--ui-skeleton-strong, #cbd5e1);
}
.ui-skeleton__lines {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}
.ui-skeleton__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
}
.ui-skeleton__tile {
  height: 4rem;
  border-radius: 0.75rem;
  background: var(--ui-skeleton-bg, #e2e8f0);
  border: 1px solid var(--ui-border, #e2e8f0);
}
.ui-skeleton__hero {
  display: block;
  height: 11rem;
  border-radius: var(--ui-card-radius, 1rem);
  background: var(--ui-skeleton-bg, #e2e8f0);
  border: 1px solid var(--ui-border, #e2e8f0);
}
.ui-skeleton__row-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.ui-skeleton-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  background: var(--ui-surface, #ffffff);
  border: 1px solid var(--ui-border, #e2e8f0);
  border-radius: var(--ui-card-radius, 0.75rem);
}
.ui-skeleton__dot {
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 999px;
  background: var(--ui-skeleton-bg, #e2e8f0);
}
@keyframes ui-skeleton-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.55;
  }
}
</style>
