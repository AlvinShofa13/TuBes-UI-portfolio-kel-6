<script setup>
import { computed, onMounted, ref } from 'vue';
import { getMemberBySlug } from '@/api/members';
import DitoNavbar from '@/features/dito/components/DitoNavbar.vue';
import HeroAboutSection from '@/features/dito/components/sections/HeroAboutSection.vue';
import ExperienceSection from '@/features/dito/components/sections/ExperienceSection.vue';
import SkillsContactSection from '@/features/dito/components/sections/SkillsContactSection.vue';
import ProjectShowcaseSection from '@/features/dito/components/sections/ProjectShowcaseSection.vue';
import { profileData } from '@/features/dito/data/profileData';

const member = ref(null);
const loading = ref(true);
const error = ref('');

async function loadMember() {
  loading.value = true;
  error.value = '';
  try {
    member.value = await getMemberBySlug('nandito');
  } catch (err) {
    error.value = err?.message || 'Gagal memuat profil dari server.';
  } finally {
    loading.value = false;
  }
}

onMounted(loadMember);

const profile = computed(() =>
  member.value
    ? { ...member.value, fullName: member.value.fullName || member.value.name }
    : null
);

const experiences = computed(() => member.value?.experiences || []);

function normalizeSkill(skill) {
  return { name: skill.name, level: skill.level || '' };
}

const technicalSkills = computed(() =>
  (member.value?.skills || [])
    .filter((skill) => !/soft/i.test(skill.category || ''))
    .map(normalizeSkill)
);

const softSkills = computed(() =>
  (member.value?.skills || [])
    .filter((skill) => /soft/i.test(skill.category || ''))
    .map(normalizeSkill)
);
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 flex flex-col" data-theme="dito">
    <DitoNavbar />

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
      <LoadingSkeleton
        v-if="loading"
        variant="profile"
        label="Memuat profil Nandito..."
      />

      <ErrorState
        v-else-if="error"
        title="Gagal memuat profil Nandito"
        :message="error"
        :retrying="loading"
        @retry="loadMember"
      />

      <template v-else-if="profile">
        <HeroAboutSection id="profil" :profile="profile" />

        <ExperienceSection
          id="pengalaman"
          :experiences="experiences"
          :certifications="profileData.certifications"
        />

        <SkillsContactSection
          :technical-skills="technicalSkills"
          :soft-skills="softSkills"
          :contacts="profile.contacts || {}"
        >
          <ProjectShowcaseSection id="proyek" />
        </SkillsContactSection>
      </template>
    </main>

    <footer class="border-t border-slate-200 bg-white py-6">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <p>&copy; {{ new Date().getFullYear() }} {{ profile?.fullName || 'Nandito Maulana Yedikar' }} &mdash; Kelompok 6 UI Lanjut</p>
        <router-link to="/" class="text-blue-600 hover:text-blue-700 font-medium">
          Kembali ke Beranda Kelompok
        </router-link>
      </div>
    </footer>
  </div>
</template>
