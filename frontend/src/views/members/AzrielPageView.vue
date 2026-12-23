<script setup>
import { computed, ref } from 'vue';
import { useMember } from '@/composables/useMember';
import { resolveAssetUrl } from '@/api/client';
import ExperienceDetailModal from '@/components/ExperienceDetailModal.vue';
import { buildMemberContactLinks } from '@/utils/memberContacts';

const { member, loading, error, reload } = useMember('azriel');

const contactLinks = computed(() => buildMemberContactLinks(member.value));
const skills = computed(() => member.value?.skills || []);
const experiences = computed(() => member.value?.experiences || []);
const projects = computed(() => member.value?.projects || []);

const selectedExperience = ref(null);

function openExperienceDetail(exp) {
  selectedExperience.value = exp;
}

function closeExperienceDetail() {
  selectedExperience.value = null;
}
</script>

<template>
  <div class="azriel-page" data-theme="azriel">
    <header class="topbar">
      <RouterLink to="/" class="brand">
        <span class="accent">KELOMPOK</span> <span>6</span>
      </RouterLink>
      <BaseButton to="/" variant="outline" size="sm">← Kembali ke Tim</BaseButton>
    </header>

    <main v-if="loading" class="state-page">
      <LoadingSkeleton variant="profile" label="Memuat profil Azriel..." />
    </main>

    <main v-else-if="error" class="state-page">
      <ErrorState
        title="Gagal memuat profil Azriel"
        :message="error.message || 'Gagal memuat data dari server.'"
        :retrying="loading"
        @retry="reload"
      />
    </main>

    <main v-else-if="member" class="container">
      <aside class="profile-card">
        <div class="avatar-box">
          <span class="initials">{{ member.initials }}</span>
          <img
            v-if="member.photo"
            :src="resolveAssetUrl(member.photo)"
            :alt="member.name"
            class="avatar-img"
            @error="(e) => (e.target.style.display = 'none')"
          />
        </div>
        <h1>{{ member.name }}</h1>
        <p class="nim">NIM {{ member.nim }}</p>
        <p class="role">{{ member.headline || 'Backend Developer' }}</p>
        <p class="bio">{{ member.description }}</p>

        <div class="skills">
          <span v-for="s in skills" :key="s.id || s.name" class="skill-chip">{{ s.name }}</span>
        </div>
        <p v-if="!skills.length" class="skills-empty">Belum ada data keahlian di database.</p>

        <div class="socials">
          <template v-for="link in contactLinks" :key="link.key">
            <a
              v-if="link.url"
              :href="link.url"
              :target="link.key === 'email' ? undefined : '_blank'"
              :rel="link.key === 'email' ? undefined : 'noreferrer'"
              class="social-link"
            >
              {{ link.label }}
            </a>
            <span
              v-else
              class="social-link social-link--empty"
              :title="`${link.label} belum ditautkan`"
            >
              {{ link.label }}
            </span>
          </template>
        </div>
      </aside>

      <section class="content">
        <div class="block">
          <SectionHeader eyebrow="Pengalaman" title="Pengalaman & Organisasi" />
          <EmptyState
            v-if="!experiences.length"
            title="Belum ada pengalaman"
            description="Data pengalaman Azriel belum ditambahkan."
            :show-action="false"
          />
          <div
            v-for="exp in experiences"
            :key="exp.id"
            class="item-card experience-card"
            role="button"
            tabindex="0"
            @click="openExperienceDetail(exp)"
            @keydown.enter.prevent="openExperienceDetail(exp)"
            @keydown.space.prevent="openExperienceDetail(exp)"
          >
            <div class="item-head">
              <div>
                <p class="item-title">{{ exp.role }}</p>
                <p class="item-sub">{{ exp.organization }}</p>
              </div>
              <span class="item-period">{{ exp.period }}</span>
            </div>
            <p v-if="exp.description" class="item-desc">{{ exp.description }}</p>
            <span class="detail-cta">Lihat Detail →</span>
          </div>
        </div>

        <div class="block">
          <SectionHeader eyebrow="Portofolio" title="Proyek Azriel" />
          <EmptyState
            v-if="!projects.length"
            title="Belum ada proyek"
            description="Data proyek Azriel belum ditambahkan."
            :show-action="false"
          />
          <div v-else class="project-grid">
            <article v-for="p in projects" :key="p.id" class="item-card">
              <div class="item-head">
                <div>
                  <p class="item-title">{{ p.title }}</p>
                  <p class="item-sub">{{ p.role || p.category }}</p>
                </div>
                <span class="item-period">{{ p.period }}</span>
              </div>
              <div v-if="p.owners?.length > 1" class="owner-badges">
                <span v-for="o in p.owners" :key="o" class="owner-badge">{{ o.toUpperCase() }}</span>
              </div>
              <div v-if="(p.images || (p.imageUrl ? [p.imageUrl] : [])).length" class="project-photos">
                <img
                  v-for="(img, idx) in (p.images || [p.imageUrl])"
                  :key="`${img}-${idx}`"
                  :src="resolveAssetUrl(img)"
                  :alt="`${p.title} foto ${idx + 1}`"
                  class="project-photo"
                />
              </div>
              <p v-if="p.summary" class="item-desc">{{ p.summary }}</p>
              <div v-if="p.techStack?.length" class="tech-list">
                <span v-for="tech in p.techStack" :key="tech" class="skill-chip">{{ tech }}</span>
              </div>
            </article>
          </div>
        </div>
      </section>
    </main>

    <ExperienceDetailModal
      :open="Boolean(selectedExperience)"
      :experience="selectedExperience"
      theme="azriel"
      @close="closeExperienceDetail"
    />
  </div>
