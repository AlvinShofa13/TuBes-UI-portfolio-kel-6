<script setup>
import { computed, ref } from 'vue';
import { resolveAssetUrl } from '@/api/client';

const props = defineProps({
  profile: {
    type: Object,
    required: true,
  },
});

const photoUrl = '/assets/members/nandito.jpg';
const photoFailed = ref(false);
const photoSrc = computed(() => resolveAssetUrl(props.profile.photo || photoUrl));

function scrollTo(selector) {
  const el = document.querySelector(selector);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
</script>

<template>
  <section class="scroll-mt-24 bg-[#0d1430]/80 backdrop-blur-sm border border-white/10 rounded-2xl p-6 sm:p-10 shadow-lg">
    <div class="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8 lg:gap-10 items-start">
      <div>
        <div class="flex flex-wrap items-center gap-2.5">
          <BaseBadge variant="primary" dot>
            NIM {{ profile.nim }}
          </BaseBadge>
          <BaseBadge variant="neutral">
            {{ profile.location }}
          </BaseBadge>
        </div>

        <h1 class="mt-4 text-3xl sm:text-4xl lg:text-[40px] font-bold tracking-tight text-white leading-tight">
          {{ profile.fullName }}
        </h1>

        <p class="mt-2 text-base sm:text-lg font-semibold text-sky-400">
          {{ profile.headline }}
        </p>

        <p class="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
          {{ profile.about }}
        </p>

        <div class="mt-7 flex flex-wrap items-center gap-3">
          <BaseButton variant="primary" size="md" @click="scrollTo('#proyek')">
            Lihat Showcase Proyek
          </BaseButton>
          <BaseButton variant="secondary" size="md" @click="scrollTo('#kontak')">
            Hubungi Saya
          </BaseButton>
          <a
            v-if="profile.contacts?.email"
            :href="`mailto:${profile.contacts.email}`"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <span>Email</span>
            <span aria-hidden="true">&nearr;</span>
          </a>
          <a
            v-if="profile.contacts?.githubUrl"
            :href="profile.contacts.githubUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <span>GitHub</span>
            <span aria-hidden="true">&nearr;</span>
          </a>
          <a
            v-if="profile.contacts?.linkedinUrl"
            :href="profile.contacts.linkedinUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-300 hover:text-sky-300 hover:bg-blue-500/15 rounded-lg transition-colors"
          >
            <span>LinkedIn</span>
            <span aria-hidden="true">&nearr;</span>
          </a>
        </div>
      </div>

      <aside class="bg-[#070d22]/90 border border-white/10 rounded-xl p-5 space-y-5">
        <div class="flex items-center gap-4">
          <div class="relative w-16 h-16 rounded-2xl overflow-hidden bg-blue-600/30 border border-blue-400/40 text-white flex items-center justify-center font-bold text-xl shrink-0 shadow-xs">
            <span>{{ profile.initials }}</span>
            <img
              v-if="!photoFailed"
              :src="photoSrc"
              :alt="profile.fullName"
              class="absolute inset-0 w-full h-full object-cover"
              @error="photoFailed = true"
            />
          </div>
          <div class="min-w-0">
            <p class="text-xs font-mono uppercase tracking-wider text-slate-400">Status Saat Ini</p>
            <p class="text-sm font-semibold text-white truncate">Software Tester &amp; TW</p>
            <p class="text-xs text-emerald-400 font-medium mt-0.5">Aktif Berkarier &amp; Studi</p>
          </div>
        </div>

        <div class="border-t border-white/10 pt-4 space-y-3.5 text-sm">
          <div>
            <p class="text-xs font-medium text-slate-400 uppercase tracking-wider">Pendidikan</p>
            <p class="mt-0.5 font-semibold text-slate-100">{{ profile.education.degree }}</p>
            <p class="text-slate-300 text-xs sm:text-sm">{{ profile.education.institution }}</p>
            <p class="text-xs font-mono text-slate-400 mt-0.5">{{ profile.education.period }}</p>
          </div>

          <div>
            <p class="text-xs font-medium text-slate-400 uppercase tracking-wider">Domisili</p>
            <p class="mt-0.5 font-medium text-slate-200">{{ profile.location }}</p>
          </div>
        </div>
      </aside>
    </div>
  </section>
</template>
