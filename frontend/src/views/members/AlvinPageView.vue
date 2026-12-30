<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { request, resolveAssetUrl } from '@/api/client';
import { useMember } from '@/composables/useMember';
import ExperienceDetailModal from '@/components/ExperienceDetailModal.vue';
import { buildMemberContactLinks } from '@/utils/memberContacts';

const {
  member,
  loading: profileLoading,
  error: profileError,
  reload: reloadProfile,
} = useMember('ahmad-alvin');

const profile = computed(() => member.value || null);
const contactLinks = computed(() => buildMemberContactLinks(profile.value));
const skills = computed(() => member.value?.skills || []);
const experiences = computed(() => member.value?.experiences || []);

const skillGroups = computed(() => {
  const groups = [];
  const byCategory = new Map();
  for (const skill of skills.value) {
    const category = skill.category || 'Technical';
    if (!byCategory.has(category)) {
      const group = { category, items: [] };
      byCategory.set(category, group);
      groups.push(group);
    }
    byCategory.get(category).items.push(skill);
  }
  return groups;
});

function isSoftCategory(category) {
  return /soft/i.test(category || '');
}

const holoStage = ref(null);
const contentEl = ref(null);
const projectorAnchor = ref(null);
const projectorDevice = ref(null);
const holoCollapsed = ref(false);
const holoWide = ref(false);
const holoWideBusy = ref(false);
const holoArming = ref(false);
const holoRetracting = ref(false);
const holoSettling = ref(false);
const holoTilt = ref({ rx: 0, ry: 0, glareX: 50, glareY: 50, active: false });

const MOBILE_WIDE_QUERY = '(max-width: 640px)';

function detectMobileViewport() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia(MOBILE_WIDE_QUERY).matches
  );
}

const isMobileViewport = ref(detectMobileViewport());
let mobileWideQuery = null;
let holoWideToken = 0;
let holoTimers = [];
let contentSlideAnim = null;
let deviceSlideAnim = null;

const holoStyle = computed(() => ({
  '--holo-rx': `${holoTilt.value.rx}deg`,
  '--holo-ry': `${holoTilt.value.ry}deg`,
  '--holo-glare-x': `${holoTilt.value.glareX}%`,
  '--holo-glare-y': `${holoTilt.value.glareY}%`,
}));

function isHoloTransitioning() {
  return holoWideBusy.value || holoArming.value || holoRetracting.value || holoSettling.value;
}

function canTiltHologram(event) {
  if (holoCollapsed.value || holoWide.value || isHoloTransitioning()) return false;
  if (event.pointerType === 'touch') return false;
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function handleHoloMove(event) {
  if (!canTiltHologram(event) || !holoStage.value) return;
  const rect = holoStage.value.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
  const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
  holoTilt.value = {
    rx: (0.5 - py) * 10,
    ry: (px - 0.5) * 12,
    glareX: px * 100,
    glareY: py * 100,
    active: true,
  };
}

function resetHoloTilt() {
  holoTilt.value = { rx: 0, ry: 0, glareX: 50, glareY: 50, active: false };
}

function toggleHoloCard() {
  if (holoWide.value || isHoloTransitioning()) return;
  if (!holoCollapsed.value) resetHoloTilt();
  holoCollapsed.value = !holoCollapsed.value;
}

function handleHoloStageClick(event) {
  if (holoWide.value || isHoloTransitioning()) return;
  if (event.target?.closest?.('a, button')) return;
  toggleHoloCard();
}

function clearHoloTimers() {
  holoTimers.forEach((timer) => window.clearTimeout(timer));
  holoTimers = [];
}

function cancelContentSlide() {
  if (!contentSlideAnim) return;
  try {
    contentSlideAnim.cancel();
  } catch {
    // Animasi mungkin sudah selesai.
  }
  contentSlideAnim = null;
}

function cancelDeviceSlide() {
  if (!deviceSlideAnim) return;
  try {
    deviceSlideAnim.cancel();
  } catch {
    // Animasi mungkin sudah selesai.
  }
  deviceSlideAnim = null;
}

function resetHoloWideForMobile() {
  if (
    !holoWide.value &&
    !holoWideBusy.value &&
    !holoArming.value &&
    !holoRetracting.value &&
    !holoSettling.value
  ) {
    return;
  }
  holoWideToken += 1;
  clearHoloTimers();
  cancelContentSlide();
  cancelDeviceSlide();
  holoWide.value = false;
  holoWideBusy.value = false;
  holoArming.value = false;
  holoRetracting.value = false;
  holoSettling.value = false;
  resetHoloTilt();
  if (projectorAnchor.value) projectorAnchor.value.style.transformOrigin = '';
}

function handleMobileViewportChange(event) {
  isMobileViewport.value = Boolean(event?.matches);
  if (isMobileViewport.value) resetHoloWideForMobile();
}

function waitHolo(ms) {
  return new Promise((resolve) => {
    const id = window.setTimeout(() => {
      holoTimers = holoTimers.filter((timer) => timer !== id);
      resolve();
    }, ms);
    holoTimers.push(id);
  });
}

function supportsHoloWideMotion(el) {
  if (typeof window === 'undefined' || !el || typeof el.animate !== 'function') return false;
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return false;
  }
  return true;
}

