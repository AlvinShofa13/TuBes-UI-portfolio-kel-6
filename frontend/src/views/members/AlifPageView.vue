<script setup>
import { computed, ref } from 'vue';
import { useMember } from '@/composables/useMember';
import { resolveAssetUrl } from '@/api/client';
import ExperienceDetailModal from '@/components/ExperienceDetailModal.vue';
import { buildMemberContactLinks } from '@/utils/memberContacts';

const CV_URL = 'https://www.canva.com/design/DAGs3DM9LwE/JjGMRgW5R9eJJbEYl3iaDw/view';

const { member, loading, error, reload } = useMember('alif');

const profile = computed(() => member.value || null);
const contactLinks = computed(() => buildMemberContactLinks(profile.value));
const experiences = computed(() => member.value?.experiences || []);
const skills = computed(() => member.value?.skills || []);
const projects = computed(() => member.value?.projects || []);
const aboutText = computed(
  () => profile.value?.about || profile.value?.description || '',
);

const groupedSkills = computed(() => {
  const groups = [];
  const map = new Map();
  for (const skill of skills.value) {
    const category = skill?.category || 'Technical';
    if (!map.has(category)) {
      const group = { category, items: [] };
      map.set(category, group);
      groups.push(group);
    }
    map.get(category).items.push({ name: skill.name, level: skill.level || '' });
  }
  return groups;
});

const selectedExperience = ref(null);

function openExperienceDetail(exp) {
  selectedExperience.value = exp;
}

function closeExperienceDetail() {
  selectedExperience.value = null;
}
</script>

<template>
  <div class="alif-page" data-theme="alif">
    <header class="topbar">
      <RouterLink to="/" class="brand">
        <span class="blue">KELOMPOK</span> <span>6</span>
      </RouterLink>
      <div class="topbar-actions">
        <BaseButton to="/" variant="outline" size="sm">← Kembali ke Tim</BaseButton>
      </div>
    </header>

    <main v-if="loading" class="state-page">
      <LoadingSkeleton variant="profile" label="Memuat profil Alif..." />
    </main>

    <main v-else-if="error" class="state-page">
      <ErrorState
        title="Gagal memuat profil Alif"
        :message="error.message || 'Gagal memuat data dari server.'"
        :retrying="loading"
        @retry="reload"
      />
    </main>

    <main v-else-if="profile" class="container">
      <!-- Hero -->
      <section class="hero">
        <div class="hero-inner">
          <div class="hero-avatar">
            <img
              v-if="profile.photo"
              :src="resolveAssetUrl(profile.photo)"
              :alt="profile.name"
              class="hero-avatar-img"
              @error="(e) => (e.target.style.display = 'none')"
            />
            <span v-else class="hero-initials">{{ profile.initials }}</span>
          </div>
          <div class="hero-info">
            <p class="hero-eyebrow">AI Developer · Kelompok 6</p>
            <h1 class="hero-name">{{ profile.name }}</h1>
            <p class="hero-role">{{ profile.headline }}</p>
            <p v-if="profile.nim" class="hero-nim">NIM {{ profile.nim }}</p>
            <p class="hero-bio">{{ profile.description }}</p>
            <div class="hero-actions">
              <a :href="CV_URL" target="_blank" rel="noreferrer" class="btn btn-primary">
                📄 Lihat CV
              </a>
              <BaseButton
                variant="outline"
                size="sm"
                :to="{ name: 'home' }"
              >
                Kembali ke Tim
              </BaseButton>
            </div>
            <div class="hero-contacts">
              <template v-for="link in contactLinks" :key="link.key">
                <a
                  v-if="link.url"
                  :href="link.url"
                  :target="link.key === 'email' ? undefined : '_blank'"
                  :rel="link.key === 'email' ? undefined : 'noreferrer'"
                  class="contact-chip social-link"
                >
                  {{ link.label }}
                </a>
              </template>
            </div>
          </div>
        </div>
      </section>

      <div class="layout">
      <aside class="profile-card">
        <h2 class="card-title">Tentang Saya</h2>
        <p class="card-bio">{{ aboutText }}</p>

        <h3 class="card-title skill-title">Keahlian</h3>
        <div class="skill-groups">
          <template v-for="group in groupedSkills" :key="group.category">
            <div class="skill-group">
              <h3 class="skill-group-title">{{ group.category }}</h3>
              <div class="skill-chips">
                <span
                  v-for="(s, idx) in group.items"
                  :key="`${group.category}-${idx}`"
                  class="skill-chip"
                >
                  {{ s.name }}
                  <span v-if="s.level" class="skill-level">{{ s.level }}</span>
                </span>
              </div>
            </div>
          </template>
          <div v-if="!groupedSkills.length" class="skill-empty">
            Belum ada data keahlian di database.
          </div>
        </div>

      </aside>

      <section class="content-section">
        <!-- Pengalaman -->
        <div class="block">
          <div class="block-head">
            <h3 class="block-title">Pengalaman Magang</h3>
          </div>
          <EmptyState
            v-if="!experiences.length"
            title="Belum ada pengalaman magang"
            description="Data pengalaman Alif belum ditambahkan. Silakan tambahkan melalui halaman Admin."
            :show-action="false"
          />
          <div v-else class="intern-list">
            <article
              v-for="(it, idx) in experiences"
              :key="it.id || idx"
              class="intern-card"
              role="button"
              tabindex="0"
              @click="openExperienceDetail(it)"
              @keydown.enter.prevent="openExperienceDetail(it)"
              @keydown.space.prevent="openExperienceDetail(it)"
            >
              <div class="intern-head">
                <div>
                  <p class="intern-place">{{ it.organization || it.place }}</p>
                  <p class="intern-role">{{ it.role }}</p>
                </div>
                <span class="intern-period">{{ it.period }}</span>
              </div>
              <p class="intern-desc">{{ it.description || it.summary }}</p>
              <span class="detail-cta">Lihat Detail →</span>
            </article>
          </div>
        </div>

        <!-- Proyek -->
        <div class="block">
          <div class="block-head">
            <h3 class="block-title">Project</h3>
          </div>
          <EmptyState
            v-if="!projects.length"
            title="Belum ada proyek"
            description="Belum ada proyek untuk Alif di database. Jalankan seed atau tambah lewat admin."
            :show-action="false"
          />
          <div v-else class="project-grid">
            <article v-for="p in projects" :key="p.id || p.slug || p.title" class="project-card">
              <div class="card-top">
                <span class="cat-badge">{{ p.category }}</span>
                <span v-if="p.period" class="period">{{ p.period }}</span>
              </div>
              <h4 class="project-title">{{ p.title }}</h4>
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
              <p class="summary">{{ p.summary }}</p>
              <div v-if="p.tech_stack?.length || p.techStack?.length" class="tech-list">
                <span v-for="t in (p.tech_stack || p.techStack || [])" :key="t" class="tech-chip">{{ t }}</span>
              </div>
              <a v-if="p.repo_url || p.repoUrl" :href="p.repo_url || p.repoUrl" target="_blank" rel="noreferrer" class="detail-cta">Lihat Repository →</a>
            </article>
          </div>
        </div>
      </section>
      </div>

      <ExperienceDetailModal
        :open="Boolean(selectedExperience)"
        :experience="selectedExperience"
        theme="alif"
        @close="closeExperienceDetail"
      />
    </main>
  </div>
