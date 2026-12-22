<script setup>
import BaseBadge from '../ui/BaseBadge.vue';
import BaseButton from '../ui/BaseButton.vue';

defineProps({
  profile: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['navigate']);
</script>

<template>
  <section id="profil" class="scroll-mt-24 lg:scroll-mt-8 ismi-card p-6 sm:p-9 relative overflow-hidden">
    <div
      class="pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full blur-3xl opacity-25"
      style="background: radial-gradient(circle, #6366f1 0%, #9333ea 45%, transparent 72%)"
      aria-hidden="true"
    />

    <div class="relative space-y-6">
      <div class="flex flex-wrap items-center gap-2">
        <BaseBadge variant="accent">01 · Profil</BaseBadge>
        <BaseBadge variant="primary">NIM {{ profile.nim }}</BaseBadge>
        <BaseBadge variant="neutral">{{ profile.location }}</BaseBadge>
      </div>

      <div>
        <h2 class="ismi-heading ismi-gradient-text text-3xl sm:text-4xl font-semibold leading-tight">
          {{ profile.name }}
        </h2>
        <p class="text-sm sm:text-base font-medium text-indigo-200/95 mt-2">
          {{ profile.headline }}
        </p>
      </div>

      <p class="text-sm sm:text-base text-slate-300/90 leading-relaxed max-w-3xl">
        {{ profile.about }}
      </p>

      <div
        v-if="profile.highlights?.length"
        class="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1"
      >
        <div
          v-for="item in profile.highlights"
          :key="item.label"
          class="rounded-2xl border border-indigo-300/15 bg-white/[0.03] px-4 py-3.5"
        >
          <p class="text-xs uppercase tracking-wider text-slate-400">
            {{ item.label }}
          </p>
          <p class="text-sm sm:text-base font-semibold text-slate-50 mt-1">
            {{ item.value }}
          </p>
        </div>
      </div>

      <div
        v-if="profile.education"
        class="rounded-2xl border border-purple-400/20 bg-gradient-to-r from-blue-500/[0.08] via-indigo-500/[0.08] to-purple-500/[0.1] p-5"
      >
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.16em] text-purple-300">
              Pendidikan
            </p>
            <h3 class="ismi-heading text-lg sm:text-xl font-semibold text-slate-50 mt-1">
              {{ profile.education.degree }} — {{ profile.education.institution }}
            </h3>
          </div>
          <BaseBadge variant="primary" class="self-start sm:self-center">
            {{ profile.education.period }}
          </BaseBadge>
        </div>
        <p v-if="profile.education.focus" class="text-xs sm:text-sm text-slate-300/85 mt-2.5">
          Fokus studi: {{ profile.education.focus }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-3 pt-1">
        <BaseButton variant="primary" size="md" @click="emit('navigate', 'proyek')">
          Jelajahi Proyek
        </BaseButton>
        <BaseButton variant="outline" size="md" @click="emit('navigate', 'kontak')">
          Hubungi Ismiati
        </BaseButton>
      </div>
    </div>
  </section>
</template>
