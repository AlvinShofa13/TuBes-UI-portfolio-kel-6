<script setup>
import { ref, computed, onMounted } from 'vue';
import { members } from '@/data/members';
import { request } from '@/api/client';

const profile = computed(() => members.find((m) => m.slug === 'alif') || {
  name: 'Alif Mursalim',
  nim: '102042300057',
  initials: 'AM',
  photo: '/assets/members/alif.jpg',
  skills: ['AI/ML', 'Python', 'TypeScript', 'Vue.js', 'Git'],
  socialLinks: [{ label: 'GitHub', url: 'https://github.com/Lipp12' }],
  description: 'Fokus pada pengembangan bagian AI dalam proyek tim; pengembangan web umumnya dikerjakan oleh rekan satu tim.',
});

const projects = ref([]);
const loading = ref(true);
const errorMsg = ref('');

const internships = [
  {
    place: 'Isi nama perusahaan/instansi magang',
    role: 'Posisi / Peran (contoh: AI Engineer Intern / AI Developer Intern)',
    period: 'Isi periode (contoh: Jul 2025 - Sep 2025)',
    description:
      'Fokus pada pengembangan/eksperimen bagian AI (jelaskan singkat: apa yang dibangun, tools/model yang dipakai, hasil/impact singkat). Bagian web/non-AI bila ada dapat dikoordinasikan dengan tim.',
  },
];

async function loadProjects() {
  loading.value = true;
  errorMsg.value = '';
  try {
    projects.value = await request('/alif/project');
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat project dari server.';
  } finally {
    loading.value = false;
  }
}

onMounted(loadProjects);
</script>

<template>
  <div class="alif-page">
    <header class="topbar">
      <RouterLink to="/" class="brand">
        <span class="blue">KELOMPOK</span> <span>6</span>
      </RouterLink>
      <div class="topbar-actions">
        <RouterLink to="/" class="btn-outline">← Kembali ke Tim</RouterLink>
      </div>
    </header>

    <main class="container">
      <aside class="profile-card">
        <div class="avatar-box">
          <span class="initials">{{ profile.initials }}</span>
          <img
            :src="profile.photo"
            :alt="profile.name"
            class="avatar-img"
            @error="(e) => (e.target.style.display = 'none')"
          />
        </div>
        <h1>{{ profile.name }}</h1>
        <p class="nim">NIM {{ profile.nim }}</p>
        <p class="role">Fokus Pengembangan AI</p>
        <p class="bio">{{ profile.description }}</p>

        <div class="skills">
          <span v-for="s in profile.skills" :key="s" class="skill-chip">{{ s }}</span>
        </div>

        <div class="socials">
          <a
            v-for="s in profile.socialLinks"
            :key="s.label"
            :href="s.url"
            target="_blank"
            rel="noreferrer"
            class="social-link"
          >
            {{ s.label }}
          </a>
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
          <div v-for="(it, idx) in internships" :key="idx" class="intern-card">
            <div class="intern-head">
              <div>
                <p class="intern-place">{{ it.place }}</p>
                <p class="intern-role">{{ it.role }}</p>
              </div>
              <span class="intern-period">{{ it.period }}</span>
            </div>
            <p class="intern-desc">{{ it.description }}</p>
          </div>
          <p class="hint">Tip: edit teks magang langsung di <code>AlifPageView.vue</code> (bagian <code>internships</code>).</p>
        </div>

        <div class="block">
          <h3 class="block-title">Proyek</h3>
          <p class="block-note">
            Catatan: pada proyek di bawah, kontribusi saya berfokus pada bagian <strong>AI</strong>; pengembangan web dikerjakan oleh teman satu tim (kecuali disebut lain).
          </p>

          <div v-if="loading" class="state-box">Memuat proyek dari server...</div>
          <div v-else-if="errorMsg" class="state-box error">
            <p>{{ errorMsg }}</p>
            <button type="button" class="btn-primary" @click="loadProjects">Coba Lagi</button>
          </div>
          <div v-else-if="!projects.length" class="state-box">
            <p>Belum ada proyek untuk Alif di database. Jalankan seed atau tambah lewat admin.</p>
          </div>
          <div v-else class="project-grid">
            <article v-for="p in projects" :key="p.id || p.slug || p.title" class="project-card">
              <div class="card-top">
                <span class="cat-badge">{{ p.category }}</span>
                <span v-if="p.period" class="period">{{ p.period }}</span>
              </div>
              <h4 class="project-title">{{ p.title }}</h4>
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
  </div>
</template>

<style scoped>
.alif-page {
  min-height: 100vh;
  background: #050816;
  color: #e6eaf2;
}
.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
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
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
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
  }
}
</style>