</template>

<style scoped>
.alif-page {
  min-height: 100vh;
  background: #050816;
  color: #e6eaf2;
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
.brand .blue {
  color: #3b82f6;
}
.topbar-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.container {
  max-width: 1120px;
  margin: 0 auto;
  padding: 36px 24px 48px;
}
.layout {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 32px;
  align-items: start;
  margin-top: 56px;
}

/* Hero */
.hero {
  padding: 0;
}
.hero-inner {
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 32px;
  align-items: start;
}
.hero-avatar {
  width: 100%;
  height: 260px;
  border-radius: 18px;
  overflow: hidden;
  position: relative;
  background: linear-gradient(160deg, #0d1430, #050816);
  border: 1px solid rgba(59, 130, 246, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
}
.hero-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.hero-initials {
  font-size: 3rem;
  font-weight: 800;
  color: #22d3ee;
}
.hero-eyebrow {
  margin: 0 0 8px;
  font-size: 0.75rem;
  letter-spacing: 0.2em;
  color: #22d3ee;
  text-transform: uppercase;
  font-weight: 700;
}
.hero-name {
  margin: 0 0 8px;
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.hero-role {
  margin: 0 0 10px;
  font-size: 1rem;
  color: #3b82f6;
  font-weight: 600;
}
.hero-nim {
  margin: 0 0 10px;
  font-size: 0.85rem;
  color: #8b5cf6;
  font-family: monospace;
}
.hero-bio {
  margin: 0 0 18px;
  font-size: 0.92rem;
  line-height: 1.6;
  color: #cbd5e1;
}
.hero-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 18px;
  border-radius: 10px;
  font-size: 0.88rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  border: none;
  transition: transform 0.15s ease, opacity 0.15s ease;
}
.btn:active {
  transform: scale(0.97);
}
.btn-primary {
  background: #3b82f6;
  color: #fff;
}
.btn-primary:hover {
  background: #2563eb;
  opacity: 0.95;
}
.hero-contacts {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.contact-chip {
  font-size: 0.8rem;
  padding: 6px 12px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 8px;
  text-decoration: none;
  color: #9aa3b2;
  transition: all 0.2s ease;
}
.contact-chip:hover {
  border-color: rgba(59, 130, 246, 0.6);
  color: #e6eaf2;
}

/* Profile card (sidebar) */
.profile-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(59, 130, 246, 0.25);
  border-radius: 16px;
  padding: 24px;
  height: fit-content;
  position: sticky;
  top: 24px;
}
.card-title {
  margin: 0 0 12px;
  font-size: 1.05rem;
  color: #e6eaf2;
  display: flex;
  align-items: center;
  gap: 8px;
}
.card-bio {
  margin: 0 0 20px;
  font-size: 0.88rem;
  line-height: 1.6;
  color: #9aa3b2;
}
.skill-title {
  margin-top: 4px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.skill-groups {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}
.skill-group-title {
  margin: 0 0 8px;
  font-size: 0.82rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: #3b82f6;
  font-weight: 700;
}
.skill-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.skill-chip {
  font-size: 0.75rem;
  padding: 4px 10px;
  border-radius: 6px;
  background: rgba(59, 130, 246, 0.14);
  border: 1px solid rgba(59, 130, 246, 0.3);
  color: #c4b5fd;
}
.skill-level {
  margin-left: 6px;
  font-size: 0.68rem;
  opacity: 0.8;
}
.skill-empty {
  margin: 0;
  font-size: 0.8rem;
  color: #9aa3b2;
  font-style: italic;
}
.card-contacts {
  margin-top: 8px;
}
.contact-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.detail-list {
  margin: 0 0 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.detail-item {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.82rem;
}
.detail-item dt {
  color: #9aa3b2;
  font-weight: 600;
}
.detail-item dd {
  margin: 0;
  color: #cbd5e1;
  text-align: right;
}
.contact-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 0.82rem;
  color: #cbd5e1;
  text-decoration: none;
  padding: 8px 0;
  border-bottom: 1px dashed rgba(255, 255, 255, 0.08);
  transition: color 0.2s ease;
  min-width: 0;
}
.contact-item:hover {
  color: #e6eaf2;
}
.contact-label {
  font-weight: 600;
  color: #9aa3b2;
  font-size: 0.75rem;
}
.contact-value {
  color: #c4b5fd;
  word-break: break-all;
}

/* Content section */
.content-section {
  min-width: 0;
}
.block + .block {
  margin-top: 48px;
  padding-top: 32px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.block-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}
.block-head .block-title {
  margin: 0;
  font-size: 1.05rem;
  color: #e6eaf2;
}
.block-note {
  margin: 0 0 16px;
  font-size: 0.88rem;
  color: #9aa3b2;
  line-height: 1.5;
}
.intern-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.intern-card {
  padding: 16px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.03);
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
}
.intern-card:hover,
.intern-card:focus-visible {
  border-color: rgba(96, 165, 250, 0.55);
  transform: translateY(-2px);
  box-shadow: 0 12px 26px rgba(2, 6, 23, 0.35);
  outline: none;
}
.intern-card:focus-visible {
  box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.55), 0 12px 26px rgba(2, 6, 23, 0.35);
}
.intern-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  align-items: flex-start;
}
.intern-place {
  margin: 0;
  font-weight: 600;
  color: #e6eaf2;
}
.intern-role {
  margin: 4px 0 0;
  font-size: 0.9rem;
  color: #22d3ee;
}
.intern-period {
  font-size: 0.8rem;
  color: #9aa3b2;
  white-space: nowrap;
}
.intern-desc {
  margin: 12px 0 0;
  font-size: 0.88rem;
  line-height: 1.55;
  color: #cbd5e1;
}
.detail-cta {
  display: inline-block;
  margin-top: 10px;
  font-size: 0.82rem;
  color: #3b82f6;
  font-weight: 600;
  text-decoration: none;
}
.detail-cta:hover {
  text-decoration: underline;
}

/* Projects */
.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(270px, 100%), 1fr));
  gap: 16px;
}
.project-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 14px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.cat-badge {
  font-size: 0.72rem;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(34, 211, 238, 0.14);
  color: #22d3ee;
  width: fit-content;
}
.period {
  font-size: 0.75rem;
  color: #9aa3b2;
}
.project-title {
  margin: 0;
  font-size: 1.05rem;
}
.summary {
  margin: 0;
  font-size: 0.86rem;
  color: #9aa3b2;
  line-height: 1.5;
  flex: 1;
}
.tech-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.tech-chip {
  font-size: 0.72rem;
  padding: 3px 8px;
  border-radius: 6px;
  background: rgba(139, 92, 246, 0.16);
  color: #c4b5fd;
}
.owner-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.owner-badge {
  font-size: 0.66rem;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(59, 130, 246, 0.16);
  color: #93c5fd;
}
.project-photos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(78px, 1fr));
  gap: 6px;
  margin-top: 8px;
}
.project-photo {
  width: 100%;
  height: 64px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.12);
}

@media (max-width: 820px) {
  .layout {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  .hero-inner {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  .hero-avatar {
    height: 200px;
  }
  .profile-card {
    position: static;
    top: auto;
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
  .hero-name {
    font-size: 1.6rem;
  }
  .project-grid {
    grid-template-columns: 1fr;
  }
}
</style>
