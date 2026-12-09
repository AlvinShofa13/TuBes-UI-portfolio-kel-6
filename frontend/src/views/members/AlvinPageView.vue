<script setup>
import { ref, computed, onMounted } from 'vue';
import { request } from '@/api/client';
import { members } from '@/data/members';

const profile = members.find((m) => m.slug === 'ahmad-alvin') || {
  name: 'Ahmad Alvin Shofa',
  nim: '102042330058',
  initials: 'AAS',
  photo: '/assets/members/ahmad-alvin.jpg',
  skills: ['Vue', 'Node.js', 'Express', 'MySQL'],
  socialLinks: [{ label: 'GitHub', url: '#' }],
};

const projects = ref([]);
const loading = ref(true);
const errorMsg = ref('');

const searchQuery = ref('');
const selectedCategory = ref('Semua');

const selectedProject = ref(null);
const detailLoading = ref(false);
const detailError = ref('');

const categories = computed(() => {
  const set = new Set(projects.value.map((p) => p.category).filter(Boolean));
  return ['Semua', ...set];
});

const filteredProjects = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return projects.value.filter((p) => {
    const matchCategory =
      selectedCategory.value === 'Semua' || p.category === selectedCategory.value;
    const matchSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      (p.summary || '').toLowerCase().includes(q) ||
      (p.techStack || []).some((t) => t.toLowerCase().includes(q));
    return matchCategory && matchSearch;
  });
});

async function loadProjects() {
  loading.value = true;
  errorMsg.value = '';
  try {
    projects.value = await request('/alvin/project');
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat daftar project dari server.';
  } finally {
    loading.value = false;
  }
}

async function openProjectDetail(project) {
  selectedProject.value = project;
  detailLoading.value = true;
  detailError.value = '';
  try {
    selectedProject.value = await request(`/alvin/project/${encodeURIComponent(project.slug)}`);
  } catch (err) {
    detailError.value = err.message || 'Gagal memuat detail project.';
  } finally {
    detailLoading.value = false;
  }
}

function closeDetail() {
  selectedProject.value = null;
  detailError.value = '';
}

onMounted(loadProjects);
</script>