async function slideContentFrom(firstRect, token) {
  await nextTick();
  if (token !== holoWideToken) return;
  const el = contentEl.value;
  if (!el) return;
  const last = el.getBoundingClientRect();
  cancelContentSlide();
  const dx = firstRect.left - last.left;
  const dy = firstRect.top - last.top;
  const dw = firstRect.width - last.width;
  if (!dx && !dy && !dw) return;

  contentSlideAnim = el.animate(
    [
      {
        transform: `translate(${dx}px, ${dy}px)`,
        width: `${firstRect.width}px`,
        opacity: 0.72,
      },
      { transform: 'translate(0, 0)', width: `${last.width}px`, opacity: 1 },
    ],
    { duration: 640, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
  );
  try {
    await contentSlideAnim.finished;
  } catch {
    // Animasi dibatalkan saat unmount atau toggle baru.
  }
  if (token === holoWideToken) contentSlideAnim = null;
}

async function slideDeviceFrom(firstRect, token, duration = 760) {
  await nextTick();
  if (token !== holoWideToken || !firstRect) return;
  const device = projectorDevice.value;
  const anchor = projectorAnchor.value;
  if (!device || !anchor || typeof anchor.animate !== 'function') return;

  const anchorRect = anchor.getBoundingClientRect();
  const lastRect = device.getBoundingClientRect();
  if (!lastRect.width || !lastRect.height) return;

  const firstCx = firstRect.left + firstRect.width / 2;
  const firstCy = firstRect.top + firstRect.height / 2;
  const lastCx = lastRect.left + lastRect.width / 2;
  const lastCy = lastRect.top + lastRect.height / 2;
  const dx = firstCx - lastCx;
  const dy = firstCy - lastCy;
  const sx = firstRect.width / lastRect.width;
  const sy = firstRect.height / lastRect.height;
  if (
    Math.abs(dx) < 0.5 &&
    Math.abs(dy) < 0.5 &&
    Math.abs(sx - 1) < 0.01 &&
    Math.abs(sy - 1) < 0.01
  ) {
    return;
  }

  cancelDeviceSlide();
  anchor.style.transformOrigin = `${lastCx - anchorRect.left}px ${lastCy - anchorRect.top}px`;
  deviceSlideAnim = anchor.animate(
    [
      { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
      { transform: 'translate(0, 0) scale(1, 1)' },
    ],
    { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
  );
  try {
    await deviceSlideAnim.finished;
  } catch {
    // Animasi dibatalkan saat unmount atau toggle baru.
  }
  if (token === holoWideToken) {
    deviceSlideAnim = null;
    anchor.style.transformOrigin = '';
  }
}

async function enterHoloWide() {
  const token = ++holoWideToken;
  resetHoloTilt();
  const firstRect = contentEl.value.getBoundingClientRect();
  const firstDeviceRect = projectorDevice.value?.getBoundingClientRect() || null;
  holoWideBusy.value = true;
  holoArming.value = true;
  await waitHolo(380);
  if (token !== holoWideToken) return;
  holoArming.value = false;
  holoWide.value = true;
  await Promise.all([
    slideContentFrom(firstRect, token),
    slideDeviceFrom(firstDeviceRect, token, 760),
  ]);
  if (token !== holoWideToken) return;
  holoWideBusy.value = false;
}

async function exitHoloWide() {
  const token = ++holoWideToken;
  resetHoloTilt();
  const firstRect = contentEl.value.getBoundingClientRect();
  holoWideBusy.value = true;
  holoRetracting.value = true;
  await waitHolo(280);
  if (token !== holoWideToken) return;
  const firstDeviceRect = projectorDevice.value?.getBoundingClientRect() || null;
  holoRetracting.value = false;
  holoWide.value = false;
  holoSettling.value = true;
  const contentSlide = slideContentFrom(firstRect, token);
  const deviceSlide = slideDeviceFrom(firstDeviceRect, token, 720);
  await waitHolo(900);
  await Promise.all([contentSlide, deviceSlide]);
  if (token !== holoWideToken) return;
  holoSettling.value = false;
  holoWideBusy.value = false;
}

function toggleHoloWide() {
  if (isMobileViewport.value || holoCollapsed.value || holoWideBusy.value) return;
  resetHoloTilt();
  if (!supportsHoloWideMotion(contentEl.value)) {
    holoWide.value = !holoWide.value;
    return;
  }
  if (holoWide.value) exitHoloWide();
  else enterHoloWide();
}

function handleDeviceClick() {
  if (!holoWide.value || holoWideBusy.value) return;
  resetHoloTilt();
  if (!supportsHoloWideMotion(contentEl.value)) {
    holoWide.value = false;
    return;
  }
  exitHoloWide();
}

onMounted(() => {
  loadProjects();
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
  mobileWideQuery = window.matchMedia(MOBILE_WIDE_QUERY);
  isMobileViewport.value = mobileWideQuery.matches;
  if (isMobileViewport.value) resetHoloWideForMobile();
  if (typeof mobileWideQuery.addEventListener === 'function') {
    mobileWideQuery.addEventListener('change', handleMobileViewportChange);
  } else if (typeof mobileWideQuery.addListener === 'function') {
    mobileWideQuery.addListener(handleMobileViewportChange);
  }
});

onBeforeUnmount(() => {
  holoWideToken += 1;
  clearHoloTimers();
  cancelContentSlide();
  cancelDeviceSlide();
  if (mobileWideQuery) {
    if (typeof mobileWideQuery.removeEventListener === 'function') {
      mobileWideQuery.removeEventListener('change', handleMobileViewportChange);
    } else if (typeof mobileWideQuery.removeListener === 'function') {
      mobileWideQuery.removeListener(handleMobileViewportChange);
    }
  }
  mobileWideQuery = null;
  if (projectorAnchor.value) projectorAnchor.value.style.transformOrigin = '';
});

const projects = ref([]);
const loading = ref(true);
const errorMsg = ref('');

const searchQuery = ref('');
const selectedCategory = ref('Semua');

const selectedProject = ref(null);
const detailLoading = ref(false);
const detailError = ref('');

const selectedExperience = ref(null);

function openExperienceDetail(exp) {
  selectedExperience.value = exp;
}

function closeExperienceDetail() {
  selectedExperience.value = null;
}

const categories = computed(() => {
  const set = new Set(projects.value.map((p) => p.category).filter(Boolean));
  return ['Semua', ...set];
});

function searchableText(project) {
  return [
    project.title,
    project.category,
    project.role,
    project.summary,
    project.background,
    project.objective,
    project.contribution,
    ...(project.techStack || []),
    ...(project.features || []),
  ]
    .filter(Boolean)
    .map((value) => String(value).toLowerCase());
}

const filteredProjects = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return projects.value.filter((project) => {
    const matchCategory =
      selectedCategory.value === 'Semua' || project.category === selectedCategory.value;
    if (!matchCategory) return false;
    if (!q) return true;
    return searchableText(project).some((text) => text.includes(q));
  });
});

function resetFilters() {
  searchQuery.value = '';
  selectedCategory.value = 'Semua';
}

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
</script>

<template>
  <div class="alvin-page" data-theme="alvin">
    <header class="topbar">
      <RouterLink to="/" class="brand">
        <span class="blue">KELOMPOK</span> <span>6</span>
      </RouterLink>
      <div class="topbar-actions">
        <BaseButton to="/admin/projects" variant="outline" size="sm">Kelola di Admin</BaseButton>
        <BaseButton to="/" variant="outline" size="sm">← Kembali ke Tim</BaseButton>
      </div>
    </header>

    <main v-if="profileLoading" class="state-page">
      <LoadingSkeleton variant="profile" label="Memuat profil Alvin..." />
    </main>

    <main v-else-if="profileError" class="state-page">
      <ErrorState
        title="Gagal memuat profil Alvin"
        :message="profileError.message || 'Gagal memuat data dari server.'"
        :retrying="profileLoading"
        @retry="reloadProfile"
      />
    </main>

    <main
      v-else-if="profile"
      class="container"
      :class="{ 'is-holo-wide': holoWide }"
    >
      <aside class="profile-card">
        <div
          ref="holoStage"
          class="holo-stage"
          :class="{
            'is-collapsed': holoCollapsed,
            'is-wide': holoWide,
            'is-arming-wide': holoArming,
            'is-retracting-wide': holoRetracting,
            'is-settling-wide': holoSettling,
          }"
          @pointermove="handleHoloMove"
          @pointerleave="resetHoloTilt"
          @click="handleHoloStageClick"
        >
          <div class="holo-beam" aria-hidden="true"></div>

          <div class="holo-card-slot" :class="{ 'is-collapsed': holoCollapsed }">
            <div class="holo-card-clip">
              <div
                class="holo-collapse"
                :class="{ 'is-collapsed': holoCollapsed || holoArming }"
              >
                <div class="holo-float">
                  <div class="holo-rise">
                    <div
                      class="holo-card"
                      :class="{ 'is-active': holoTilt.active }"
                      :style="holoStyle"
                    >
                      <span class="holo-corner holo-corner--tl" aria-hidden="true"></span>
                      <span class="holo-corner holo-corner--tr" aria-hidden="true"></span>
                      <span class="holo-corner holo-corner--bl" aria-hidden="true"></span>
                      <span class="holo-corner holo-corner--br" aria-hidden="true"></span>
                      <div class="holo-scanlines" aria-hidden="true"></div>
                      <div class="holo-glare" aria-hidden="true"></div>

                      <div class="holo-card-content">
                        <div class="holo-identity">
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
                          <div class="holo-heading">
                            <h1>{{ profile.name }}</h1>
                            <p class="nim">NIM {{ profile.nim }}</p>
                            <p class="role">{{ profile.headline || 'Fullstack & Mobile Developer' }}</p>
                          </div>
                        </div>

                        <div class="holo-details">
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
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div ref="projectorAnchor" class="projector-anchor" aria-hidden="true">
            <div
              ref="projectorDevice"
              class="projector-device"
              aria-hidden="true"
              @click.stop="handleDeviceClick"
            >
              <div class="projector-halo"></div>
              <div class="projector-body">
                <div class="projector-lens"></div>
                <span class="device-initials">{{ profile.initials }}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            class="holo-toggle-btn"
            :aria-expanded="!holoCollapsed"
            :aria-label="holoCollapsed ? 'Tampilkan kartu profil Alvin' : 'Sembunyikan kartu profil Alvin'"
            @click.stop="toggleHoloCard"
          >
            {{ holoCollapsed ? 'Tampilkan kartu' : 'Sembunyikan kartu' }}
          </button>
        </div>

        <button
          v-if="!holoCollapsed && !isMobileViewport"
          type="button"
          class="holo-wide-btn"
          :class="{ 'is-wide': holoWide, 'is-hidden': holoArming || holoRetracting }"
          :aria-pressed="holoWide"
          :aria-label="
            holoWide
              ? 'Kembalikan kartu profil ke kolom kiri'
              : 'Lebarkan kartu profil menjadi headline'
          "
          :disabled="holoWideBusy"
          @click.stop="toggleHoloWide"
        >
          <span class="holo-wide-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="13"
              height="13"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path v-if="!holoWide" d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              <path v-else d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" />
            </svg>
          </span>
          <span>{{ holoWide ? 'Kembalikan' : 'Lebarkan' }}</span>
        </button>
      </aside>

      <div ref="contentEl" class="content-column">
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

        <LoadingSkeleton v-if="loading" variant="cards" :count="3" label="Memuat project Alvin..." />

        <ErrorState
          v-else-if="errorMsg"
          title="Gagal memuat project Alvin"
          :message="errorMsg"
          :retrying="loading"
          @retry="loadProjects"
        />

        <EmptyState
          v-else-if="!filteredProjects.length"
          :title="projects.length ? 'Tidak ada project yang cocok' : 'Belum ada project'"
          :description="
            projects.length
              ? 'Tidak ada project yang cocok dengan filter pencarian.'
              : 'Belum ada project untuk Alvin di database. Tambahkan lewat halaman Admin.'
          "
          :show-action="projects.length > 0"
          reset-label="Reset Filter"
          @reset="resetFilters"
        />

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
            <div v-if="p.techStack?.length" class="tech-list">
              <span v-for="t in p.techStack" :key="t" class="tech-chip">{{ t }}</span>
            </div>
            <span class="detail-cta">Lihat Detail →</span>
          </article>
        </div>
        </section>

        <section id="pengalaman" class="content-section">
          <div class="section-head">
            <div>
              <p class="eyebrow">RIWAYAT</p>
              <h2>Pengalaman</h2>
            </div>
            <span v-if="experiences.length" class="section-count">{{ experiences.length }} pengalaman</span>
          </div>

          <EmptyState
            v-if="!experiences.length"
            title="Belum ada pengalaman"
            description="Belum ada data pengalaman untuk Alvin di database. Tambahkan lewat halaman Admin."
            :show-action="false"
          />

          <div v-else class="experience-list">
            <article
              v-for="(exp, idx) in experiences"
              :key="exp.id ?? idx"
              class="experience-card"
              role="button"
              tabindex="0"
              @click="openExperienceDetail(exp)"
              @keydown.enter.prevent="openExperienceDetail(exp)"
              @keydown.space.prevent="openExperienceDetail(exp)"
            >
              <div class="card-top">
                <div>
                  <h3 class="exp-role">{{ exp.role }}</h3>
                  <p v-if="exp.organization || exp.place" class="exp-org">
                    {{ exp.organization || exp.place }}
                    <span v-if="exp.location"> · {{ exp.location }}</span>
                  </p>
                </div>
                <div class="exp-meta">
                  <span v-if="exp.type" class="exp-type">{{ exp.type }}</span>
                  <span v-if="exp.period" class="period">{{ exp.period }}</span>
                </div>
              </div>
              <span v-if="exp.current" class="current-pill">Saat ini</span>
              <p v-if="exp.description" class="exp-desc">{{ exp.description }}</p>
              <ul v-if="exp.responsibilities?.length" class="exp-responsibilities">
                <li v-for="(item, i) in exp.responsibilities" :key="i">{{ item }}</li>
              </ul>
              <div v-if="exp.tags?.length" class="tech-list">
                <span v-for="tag in exp.tags" :key="tag" class="tech-chip">{{ tag }}</span>
              </div>
              <span class="detail-cta">Lihat Detail →</span>
            </article>
          </div>
        </section>

        <section id="keahlian" class="content-section">
          <div class="section-head">
            <div>
              <p class="eyebrow">KOMPETENSI</p>
              <h2>Keahlian</h2>
            </div>
            <span v-if="skills.length" class="section-count">{{ skills.length }} keahlian</span>
          </div>

          <EmptyState
            v-if="!skills.length"
            title="Belum ada keahlian"
            description="Belum ada data keahlian untuk Alvin di database. Tambahkan lewat halaman Admin."
            :show-action="false"
          />

          <div v-else class="skill-cards">
            <article
              v-for="group in skillGroups"
              :key="group.category"
              class="skill-card"
            >
              <div class="skill-card-head">
                <h3>{{ group.category }}</h3>
                <span class="skill-count">{{ group.items.length }} item</span>
              </div>
              <ul class="skill-items">
                <li
                  v-for="skill in group.items"
                  :key="skill.id ?? skill.name"
                  class="skill-item"
                >
                  <span class="skill-name">{{ skill.name }}</span>
                  <BaseBadge
                    v-if="skill.level"
                    :variant="isSoftCategory(group.category) ? 'accent' : 'primary'"
                    size="sm"
                  >
                    {{ skill.level }}
                  </BaseBadge>
                </li>
              </ul>
            </article>
          </div>
        </section>
      </div>
    </main>

    <ExperienceDetailModal
      :open="Boolean(selectedExperience)"
      :experience="selectedExperience"
      theme="alvin"
      @close="closeExperienceDetail"
    />

    <div v-if="selectedProject" class="modal-backdrop" @click.self="closeDetail">
      <div class="modal-card">
        <button type="button" class="close-btn" @click="closeDetail">✕</button>

        <p v-if="detailLoading" class="muted">Memuat detail terbaru...</p>
        <p v-else-if="detailError" class="error-text">{{ detailError }}</p>

        <span class="cat-badge">{{ selectedProject.category }}</span>
        <h2>{{ selectedProject.title }}</h2>
        <div v-if="(selectedProject.images || (selectedProject.imageUrl ? [selectedProject.imageUrl] : [])).length" class="project-photos detail-photos">
          <img
            v-for="(img, idx) in (selectedProject.images || [selectedProject.imageUrl])"
            :key="`${img}-${idx}`"
            :src="resolveAssetUrl(img)"
            :alt="`${selectedProject.title} foto ${idx + 1}`"
            class="project-photo"
          />
        </div>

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
  /* === Tema Warna Alvin === */
  --alvin-bg: #050816;
  --alvin-surface: #0f172a;
  --alvin-surface-alt: #0b1a3a;
  --alvin-text: #e6eaf2;
  --alvin-text-bright: #f8fafc;
  --alvin-text-muted: #9aa3b2;
  --alvin-text-subtle: #94a3b8;
  --alvin-text-soft: #cbd5e1;
  --alvin-accent: #3b82f6;
  --alvin-accent-soft: #93c5fd;
  --alvin-cyan: #22d3ee;
  --alvin-cyan-light: #bae6fd;
  --alvin-cyan-pale: #e0f2fe;
  --alvin-danger-soft: #fca5a5;

  min-height: 100vh;
  background: var(--alvin-bg);
  color: var(--alvin-text);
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
.owner-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 6px;
}
.owner-badge {
  font-size: 0.66rem;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(59, 130, 246, 0.16);
  color: var(--alvin-accent-soft);
}
.project-photos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(78px, 1fr));
  gap: 6px;
  margin-top: 8px;
}
.detail-photos {
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  margin: 12px 0;
}
.project-photo {
  width: 100%;
  height: 64px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.12);
}
.detail-photos .project-photo {
  height: 100px;
}
.skills-empty {
  margin: 10px 0 0;
  font-size: 0.8rem;
  color: var(--alvin-text-muted);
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
  color: var(--alvin-accent);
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
  color: var(--alvin-text-soft);
  text-decoration: none;
  font-size: 0.85rem;
}
.btn-primary {
  padding: 8px 16px;
  background: var(--alvin-accent);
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
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 32px;
}
.container.is-holo-wide {
  grid-template-columns: minmax(0, 1fr);
}
.profile-card {
  position: sticky;
  top: 24px;
  align-self: start;
  grid-column: 1;
  height: fit-content;
  min-width: 0;
  z-index: 3;
}
.container.is-holo-wide .profile-card,
.container.is-holo-wide .content-column {
  grid-column: 1 / -1;
}
.container.is-holo-wide .profile-card {
  position: relative;
  top: auto;
}
.holo-wide-btn {
  position: absolute;
  top: 8px;
  right: 16px;
  z-index: 12;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px 5px 9px;
  border-radius: 999px;
  border: 1px solid rgba(103, 232, 249, 0.45);
  background: rgba(5, 13, 32, 0.88);
  color: var(--alvin-cyan-light);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.2;
  cursor: pointer;
  backdrop-filter: blur(8px);
  box-shadow: 0 6px 18px rgba(2, 6, 23, 0.5), 0 0 14px rgba(34, 211, 238, 0.16);
  transform: translateY(-50%);
  transition:
    opacity 0.24s ease,
    transform 0.24s ease,
    border-color 0.24s ease,
    color 0.24s ease,
    box-shadow 0.24s ease,
    background-color 0.24s ease;
}
.holo-wide-btn:hover:not(:disabled) {
  border-color: rgba(125, 211, 252, 0.85);
  color: #f0f9ff;
  background: rgba(10, 25, 56, 0.95);
  box-shadow: 0 6px 20px rgba(2, 6, 23, 0.55), 0 0 20px rgba(34, 211, 238, 0.32);
}
.holo-wide-btn:focus-visible {
  outline: 2px solid rgba(103, 232, 249, 0.85);
  outline-offset: 2px;
}
.holo-wide-btn:disabled {
  cursor: wait;
  opacity: 0.62;
}
.holo-wide-btn.is-hidden {
  opacity: 0;
  pointer-events: none;
  transform: translateY(-50%) scale(0.88);
}
.holo-wide-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #67e8f9;
}
.holo-stage {
  --holo-device-space: 104px;
  --holo-device-size: 112px;
  --holo-beam-top-gap: 12px;
  --holo-wide-gutter: 80px;
  --holo-wide-device-scale: 0.56;
  --holo-wide-device-left: -8px;
  --holo-wide-device-top: -34px;
  position: relative;
  max-width: 320px;
  margin: 0 auto;
  padding: 6px 2px var(--holo-device-space);
  container-type: inline-size;
  container-name: holo-stage;
  transition: padding-bottom 0.62s cubic-bezier(0.22, 1, 0.36, 1) 0.16s;
}
.holo-stage.is-wide {
  max-width: none;
  margin: 0;
  padding: 8px 2px 8px var(--holo-wide-gutter);
  transition: none;
}
.holo-stage.is-arming-wide,
.holo-stage.is-retracting-wide,
.holo-stage.is-settling-wide {
  transition: none;
}
.holo-stage.is-collapsed {
  padding-bottom: 168px;
  cursor: pointer;
  transition: padding-bottom 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.04s;
}
.holo-card-slot {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-rows: 1fr;
  transition: grid-template-rows 0.62s cubic-bezier(0.22, 1, 0.36, 1) 0.2s;
}
.holo-card-slot.is-collapsed {
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
.holo-card-clip {
  min-height: 0;
  overflow: hidden;
}
.holo-collapse {
  transform-origin: 50% 100%;
  transform: translateY(0) scale(1) rotateX(0deg);
  opacity: 1;
  filter: none;
  transition:
    transform 0.62s cubic-bezier(0.22, 1, 0.36, 1) 0.2s,
    opacity 0.42s ease 0.22s,
    filter 0.48s ease 0.2s;
}
.holo-collapse.is-collapsed {
  transform: translateY(34px) scale(0.68) rotateX(14deg);
  opacity: 0;
  filter: blur(6px) brightness(1.85);
  pointer-events: none;
  transition:
    transform 0.38s cubic-bezier(0.4, 0, 0.2, 1),
    opacity 0.3s ease 0.04s,
    filter 0.38s ease;
}
.holo-stage.is-collapsed .holo-float,
.holo-stage.is-collapsed .holo-rise {
  animation-play-state: paused;
}
.holo-beam {
  position: absolute;
  left: 50%;
  bottom: 29px;
  width: 72%;
  height: calc(var(--holo-device-space) - 29px - var(--holo-beam-top-gap));
  transform: translateX(-50%);
  transform-origin: 50% 100%;
  clip-path: polygon(44% 100%, 56% 100%, 100% 0, 0 0);
  background: linear-gradient(
    to top,
    rgba(34, 211, 238, 0.42) 0%,
    rgba(59, 130, 246, 0.24) 45%,
    rgba(59, 130, 246, 0) 96%
  );
  filter: blur(4px);
  opacity: 0.78;
  z-index: 1;
  pointer-events: none;
  animation: beamPulse 3.6s ease-in-out infinite;
  transition:
    transform 0.52s cubic-bezier(0.22, 1, 0.36, 1) 0.2s,
    opacity 0.34s ease 0.22s;
}
.holo-stage.is-collapsed .holo-beam {
  animation: none;
  opacity: 0;
  transform: translateX(-50%) scaleY(0);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.22s ease;
}
.holo-beam::after {
  content: '';
  position: absolute;
  inset: 0;
  clip-path: polygon(47% 100%, 53% 100%, 72% 0, 28% 0);
  background: linear-gradient(
    to top,
    rgba(165, 243, 252, 0.5) 0%,
    rgba(165, 243, 252, 0) 88%
  );
  mix-blend-mode: screen;
  filter: blur(2px);
}
.holo-float {
  animation: holoFloat 6s ease-in-out 1.25s infinite;
  transform-style: preserve-3d;
}
.holo-rise {
  animation: holoRise 0.95s cubic-bezier(0.22, 0.9, 0.28, 1) both;
  transform-style: preserve-3d;
}
.holo-card {
  position: relative;
  z-index: 2;
  padding: 26px 22px 22px;
  border-radius: 18px;
  border: 1px solid rgba(34, 211, 238, 0.45);
  background: linear-gradient(
    155deg,
    rgba(9, 23, 52, 0.94) 0%,
    rgba(6, 14, 34, 0.88) 55%,
    rgba(8, 24, 48, 0.92) 100%
  );
  box-shadow:
    0 0 0 1px rgba(59, 130, 246, 0.16),
    0 18px 46px rgba(0, 0, 0, 0.55),
    0 0 34px rgba(34, 211, 238, 0.2),
    inset 0 0 28px rgba(59, 130, 246, 0.12);
  backdrop-filter: blur(10px);
  transform: perspective(1100px) rotateX(var(--holo-rx, 0deg)) rotateY(var(--holo-ry, 0deg));
  transition: transform 0.2s ease-out, border-color 0.3s ease, box-shadow 0.3s ease;
  will-change: transform;
  cursor: pointer;
  overflow: hidden;
}
.holo-card.is-active {
  transition-duration: 0.05s, 0.3s, 0.3s;
  border-color: rgba(34, 211, 238, 0.8);
  box-shadow:
    0 0 0 1px rgba(125, 211, 252, 0.25),
    0 22px 52px rgba(0, 0, 0, 0.6),
    0 0 46px rgba(34, 211, 238, 0.32),
    inset 0 0 32px rgba(59, 130, 246, 0.18);
}
.holo-scanlines {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background: repeating-linear-gradient(
    180deg,
    rgba(125, 211, 252, 0.07) 0,
    rgba(125, 211, 252, 0.07) 1px,
    transparent 1px,
    transparent 4px
  );
  mix-blend-mode: screen;
  opacity: 0.65;
  animation: scanDrift 5s linear infinite;
}
.holo-glare {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  background: radial-gradient(
    circle at var(--holo-glare-x, 50%) var(--holo-glare-y, 50%),
    rgba(125, 211, 252, 0.22),
    rgba(59, 130, 246, 0.08) 28%,
    transparent 58%
  );
  opacity: 0;
  transition: opacity 0.25s ease;
  mix-blend-mode: screen;
}
.holo-card.is-active .holo-glare {
  opacity: 1;
}
.holo-stage.is-wide .holo-rise {
  transform-origin: 0% 50%;
  animation: holoWideRise 0.72s cubic-bezier(0.22, 0.9, 0.28, 1) both;
}
.holo-stage.is-wide .holo-collapse {
  transform-origin: 0% 50%;
  transition:
    transform 0.58s cubic-bezier(0.22, 1, 0.36, 1) 0.14s,
    opacity 0.42s ease 0.12s,
    filter 0.48s ease 0.12s;
}
.holo-stage.is-retracting-wide .holo-collapse {
  transform-origin: 12% 50%;
  transform: translateX(-38px) scale(0.16, 0.7) rotateY(-16deg);
  opacity: 0;
  filter: blur(5px) brightness(1.7);
  pointer-events: none;
  transition:
    transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    opacity 0.26s ease 0.02s,
    filter 0.3s ease;
}
.holo-stage.is-wide .holo-card {
  padding: 24px 28px 22px;
  border-color: rgba(34, 211, 238, 0.62);
  box-shadow:
    0 0 0 1px rgba(125, 211, 252, 0.16),
    0 20px 50px rgba(0, 0, 0, 0.52),
    0 0 42px rgba(34, 211, 238, 0.26),
    inset 0 0 34px rgba(59, 130, 246, 0.14);
}
.holo-stage.is-wide .holo-card-content {
  display: flex;
  align-items: flex-start;
  gap: 24px;
}
.holo-stage.is-wide .holo-identity {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 0 0 auto;
  min-width: 0;
  padding-right: 24px;
  border-right: 1px solid rgba(34, 211, 238, 0.2);
}
.holo-stage.is-wide .avatar-box {
  width: 78px;
  height: 94px;
  margin: 0;
  flex: 0 0 auto;
}
.holo-stage.is-wide .initials {
  font-size: 1.35rem;
}
.holo-stage.is-wide .holo-heading {
  min-width: 0;
}
.holo-stage.is-wide h1,
.holo-stage.is-wide .nim,
.holo-stage.is-wide .role {
  text-align: left;
}
.holo-stage.is-wide h1 {
  font-size: 1.55rem;
}
.holo-stage.is-wide .nim {
  font-size: 0.8rem;
}
.holo-stage.is-wide .role {
  margin: 5px 0 0;
}
.holo-stage.is-wide .holo-details {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.holo-stage.is-wide .bio {
  margin: 0;
}
.holo-stage.is-wide .skills {
  margin-top: 0;
}
.holo-stage.is-wide .socials {
  margin-top: 2px;
}
.holo-corner {
  position: absolute;
  width: 16px;
  height: 16px;
  z-index: 5;
  pointer-events: none;
  border-color: rgba(103, 232, 249, 0.85);
  border-style: solid;
  border-width: 0;
  filter: drop-shadow(0 0 4px rgba(34, 211, 238, 0.6));
}
.holo-corner--tl {
  top: 8px;
  left: 8px;
  border-top-width: 2px;
  border-left-width: 2px;
  border-top-left-radius: 6px;
}
.holo-corner--tr {
  top: 8px;
  right: 8px;
  border-top-width: 2px;
  border-right-width: 2px;
  border-top-right-radius: 6px;
}
.holo-corner--bl {
  bottom: 8px;
  left: 8px;
  border-bottom-width: 2px;
  border-left-width: 2px;
  border-bottom-left-radius: 6px;
}
.holo-corner--br {
  bottom: 8px;
  right: 8px;
  border-bottom-width: 2px;
  border-right-width: 2px;
  border-bottom-right-radius: 6px;
}
.holo-card-content {
  position: relative;
  z-index: 4;
}
.projector-anchor {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
}
.projector-device {
  position: absolute;
  left: 50%;
  top: 100%;
  z-index: 3;
  width: var(--holo-device-size, 112px);
  height: var(--holo-device-size, 112px);
  transform-origin: 50% 100%;
  transform: translate(-50%, calc(-100% - 12px)) perspective(820px) rotateX(66deg) scale(1);
  transition:
    left 0.62s cubic-bezier(0.22, 1, 0.36, 1) 0.08s,
    top 0.62s cubic-bezier(0.22, 1, 0.36, 1) 0.08s,
    transform 0.56s cubic-bezier(0.34, 1.06, 0.64, 1) 0.04s;
  pointer-events: none;
  will-change: transform, left, top;
}
.holo-stage.is-collapsed .projector-device {
  transform: translate(-50%, calc(-100% - 12px)) perspective(820px) rotateX(0deg) scale(1.2);
  transition:
    left 0.62s cubic-bezier(0.22, 1, 0.36, 1) 0.08s,
    top 0.62s cubic-bezier(0.22, 1, 0.36, 1) 0.08s,
    transform 0.62s cubic-bezier(0.22, 1, 0.36, 1) 0.12s;
}
.holo-stage.is-wide .projector-device {
  left: var(--holo-wide-device-left);
  top: var(--holo-wide-device-top);
  transform: translate(0, 0) perspective(820px) rotateX(0deg)
    scale(var(--holo-wide-device-scale));
  transition: none;
}
.holo-stage.is-settling-wide .projector-device {
  transition: none;
}
.holo-stage.is-retracting-wide .projector-device {
  transform: translate(0, 0) perspective(820px) rotateX(18deg) scale(0.72);
  transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1);
}
.holo-toggle-btn {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}
.holo-toggle-btn:focus-visible {
  position: absolute;
  left: 50%;
  bottom: 2px;
  transform: translateX(-50%);
  width: auto;
  height: auto;
  margin: 0;
  padding: 6px 12px;
  overflow: visible;
  clip: auto;
  z-index: 6;
  border-radius: 999px;
  border: 1px solid rgba(34, 211, 238, 0.6);
  background: var(--alvin-surface-alt);
  color: var(--alvin-cyan-pale);
  font-size: 0.72rem;
  cursor: pointer;
}
.projector-halo {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 170%;
  height: 170%;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(34, 211, 238, 0.4),
    rgba(59, 130, 246, 0.15) 44%,
    transparent 70%
  );
  filter: blur(8px);
  animation: haloPulse 3.6s ease-in-out infinite;
  transition: width 0.5s cubic-bezier(0.22, 1, 0.36, 1), height 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}