</template>

<style scoped>
.azriel-page {
  min-height: 100vh;
  background: #050b12;
  color: #e6eaf2;
}
.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 20px 32px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.brand {
  font-weight: 700;
  font-size: 1.1rem;
  text-decoration: none;
  color: #fff;
}
.brand .accent {
  color: #34d399;
}
.state-page {
  max-width: 960px;
  margin: 0 auto;
  padding: 48px 24px;
}
@media (max-width: 640px) {
  .state-page {
    padding: 32px 16px;
  }
}
.container {
  max-width: 1120px;
  margin: 0 auto;
  padding: 36px 24px;
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 32px;
}
.profile-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(16, 185, 129, 0.25);
  border-radius: 16px;
  padding: 24px;
  height: fit-content;
}
.avatar-box {
  width: 120px;
  height: 144px;
  margin: 0 auto 16px;
  border-radius: 14px;
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(160deg, #0d1f1c, #050b12);
  border: 1px solid rgba(16, 185, 129, 0.5);
}
.initials {
  font-size: 2rem;
  font-weight: 700;
}
.avatar-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.profile-card h1 {
  margin: 0;
  font-size: 1.3rem;
  text-align: center;
}
.nim {
  margin: 4px 0 0;
  text-align: center;
  font-size: 0.85rem;
  color: #34d399;
  font-family: monospace;
}
.role {
  margin: 6px 0 12px;
  text-align: center;
  font-size: 0.85rem;
  color: #22d3ee;
}
.bio {
  font-size: 0.88rem;
  line-height: 1.5;
  color: #9aa3b2;
}
.skills,
.tech-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 14px;
}
.skills-empty {
  margin: 10px 0 0;
  font-size: 0.8rem;
  color: #9aa3b2;
}
.skill-chip {
  font-size: 0.75rem;
  padding: 4px 10px;
  border-radius: 6px;
  background: rgba(16, 185, 129, 0.14);
  border: 1px solid rgba(16, 185, 129, 0.3);
}
.socials {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}
.social-link {
  font-size: 0.8rem;
  color: #9aa3b2;
  padding: 5px 10px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 6px;
  text-decoration: none;
}
.social-link--empty {
  opacity: 0.55;
  border-style: dashed;
  cursor: default;
}
.content {
  display: flex;
  flex-direction: column;
  gap: 32px;
  min-width: 0;
}
.item-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 14px;
  padding: 18px 20px;
  margin-top: 12px;
}
.experience-card {
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
}
.experience-card:hover,
.experience-card:focus-visible {
  border-color: rgba(52, 211, 153, 0.55);
  transform: translateY(-2px);
  box-shadow: 0 12px 28px rgba(2, 6, 23, 0.4);
  outline: none;
}
.experience-card:focus-visible {
  box-shadow: 0 0 0 2px rgba(52, 211, 153, 0.55), 0 12px 28px rgba(2, 6, 23, 0.4);
}
.detail-cta {
  display: inline-block;
  margin-top: 10px;
  font-size: 0.82rem;
  font-weight: 600;
  color: #34d399;
}
.item-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
}
.item-title {
  margin: 0;
  font-size: 0.98rem;
  font-weight: 600;
}
.item-sub {
  margin: 3px 0 0;
  font-size: 0.82rem;
  color: #34d399;
}
.item-period {
  font-size: 0.75rem;
  font-family: monospace;
  color: #9aa3b2;
}
.owner-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 8px;
}
.owner-badge {
  font-size: 0.66rem;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.16);
  color: #6ee7b7;
}
.project-photos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(78px, 1fr));
  gap: 6px;
  margin-top: 10px;
}
.project-photo {
  width: 100%;
  height: 64px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.12);
}
.item-desc {
  margin: 10px 0 0;
  font-size: 0.86rem;
  line-height: 1.55;
  color: #9aa3b2;
}
.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
  gap: 14px;
}
@media (max-width: 780px) {
  .container {
    grid-template-columns: 1fr;
    gap: 24px;
  }
}
@media (max-width: 640px) {
  .topbar {
    padding: 16px;
  }
  .container {
    padding: 24px 16px;
  }
  .profile-card {
    padding: 20px;
  }
  .project-grid {
    grid-template-columns: 1fr;
  }
}
</style>
