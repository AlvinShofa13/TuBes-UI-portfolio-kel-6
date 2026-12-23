<script setup>
import { computed, ref } from 'vue';
import { useMember } from '@/composables/useMember';
import { resolveAssetUrl } from '@/api/client';
import ExperienceDetailModal from '@/components/ExperienceDetailModal.vue';
import { buildMemberContactLinks } from '@/utils/memberContacts';

const { member, loading, error, reload } = useMember('alif');

const profile = computed(() => member.value || null);
const contactLinks = computed(() => buildMemberContactLinks(profile.value));
const skills = computed(() => member.value?.skills || []);
const internships = computed(() => member.value?.experiences || []);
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
      <aside class="profile-card">
        <div class="avatar-box">
          <span class="initials">{{ profile.initials }}</span>
          <img
            v-if="profile.photo"
            :src="resolveAssetUrl(profile.photo)"
            :alt="profile.name"
            class="avatar-img"
            @error="(e) => (e.target.style.display = 'none')"
          />
        </div>
        <h1>{{ profile.name }}</h1>
        <p class="nim">NIM {{ profile.nim }}</p>
        <p class="role">{{ profile.headline || 'Fokus Pengembangan AI' }}</p>
        <p class="bio">{{ profile.description }}</p>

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

      <section class="content-section">
        <div class="section-head">
          <div>
            <p class="eyebrow">PORTFOLIO</p>
            <h2>Profil & Pengalaman</h2>
          </div>
        </div>

        <div class="block">
          <h3 class="block-title">Pengalaman Magang</h3>
          <EmptyState
            v-if="!internships.length"
            title="Belum ada pengalaman magang"
            description="Data pengalaman Alif belum ditambahkan. Silakan tambahkan melalui halaman Admin."
            :show-action="false"
          />
          <div
            v-for="(it, idx) in internships"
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
          </div>
        </div>

        <div class="block">
          <h3 class="block-title">Proyek</h3>
          <p class="block-note">
            Catatan: pada proyek di bawah, kontribusi saya berfokus pada bagian <strong>AI</strong>; pengembangan web dikerjakan oleh teman satu tim (kecuali disebut lain).
          </p>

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
    </main>

    <ExperienceDetailModal
      :open="Boolean(selectedExperience)"
      :experience="selectedExperience"
      theme="alif"
      @close="closeExperienceDetail"
    />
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
.skills-empty {
  margin: 0;
  font-size: 0.8rem;
  color: #9aa3b2;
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
.btn-outline {
  padding: 8px 14px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 8px;
  color: #cbd5e1;
  text-decoration: none;
  font-size: 0.85rem;
}
.btn-primary {
  padding: 8px 16px;
  background: #3b82f6;
  color: #fff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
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
  border: 1px solid rgba(59, 130, 246, 0.25);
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
  background: linear-gradient(160deg, #0d1430, #050816);
  border: 1px solid rgba(59, 130, 246, 0.5);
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
  color: #8b5cf6;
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
.skills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 14px;
}
.skill-chip {
  font-size: 0.75rem;
  padding: 4px 10px;
  border-radius: 6px;
  background: rgba(59, 130, 246, 0.14);
  border: 1px solid rgba(59, 130, 246, 0.3);
}
.socials {
  display: flex;
  gap: 8px;
  margin-top: 16px;
  flex-wrap: wrap;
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
.content-section {
  min-width: 0;
}
.section-head {
  margin-bottom: 20px;
}
.eyebrow {
  margin: 0;
  font-size: 0.72rem;
  letter-spacing: 0.25em;
  color: #22d3ee;
}
.section-head h2 {
  margin: 4px 0 0;
  font-size: 1.6rem;
}
.block {
  margin-bottom: 28px;
}
.block-title {
  margin: 0 0 12px;
  font-size: 1.1rem;
  color: #e6eaf2;
}
.block-note {
  margin: 0 0 14px;
  font-size: 0.88rem;
  color: #9aa3b2;
  line-height: 1.5;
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
.intern-desc + .detail-cta {
  display: inline-block;
  margin-top: 10px;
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
.hint {
  margin: 10px 0 0;
  font-size: 0.78rem;
  color: #64748b;
}
.hint code {
  color: #94a3b8;
}
.state-box {
  padding: 24px;
  text-align: center;
  border-radius: 12px;
  border: 1px dashed rgba(255, 255, 255, 0.15);
  color: #9aa3b2;
}
.state-box.error {
  border-color: #ef4444;
  color: #fca5a5;
}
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
}
.project-photo {
  width: 100%;
  height: 64px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.12);
}
.detail-cta {
  font-size: 0.82rem;
  color: #3b82f6;
  font-weight: 600;
  text-decoration: none;
}
.detail-cta:hover {
  text-decoration: underline;
}
@media (max-width: 820px) {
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
  .section-head h2 {
    font-size: 1.35rem;
  }
  .project-grid {
    grid-template-columns: 1fr;
  }
}
</style>