.holo-stage.is-collapsed .projector-halo {
  width: 190%;
  height: 190%;
  opacity: 1;
}
.projector-body {
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: 50%;
  border: 1px solid rgba(34, 211, 238, 0.55);
  background:
    radial-gradient(circle at 50% 28%, rgba(59, 130, 246, 0.55), transparent 48%),
    radial-gradient(circle at 50% 50%, #122a5c 0%, var(--alvin-surface-alt) 46%, #030712 86%);
  box-shadow:
    0 10px 22px rgba(0, 0, 0, 0.7),
    0 0 26px rgba(34, 211, 238, 0.3),
    inset 0 -8px 16px rgba(0, 0, 0, 0.6),
    inset 0 4px 10px rgba(125, 211, 252, 0.34);
  overflow: hidden;
  transition: border-color 0.4s ease, box-shadow 0.4s ease;
}
.projector-body::before {
  content: '';
  position: absolute;
  inset: 9px;
  border-radius: 50%;
  border: 1px solid rgba(34, 211, 238, 0.34);
  background: radial-gradient(circle at 50% 42%, rgba(15, 23, 42, 0.55), rgba(2, 6, 23, 0.92));
  box-shadow: inset 0 0 12px rgba(59, 130, 246, 0.3);
}
.projector-body::after {
  content: '';
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  border: 1px solid rgba(125, 211, 252, 0.18);
  pointer-events: none;
}
.holo-stage.is-collapsed .projector-body {
  border-color: rgba(103, 232, 249, 0.85);
  box-shadow:
    0 16px 34px rgba(0, 0, 0, 0.55),
    0 0 38px rgba(34, 211, 238, 0.5),
    inset 0 0 26px rgba(125, 211, 252, 0.28);
}
.projector-lens {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 1;
  width: 54px;
  height: 54px;
  transform: translate(-50%, -50%) scale(1);
  border-radius: 50%;
  border: 1px solid rgba(224, 242, 254, 0.75);
  background: radial-gradient(circle at 50% 38%, #f0f9ff 0%, #67e8f9 26%, #0ea5e9 56%, #1e3a8a 100%);
  box-shadow: 0 0 18px rgba(34, 211, 238, 0.9), 0 0 38px rgba(59, 130, 246, 0.55);
  animation: lensPulse 3.6s ease-in-out infinite;
  transition:
    transform 0.5s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.4s ease,
    background 0.4s ease,
    border-color 0.4s ease,
    box-shadow 0.4s ease;
}
.holo-stage.is-collapsed .projector-lens {
  transform: translate(-50%, -50%) scale(1.34);
  opacity: 0.6;
  border-color: rgba(125, 211, 252, 0.45);
  background: radial-gradient(
    circle,
    rgba(34, 211, 238, 0.34) 0%,
    rgba(59, 130, 246, 0.16) 48%,
    rgba(2, 6, 23, 0) 72%
  );
  box-shadow: inset 0 0 16px rgba(125, 211, 252, 0.35), 0 0 22px rgba(34, 211, 238, 0.35);
  filter: brightness(1.1);
}
.device-initials {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 58px;
  height: 58px;
  border-radius: 50%;
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--alvin-cyan-pale);
  background: radial-gradient(
    circle at 50% 32%,
    rgba(125, 211, 252, 0.38),
    rgba(8, 25, 52, 0.92) 62%,
    rgba(2, 6, 23, 0.98)
  );
  border: 1px solid rgba(103, 232, 249, 0.72);
  box-shadow:
    0 0 18px rgba(34, 211, 238, 0.5),
    0 0 38px rgba(59, 130, 246, 0.28),
    inset 0 0 16px rgba(125, 211, 252, 0.25);
  text-shadow: 0 0 10px rgba(125, 211, 252, 0.9);
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.55);
  transition: opacity 0.22s ease, transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  pointer-events: none;
}
.device-initials::before {
  content: '';
  position: absolute;
  inset: -7px;
  border-radius: 50%;
  border: 1px dashed rgba(103, 232, 249, 0.45);
}
.holo-stage.is-collapsed .device-initials {
  opacity: 1;
  transform: translate(-50%, -50%) scale(1);
  transition:
    opacity 0.32s ease 0.28s,
    transform 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.24s;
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
  box-shadow: 0 0 22px rgba(34, 211, 238, 0.22), inset 0 0 18px rgba(59, 130, 246, 0.18);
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
  color: var(--alvin-cyan);
}
.bio {
  font-size: 0.88rem;
  line-height: 1.5;
  color: var(--alvin-text-muted);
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
  background: rgba(34, 211, 238, 0.12);
  border: 1px solid rgba(34, 211, 238, 0.3);
  color: var(--alvin-cyan-light);
}
.socials {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}
.social-link {
  font-size: 0.8rem;
  color: var(--alvin-cyan-light);
  padding: 5px 10px;
  background: rgba(15, 23, 42, 0.5);
  border: 1px solid rgba(34, 211, 238, 0.28);
  border-radius: 6px;
  text-decoration: none;
  transition: border-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}
