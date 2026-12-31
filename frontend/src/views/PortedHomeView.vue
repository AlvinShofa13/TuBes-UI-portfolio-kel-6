<template>
  <div class="min-h-screen relative overflow-hidden">
    <div class="absolute inset-0 grid-bg opacity-60" />
    <div class="absolute -top-40 -left-40 w-96 h-96 rounded-full blur-3xl opacity-30" :style="{ background: 'radial-gradient(circle, #3b82f6, transparent)' }" />
    <div class="absolute top-20 right-0 w-96 h-96 rounded-full blur-3xl opacity-20" :style="{ background: 'radial-gradient(circle, #8b5cf6, transparent)' }" />

    <header class="relative z-10 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 backdrop-blur-sm">
      <div class="font-display text-lg font-semibold tracking-wide">
        <span :style="{ color: '#3b82f6' }">KELOMPOK</span> <span :style="{ color: '#fff' }">6</span>
      </div>
      <nav class="flex flex-wrap items-center gap-4 sm:gap-8 text-sm" :style="{ color: '#9aa3b2' }">
        <a href="/" class="hover:text-white transition-colors">Beranda</a>
        <a href="/#anggota" class="hover:text-white transition-colors">Anggota</a>
        <a href="/#kolaborasi" class="hover:text-white transition-colors">Project Kolaborasi</a>
        <router-link to="/admin/login" class="hover:text-white transition-colors">Admin</router-link>
      </nav>
    </header>

    <main class="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-24 sm:pb-32">
      <div class="text-center mb-10 sm:mb-16">
        <p class="text-xs tracking-[0.4em] mb-3" :style="{ color: '#22d3ee' }">TEAM PORTFOLIO</p>
        <h1 class="font-display text-4xl md:text-6xl font-bold mb-3" :style="{ color: '#fff' }">KELOMPOK 6</h1>
        <p class="text-sm sm:text-base" :style="{ color: '#9aa3b2' }">Meet Our Team — Five Minds, One Vision</p>
      </div>

      <div
        id="anggota"
        class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8 md:gap-10 justify-items-center items-end max-w-6xl mx-auto"
        :style="{ paddingBottom: '84px' }"
        @mouseleave="activeId = null"
      >
        <div v-if="loading" class="col-span-full w-full">
          <LoadingSkeleton variant="cards" :count="5" label="Memuat daftar anggota..." />
        </div>

        <div v-else-if="error" class="col-span-full w-full">
          <ErrorState
            title="Gagal memuat daftar anggota"
            :message="error"
            :retrying="loading"
            @retry="loadMembers"
          />
        </div>

        <div v-else-if="!members.length" class="col-span-full w-full">
          <EmptyState
            title="Belum ada anggota"
            description="Data anggota belum tersedia di server."
            :show-action="false"
          />
        </div>

        <template v-else>
          <div
            v-for="(m, i) in members"
            :key="m.id || m.slug"
            class="w-full flex justify-center"
            :style="{ opacity: 1, transform: 'translateY(0)', transition: 'all 0.5s', transitionDelay: (0.1 + i * 0.08) + 's' }"
          >
            <MemberCardPorted
              :member="m"
              :active="activeId === m.id"
              :dimmed="activeId !== null && activeId !== m.id"
              :on-hover="() => activeId = m.id"
              :on-leave="() => {}"
              :on-click="() => navigate(`/anggota/${m.slug}`)"
            />
          </div>
        </template>
      </div>

      <section id="kolaborasi" class="collab-section" aria-labelledby="kolaborasi-heading">
        <div class="collab-head">
          <div>
            <p class="collab-eyebrow">COLLABORATIVE PROJECTS</p>
            <h2 id="kolaborasi-heading" class="collab-title">Project Kolaborasi</h2>
            <p class="collab-subtitle">
              Project yang dikerjakan bersama oleh lebih dari satu anggota tim.
            </p>
          </div>
          <span v-if="!projectsLoading && !projectsError" class="collab-count">
            {{ collaborativeProjects.length }} project
          </span>
        </div>

        <LoadingSkeleton
          v-if="projectsLoading"
          variant="cards"
          :count="3"
          label="Memuat project kolaborasi..."
        />

        <ErrorState
          v-else-if="projectsError"
          title="Gagal memuat project kolaborasi"
          :message="projectsError"
          :retrying="projectsLoading"
          @retry="loadProjects"
        />

        <EmptyState
          v-else-if="!collaborativeProjects.length"
          title="Belum ada project kolaborasi"
          description="Project yang dikerjakan lebih dari satu anggota akan tampil di sini."
          :show-action="false"
        />

        <div v-else class="collab-grid">
          <article
            v-for="project in collaborativeProjects"
            :key="project.id || project.slug || project.title"
            class="collab-card"
          >
            <div class="collab-cover">
              <img
                v-if="projectCover(project)"
                :src="projectCover(project)"
                :alt="project.title"
                class="collab-cover-img"
                @error="(e) => (e.target.style.display = 'none')"
              />
              <span class="collab-category">{{ project.category }}</span>
              <span v-if="projectImages(project).length > 1" class="collab-photo-count">
                {{ projectImages(project).length }} foto
              </span>
            </div>

            <div class="collab-body">
              <p v-if="project.period" class="collab-period">{{ project.period }}</p>
              <h3 class="collab-card-title">{{ project.title }}</h3>
              <p class="collab-summary">{{ project.summary || project.description }}</p>

              <div class="collab-card-footer">
                <div class="collab-owners">
                  <span class="collab-owners-label">Dikerjakan bersama:</span>
                  <div class="collab-owner-list">
                    <span
                      v-for="owner in project.owners"
                      :key="owner"
                      class="collab-owner-badge"
                    >
                      {{ owner.toUpperCase() }}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  class="collab-detail-btn"
                  :aria-label="`Lihat detail project ${project.title}`"
                  @click="openProjectDetail(project)"
                >
                  Lihat Detail →
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>
    </main>

    <ProjectDetailModal
      :open="Boolean(selectedProject)"
      :project="selectedProject"
      @close="closeProjectDetail"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { getMembers } from '@/api/members';