<template>
  <div class="alvin-page">
    <header class="topbar">
      <RouterLink to="/" class="brand">
        <span class="blue">KELOMPOK</span> <span>6</span>
      </RouterLink>
      <div class="topbar-actions">
        <RouterLink to="/admin/projects" class="btn-outline">Kelola di Admin</RouterLink>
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
        <p class="role">Backend &amp; Fullstack Developer</p>
        <p class="bio">
          Mengembangkan REST API berbasis Node.js &amp; MySQL serta antarmuka Vue untuk manajemen data portofolio kelompok.
        </p>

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

      <section class="projects-section">
        <div class="section-head">
          <div>
            <p class="eyebrow">PORTFOLIO SHOWCASE</p>
            <h2>Daftar Project</h2>
          </div>
          <div class="filters">
            <input
              v-model="searchQuery"
              type="search"
              placeholder="Cari judul atau teknologi..."
              class="search-input"
            />
            <select v-model="selectedCategory" class="category-select">
              <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
          </div>
        </div>

        <div v-if="loading" class="state-box">Memuat project dari database...</div>

        <div v-else-if="errorMsg" class="state-box error">
          <p>{{ errorMsg }}</p>
          <button type="button" class="btn-primary" @click="loadProjects">Coba Lagi</button>
        </div>

        <div v-else-if="!filteredProjects.length" class="state-box">
          <p v-if="!projects.length">Belum ada project untuk Alvin di database. Tambahkan lewat halaman Admin.</p>
          <p v-else>Tidak ada project yang cocok dengan filter pencarian.</p>
        </div>

        <div v-else class="project-grid">
          <article
            v-for="p in filteredProjects"
            :key="p.id"
            class="project-card"
            @click="openProjectDetail(p)"
          >
            <div class="card-top">
              <span class="cat-badge">{{ p.category }}</span>
              <span v-if="p.period" class="period">{{ p.period }}</span>
            </div>
            <h3>{{ p.title }}</h3>
            <p class="summary">{{ p.summary }}</p>
            <div v-if="p.techStack?.length" class="tech-list">
              <span v-for="t in p.techStack" :key="t" class="tech-chip">{{ t }}</span>
            </div>
            <span class="detail-cta">Lihat Detail →</span>
          </article>
        </div>
      </section>
    </main>

    <div v-if="selectedProject" class="modal-backdrop" @click.self="closeDetail">
      <div class="modal-card">
        <button type="button" class="close-btn" @click="closeDetail">✕</button>

        <p v-if="detailLoading" class="muted">Memuat detail terbaru...</p>
        <p v-else-if="detailError" class="error-text">{{ detailError }}</p>

        <span class="cat-badge">{{ selectedProject.category }}</span>
        <h2>{{ selectedProject.title }}</h2>
        <p class="meta">
          <span v-if="selectedProject.role">{{ selectedProject.role }}</span>
          <span v-if="selectedProject.role && selectedProject.period"> • </span>
          <span v-if="selectedProject.period">{{ selectedProject.period }}</span>
        </p>

        <div class="detail-block">
          <h4>Ringkasan</h4>
          <p>{{ selectedProject.summary }}</p>
        </div>

        <div v-if="selectedProject.background" class="detail-block">
          <h4>Latar Belakang</h4>
          <p>{{ selectedProject.background }}</p>
        </div>

        <div v-if="selectedProject.objective" class="detail-block">
          <h4>Tujuan</h4>
          <p>{{ selectedProject.objective }}</p>
        </div>

        <div v-if="selectedProject.features?.length" class="detail-block">
          <h4>Fitur Utama</h4>
          <ul>
            <li v-for="f in selectedProject.features" :key="f">{{ f }}</li>
          </ul>
        </div>

        <div v-if="selectedProject.contribution" class="detail-block">
          <h4>Kontribusi</h4>
          <p>{{ selectedProject.contribution }}</p>
        </div>

        <div v-if="selectedProject.techStack?.length" class="detail-block">
          <h4>Teknologi</h4>
          <div class="tech-list">
            <span v-for="t in selectedProject.techStack" :key="t" class="tech-chip">{{ t }}</span>
          </div>
        </div>

        <div v-if="selectedProject.repoUrl || selectedProject.demoUrl" class="detail-links">
          <a v-if="selectedProject.repoUrl" :href="selectedProject.repoUrl" target="_blank" rel="noreferrer" class="btn-outline">Repository</a>
          <a v-if="selectedProject.demoUrl" :href="selectedProject.demoUrl" target="_blank" rel="noreferrer" class="btn-primary">Live Demo</a>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.alvin-page {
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
  text-decoration: none;
  font-size: 0.85rem;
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
}
.social-link {
  font-size: 0.8rem;
  color: #9aa3b2;
  padding: 5px 10px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 6px;
  text-decoration: none;
}
.section-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 14px;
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
.filters {
  display: flex;
  gap: 10px;
}
.search-input,
.category-select {
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.04);
  color: #fff;
}
.state-box {
  padding: 32px;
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
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: border-color 0.2s, transform 0.2s;
}
.project-card:hover {
  border-color: #3b82f6;
  transform: translateY(-2px);
}
.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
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
.project-card h3 {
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
}
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(2, 6, 23, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 50;
}
.modal-card {
  width: 100%;
  max-width: 640px;
  max-height: 88vh;
  overflow-y: auto;
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 16px;
  padding: 28px;
  position: relative;
}
.close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  background: transparent;
  border: none;
  color: #94a3b8;
  font-size: 1.2rem;
  cursor: pointer;
}
.modal-card h2 {
  margin: 10px 0 4px;
}
.meta {
  margin: 0 0 16px;
  font-size: 0.85rem;
  color: #94a3b8;
}
.detail-block {
  margin-top: 14px;
}
.detail-block h4 {
  margin: 0 0 4px;
  color: #22d3ee;
  font-size: 0.9rem;
}
.detail-block p,
.detail-block li {
  margin: 0;
  color: #cbd5e1;
  font-size: 0.9rem;
  line-height: 1.55;
}
.detail-block ul {
  margin: 4px 0 0;
  padding-left: 18px;
}
.detail-links {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}
.muted {
  color: #94a3b8;
  font-size: 0.85rem;
}
.error-text {
  color: #fca5a5;
  font-size: 0.85rem;
}
@media (max-width: 820px) {
  .container {
    grid-template-columns: 1fr;
  }
}
</style>