.social-link:hover {
  color: #ffffff;
  border-color: rgba(34, 211, 238, 0.7);
  box-shadow: 0 0 14px rgba(34, 211, 238, 0.25);
}
.social-link--empty {
  opacity: 0.55;
  border-style: dashed;
  cursor: default;
}
.social-link--empty:hover {
  color: var(--alvin-cyan-light);
  border-color: rgba(34, 211, 238, 0.28);
  box-shadow: none;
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
  color: var(--alvin-cyan);
}
.section-head h2 {
  margin: 4px 0 0;
  font-size: 1.6rem;
}
.content-column {
  display: flex;
  flex-direction: column;
  gap: 36px;
  min-width: 0;
}
.content-section {
  min-width: 0;
}
.section-count {
  font-size: 0.78rem;
  color: var(--alvin-accent-soft);
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(59, 130, 246, 0.3);
  background: rgba(59, 130, 246, 0.12);
  white-space: nowrap;
}
.experience-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.experience-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 14px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
}
.experience-card:hover,
.experience-card:focus-visible {
  border-color: rgba(34, 211, 238, 0.55);
  transform: translateY(-2px);
  box-shadow: 0 12px 28px rgba(2, 6, 23, 0.35);
  outline: none;
}
.experience-card:focus-visible {
  box-shadow: 0 0 0 2px rgba(103, 232, 249, 0.6), 0 12px 28px rgba(2, 6, 23, 0.35);
}
.exp-role {
  margin: 0;
  font-size: 1.05rem;
}
.exp-org {
  margin: 4px 0 0;
  font-size: 0.85rem;
  color: var(--alvin-cyan);
}
.exp-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  text-align: right;
}
.exp-type {
  font-size: 0.7rem;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(59, 130, 246, 0.16);
  color: var(--alvin-accent-soft);
  border: 1px solid rgba(59, 130, 246, 0.3);
  white-space: nowrap;
}
.current-pill {
  width: fit-content;
  font-size: 0.68rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(34, 197, 94, 0.16);
  color: #86efac;
  border: 1px solid rgba(34, 197, 94, 0.35);
}
.exp-desc {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.55;
  color: var(--alvin-text-soft);
}
.exp-responsibilities {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.85rem;
  line-height: 1.55;
  color: var(--alvin-text-muted);
}
.skill-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
  gap: 16px;
}
.skill-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 14px;
  padding: 20px;
}
.skill-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.skill-card-head h3 {
  margin: 0;
  font-size: 0.95rem;
  color: var(--alvin-cyan);
}
.skill-count {
  font-size: 0.72rem;
  color: var(--alvin-text-subtle);
  white-space: nowrap;
}
.skill-items {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.skill-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.6);
  border: 1px solid rgba(148, 163, 184, 0.16);
}
.skill-name {
  font-size: 0.85rem;
  color: #e2e8f0;
  min-width: 0;
  overflow-wrap: anywhere;
}
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  width: 100%;
  max-width: 520px;
}
.search-input,
.category-select {
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background-color: var(--alvin-surface);
  color: var(--alvin-text-bright);
  min-width: 0;
  color-scheme: dark;
}
.search-input::placeholder {
  color: var(--alvin-text-subtle);
  opacity: 1;
}
.search-input:focus,
.category-select:focus {
  outline: none;
  border-color: var(--alvin-accent);
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.25);
}
.category-select {
  flex: 1 1 140px;
}
.category-select option {
  background-color: var(--alvin-surface);
  color: var(--alvin-text-bright);
}
.search-input {
  flex: 1 1 220px;
}
.state-box {
  padding: 32px;
  text-align: center;
  border-radius: 12px;
  border: 1px dashed rgba(255, 255, 255, 0.15);
  color: var(--alvin-text-muted);
}
.state-box.error {
  border-color: #ef4444;
  color: var(--alvin-danger-soft);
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
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: border-color 0.2s, transform 0.2s;
}
.project-card:hover {
  border-color: var(--alvin-accent);
  transform: translateY(-2px);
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
  color: var(--alvin-cyan);
  width: fit-content;
}
.period {
  font-size: 0.75rem;
  color: var(--alvin-text-muted);
}
.project-card h3 {
  margin: 0;
  font-size: 1.05rem;
}
.summary {
  margin: 0;
  font-size: 0.86rem;
  color: var(--alvin-text-muted);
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
  color: var(--alvin-accent);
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
  background: var(--alvin-surface);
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
  color: var(--alvin-text-subtle);
  font-size: 1.2rem;
  cursor: pointer;
}
.modal-card h2 {
  margin: 10px 0 4px;
}
.meta {
  margin: 0 0 16px;
  font-size: 0.85rem;
  color: var(--alvin-text-subtle);
}
.detail-block {
  margin-top: 14px;
}
.detail-block h4 {
  margin: 0 0 4px;
  color: var(--alvin-cyan);
  font-size: 0.9rem;
}
.detail-block p,
.detail-block li {
  margin: 0;
  color: var(--alvin-text-soft);
  font-size: 0.9rem;
  line-height: 1.55;
}
.detail-block ul {
  margin: 4px 0 0;
  padding-left: 18px;
}
.detail-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
}
.muted {
  color: var(--alvin-text-subtle);
  font-size: 0.85rem;
}
.error-text {
  color: var(--alvin-danger-soft);
  font-size: 0.85rem;
}
@keyframes holoWideRise {
  0% {
    opacity: 0;
    transform: translateX(-24px) scale(0.9, 0.66);
    filter: blur(7px) brightness(2.1);
  }
  55% {
    opacity: 1;
    filter: blur(0) brightness(1.18);
  }
  100% {
    opacity: 1;
    transform: translateX(0) scale(1);
    filter: none;
  }
}
@keyframes beamWidePulse {
  0%,
  100% {
    opacity: 0.64;
  }
  50% {
    opacity: 0.96;
  }
}
@keyframes holoRise {
  0% {
    opacity: 0;
    transform: translateY(30px) scale(0.9);
    filter: blur(9px) brightness(2.4);
  }
  55% {
    opacity: 1;
    filter: blur(0) brightness(1.25);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
    filter: none;
  }
}
@keyframes holoFloat {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-6px);
  }
}
@keyframes beamPulse {
  0%,
  100% {
    opacity: 0.62;
  }
  50% {
    opacity: 0.95;
  }
}
@keyframes lensPulse {
  0%,
  100% {
    filter: brightness(1);
    opacity: 0.9;
  }
  50% {
    filter: brightness(1.25);
    opacity: 1;
  }
}
@keyframes haloPulse {
  0%,
  100% {
    opacity: 0.55;
    transform: translate(-50%, -50%) scale(0.94);
  }
  50% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.06);
  }
}
@keyframes scanDrift {
  from {
    background-position: 0 0;
  }
  to {
    background-position: 0 16px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .holo-float,
  .holo-rise,
  .holo-stage.is-wide .holo-rise,
  .holo-beam,
  .holo-scanlines,
  .projector-lens,
  .projector-halo {
    animation: none;
  }
  .holo-card {
    transform: none;
    transition: none;
  }
  .holo-stage,
  .holo-card-slot,
  .holo-collapse,
  .holo-beam,
  .projector-device,
  .projector-body,
  .projector-halo,
  .projector-lens,
  .device-initials,
  .holo-wide-btn {
    transition: none;
  }
  .holo-glare {
    display: none;
  }
}
@media (max-width: 820px) {
  .container {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  .profile-card {
    position: relative;
    top: auto;
  }
}
@media (max-width: 640px) {
  .holo-wide-btn {
    display: none;
  }
  .topbar {
    padding: 16px;
  }
  .container {
    padding: 24px 16px;
  }
  .profile-card {
    padding: 0;
  }
  .holo-stage {
    --holo-wide-gutter: 58px;
    --holo-wide-device-scale: 0.46;
    --holo-wide-device-left: -16px;
    --holo-wide-device-top: -14px;
  }
  .holo-stage.is-wide {
    padding-top: 10px;
    padding-right: 0;
    padding-bottom: 10px;
  }
  .holo-stage.is-wide .holo-card {
    padding: 20px 16px 18px;
  }
  .holo-stage.is-wide .holo-card-content {
    flex-direction: column;
    gap: 14px;
  }
  .holo-stage.is-wide .holo-identity {
    width: 100%;
    padding-right: 0;
    padding-bottom: 12px;
    border-right: none;
    border-bottom: 1px solid rgba(34, 211, 238, 0.18);
  }
  .holo-stage.is-wide .avatar-box {
    width: 64px;
    height: 78px;
  }
  .holo-stage.is-wide h1 {
    font-size: 1.3rem;
  }
  .holo-stage.is-wide .socials {
    margin-top: 0;
  }
  .holo-card {
    padding: 22px 18px 20px;
  }
  .section-head h2 {
    font-size: 1.35rem;
  }
  .filters {
    flex-direction: column;
    max-width: none;
  }
  .search-input,
  .category-select {
    width: 100%;
    flex: 1 1 auto;
  }
  .project-grid {
    grid-template-columns: 1fr;
  }
  .content-column {
    gap: 28px;
  }
  .exp-meta {
    align-items: flex-start;
    text-align: left;
  }
  .skill-cards {
    grid-template-columns: 1fr;
  }
  .modal-card {
    padding: 20px;
  }
}
</style>
