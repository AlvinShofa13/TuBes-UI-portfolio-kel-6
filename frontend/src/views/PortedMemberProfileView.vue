<template>
  <div class="min-h-screen relative overflow-hidden">
    <div class="absolute inset-0 grid-bg opacity-40" />
    <header class="relative z-10 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-4 sm:py-6">
      <router-link to="/" class="font-display text-lg font-semibold">
        <span :style="{ color: '#3b82f6' }">KELOMPOK</span> <span :style="{ color: '#fff' }">6</span>
      </router-link>
      <button @click="router.push('/')" class="text-sm px-4 py-2 rounded-lg border" :style="{ borderColor: 'rgba(255,255,255,0.15)', color: '#9aa3b2' }">
        ← Back to team
      </button>
    </header>

    <div v-if="loading" class="relative z-10 max-w-xl mx-auto px-4 sm:px-6 py-12">
      <LoadingSkeleton variant="profile" label="Memuat profil anggota..." />
    </div>

    <div v-else-if="error" class="relative z-10 max-w-xl mx-auto px-4 sm:px-6 py-12">
      <ErrorState
        title="Gagal memuat profil anggota"
        :message="error.message || 'Terjadi kendala saat memuat data anggota.'"
        :retrying="loading"
        @retry="load"
      >
        <template #actions>
          <BaseButton to="/" variant="outline" size="sm">Kembali ke Tim</BaseButton>
        </template>
      </ErrorState>
    </div>

    <div v-else-if="!member" class="min-h-screen flex items-center justify-center">
      <div class="text-center">
        <p class="text-xl mb-4">Member not found.</p>
        <router-link to="/" class="underline" :style="{ color: '#3b82f6' }">Back</router-link>
      </div>
    </div>

    <main v-else class="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 grid md:grid-cols-[260px_1fr] gap-8 md:gap-10">
      <div class="flex flex-col items-center">
        <div
          class="w-48 sm:w-56 h-60 sm:h-72 max-w-full rounded-2xl overflow-hidden border relative"
          :style="{ borderColor: 'rgba(59,130,246,0.6)', boxShadow: '0 0 30px rgba(59,130,246,0.3)' }"
        >
          <div class="absolute inset-0 flex items-center justify-center text-4xl font-display" :style="{ background: 'linear-gradient(160deg,#0d1430,#050816)', color: '#e6eaf2' }">
            {{ member.initials }}
          </div>
          <img v-if="member.photo" :src="resolveAssetUrl(member.photo)" :alt="member.name" class="absolute inset-0 w-full h-full object-cover" @error="(e) => ((e.target).style.display = 'none')" />
        </div>
        <h2 class="font-display text-2xl mt-6 text-center">{{ member.name }}</h2>
        <p class="text-sm mt-1 font-mono" :style="{ color: '#8b5cf6' }">NIM {{ member.nim }}</p>
        <div class="flex flex-wrap justify-center gap-3 mt-4">
          <template v-for="link in contactLinks" :key="link.key">
            <a
              v-if="link.url"
              :href="link.url"
              :target="link.key === 'email' ? undefined : '_blank'"
              :rel="link.key === 'email' ? undefined : 'noreferrer'"
              class="text-xs px-3 py-1.5 rounded-md border"
              :style="{ borderColor: 'rgba(255,255,255,0.15)', color: '#9aa3b2' }"
            >
              {{ link.label }}
            </a>
            <span
              v-else
              class="text-xs px-3 py-1.5 rounded-md border"
              :style="{
                borderColor: 'rgba(255,255,255,0.12)',
                borderStyle: 'dashed',
                color: 'rgba(154,163,178,0.55)',
              }"
              :title="`${link.label} belum ditautkan`"
            >
              {{ link.label }}
            </span>
          </template>
        </div>
      </div>

      <div class="space-y-8">
        <section>
          <h3 class="font-display text-lg mb-2" :style="{ color: '#22d3ee' }">About</h3>
          <p :style="{ color: '#9aa3b2' }">{{ member.description || member.about }}</p>
        </section>

        <section>
          <h3 class="font-display text-lg mb-3" :style="{ color: '#22d3ee' }">Skills</h3>
          <div v-if="member.skills?.length" class="flex flex-wrap gap-2">
            <span v-for="s in member.skills" :key="s.id || s.name" class="text-xs px-3 py-1.5 rounded-md" :style="{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.3)', color: '#e6eaf2' }">
              {{ s.name }}
            </span>
          </div>
          <p v-else class="text-sm" :style="{ color: '#9aa3b2' }">Belum ada data keahlian.</p>
        </section>

        <section>
          <h3 class="font-display text-lg mb-3" :style="{ color: '#22d3ee' }">Pengalaman</h3>
          <div v-if="member.experiences?.length" class="space-y-3">
            <div v-for="exp in member.experiences" :key="exp.id" class="p-4 rounded-xl border" :style="{ borderColor: 'rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)' }">
              <p class="font-medium">{{ exp.role }} · {{ exp.organization }}</p>
              <p class="text-xs mt-1" :style="{ color: '#9aa3b2' }">{{ exp.period }}</p>
              <p v-if="exp.description" class="text-sm mt-2" :style="{ color: '#cbd5e1' }">{{ exp.description }}</p>
            </div>
          </div>
          <p v-else class="text-sm" :style="{ color: '#9aa3b2' }">Belum ada data pengalaman.</p>
        </section>

        <section>
          <h3 class="font-display text-lg mb-3" :style="{ color: '#22d3ee' }">Projects</h3>
          <div v-if="member.projects?.length" class="space-y-3">
            <div v-for="p in member.projects" :key="p.id || p.slug || p.title" class="p-4 rounded-xl border" :style="{ borderColor: 'rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)' }">
              <div class="flex flex-wrap items-start justify-between gap-2">
                <p class="font-medium">{{ p.title }}</p>
                <div v-if="p.owners?.length > 1" class="flex flex-wrap gap-1">
                  <span v-for="owner in p.owners" :key="owner" class="text-[10px] uppercase px-2 py-0.5 rounded-full" :style="{ background: 'rgba(139,92,246,0.16)', color: '#c4b5fd' }">
                    {{ owner.toUpperCase() }}
                  </span>
                </div>
              </div>
              <p class="text-sm mt-1" :style="{ color: '#9aa3b2' }">{{ p.summary || p.description }}</p>
              <div v-if="projectImages(p).length" class="project-photos">
                <img
                  v-for="(img, idx) in projectImages(p)"
                  :key="`${img}-${idx}`"
                  :src="resolveAssetUrl(img)"
                  :alt="`${p.title} foto ${idx + 1}`"
                  class="project-photo"
                />
              </div>
            </div>
          </div>
          <p v-else class="text-sm" :style="{ color: '#9aa3b2' }">Belum ada data proyek.</p>
        </section>
      </div>
    </main>
  </div>
</template>

<style scoped>
.project-photos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(120px, 100%), 1fr));
  gap: 8px;
  margin-top: 12px;
}
.project-photo {
  width: 100%;
  height: 90px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.12);
}
</style>

<script setup>
import { computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMember } from '@/composables/useMember';
import { resolveAssetUrl } from '@/api/client';
import { buildMemberContactLinks } from '@/utils/memberContacts';

const route = useRoute();
const router = useRouter();
const { member, loading, error, reload } = useMember(route.params.slug);

const contactLinks = computed(() => buildMemberContactLinks(member.value));

function projectImages(project) {
  if (Array.isArray(project?.images) && project.images.length) return project.images;
  return project?.imageUrl ? [project.imageUrl] : [];
}

function load() {
  reload();
}

watch(
  () => route.params.slug,
  () => {
    member.value = null;
    reload();
  }
);
</script>