import { getProjects } from '@/api/projects';
import { resolveAssetUrl } from '@/api/client';
import MemberCardPorted from '@/components/MemberCardPorted.vue';
import ProjectDetailModal from '@/components/ProjectDetailModal.vue';

const activeId = ref(null);
const members = ref([]);
const loading = ref(true);
const error = ref('');
const router = useRouter();

const projects = ref([]);
const projectsLoading = ref(true);
const projectsError = ref('');
const selectedProject = ref(null);

function openProjectDetail(project) {
  selectedProject.value = project;
}

function closeProjectDetail() {
  selectedProject.value = null;
}

const collaborativeProjects = computed(() =>
  projects.value.filter((project) => Array.isArray(project.owners) && project.owners.length > 1)
);

function projectImages(project) {
  if (Array.isArray(project?.images) && project.images.length) return project.images;
  return project?.imageUrl ? [project.imageUrl] : [];
}

function projectCover(project) {
  return resolveAssetUrl(projectImages(project)[0] || '');
}

const navigate = (path) => router.push(path);

async function loadMembers() {
  loading.value = true;
  error.value = '';
  try {
    const data = await getMembers();
    members.value = Array.isArray(data) ? data : [];
  } catch (err) {
    error.value = err?.message || 'Gagal memuat daftar anggota dari server.';
  } finally {
    loading.value = false;
  }
}

async function loadProjects() {
  projectsLoading.value = true;
  projectsError.value = '';
  try {
    const data = await getProjects();
    projects.value = Array.isArray(data) ? data : [];
  } catch (err) {
    projectsError.value = err?.message || 'Gagal memuat daftar project dari server.';
  } finally {
    projectsLoading.value = false;
  }
}

onMounted(() => {
  loadMembers();
  loadProjects();
});
</script>

<style scoped>
.collab-section {
  margin-top: 1rem;
  scroll-margin-top: 1.5rem;
}
.collab-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}
.collab-eyebrow {
  margin: 0 0 6px;
  font-size: 0.72rem;
  letter-spacing: 0.3em;
  color: #22d3ee;
}
.collab-title {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 700;
  color: #fff;
}
.collab-subtitle {
  margin: 6px 0 0;
  font-size: 0.88rem;
  color: #9aa3b2;
}
.collab-count {
  font-size: 0.78rem;
  font-family: monospace;
  color: #bfdbfe;
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid rgba(59, 130, 246, 0.35);
  background: rgba(59, 130, 246, 0.12);
  white-space: nowrap;
}
.collab-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
  gap: 18px;
}
.collab-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: linear-gradient(160deg, rgba(13, 20, 48, 0.95), rgba(5, 8, 22, 0.95));
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
  transition: transform 0.25s, border-color 0.25s;
}
.collab-card:hover {
  transform: translateY(-3px);
  border-color: rgba(59, 130, 246, 0.55);
}
.collab-cover {
  position: relative;
  height: 150px;
  background: radial-gradient(circle at 30% 20%, rgba(59, 130, 246, 0.35), transparent 60%),
    linear-gradient(160deg, #0d1430, #050816);
  overflow: hidden;
}
.collab-cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.collab-category {
  position: absolute;
  left: 12px;
  bottom: 12px;
  font-size: 0.7rem;
  padding: 4px 9px;
  border-radius: 999px;
  color: #bae6fd;
  background: rgba(2, 6, 23, 0.8);
  border: 1px solid rgba(56, 189, 248, 0.35);
  backdrop-filter: blur(4px);
}
.collab-photo-count {
  position: absolute;
  right: 12px;
  top: 12px;
  font-size: 0.68rem;
  font-family: monospace;
  padding: 3px 8px;
  border-radius: 999px;
  color: #fff;
  background: rgba(2, 6, 23, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.15);
}
.collab-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 8px;
  padding: 16px;
}
.collab-period {
  margin: 0;
  font-size: 0.72rem;
  font-family: monospace;
  color: #38bdf8;
}
.collab-card-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 600;
  color: #fff;
  line-height: 1.35;
}
.collab-summary {
  margin: 0;
  flex: 1;
  font-size: 0.84rem;
  line-height: 1.55;
  color: #9aa3b2;
}
.collab-owners {
  min-width: 0;
}
.collab-card-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  margin-top: 6px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.collab-detail-btn {
  padding: 7px 12px;
  border-radius: 8px;
  border: 1px solid rgba(56, 189, 248, 0.4);
  background: rgba(59, 130, 246, 0.16);
  color: #bae6fd;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.2s, border-color 0.2s, color 0.2s;
}
.collab-detail-btn:hover,
.collab-detail-btn:focus-visible {
  background: rgba(59, 130, 246, 0.3);
  border-color: rgba(125, 211, 252, 0.8);
  color: #ffffff;
  outline: none;
}
.collab-owners-label {
  display: block;
  margin-bottom: 6px;
  font-size: 0.7rem;
  color: #94a3b8;
}
.collab-owner-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.collab-owner-badge {
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  padding: 3px 9px;
  border-radius: 999px;
  color: #ddd6fe;
  background: rgba(139, 92, 246, 0.18);
  border: 1px solid rgba(167, 139, 250, 0.35);
}
@media (max-width: 640px) {
  .collab-title {
    font-size: 1.3rem;
  }
  .collab-cover {
    height: 130px;
  }
}
</style>
