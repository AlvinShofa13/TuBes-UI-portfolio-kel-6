<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useMember } from '@/composables/useMember';
import { resolveAssetUrl } from '@/api/client';
import { buildMemberContactLinks } from '@/utils/memberContacts';
import {
  azrielDesign,
  azrielPrinciples,
  azrielProjectGroup,
  azrielWorkflow,
  resolveAzrielTechIcon,
} from '@/features/azriel/azrielData';
import AzrielTechIcon from '@/features/azriel/components/AzrielTechIcon.vue';
import AzrielProjectPreview from '@/features/azriel/components/AzrielProjectPreview.vue';
import AzrielProjectModal from '@/features/azriel/components/AzrielProjectModal.vue';
import AzrielExperienceModal from '@/features/azriel/components/AzrielExperienceModal.vue';
import AzrielPortrait from '@/features/azriel/components/AzrielPortrait.vue';
import AzrielMagicCircle from '@/features/azriel/components/AzrielMagicCircle.vue';
import '@/features/azriel/azriel.css';

// Profile + projects + experiences + skills all come from the backend/database.
const { member, loading, error, reload } = useMember('azriel');

const mobileMenuOpen = ref(false);
const activeFilter = ref('All');
const selectedProject = ref(null);
const selectedExperience = ref(null);
const cvAvailable = ref(true);
const cvNotice = ref('');
const rootRef = ref(null);
const currentYear = new Date().getFullYear();

// "Change Me" transformation state machine
const isAlter = ref(false);          // Entire page theme
const showAlterPhoto = ref(false);   // Portrait swap state (swaps at 1.6s behind veil)
const isTransforming = ref(false);   // Locks button while animating
const circleActive = ref(false);     // 0.0s magic circle spin
const energyRising = ref(false);     // 0.4s green light rising over portrait
const wipeMode = ref('');            // '' | 'forward' | 'reverse'
const flashActive = ref(false);      // 2.0s single green screen flash

const timers = [];

const profile = computed(() => {
  const m = member.value || {};
  const contacts = m.contacts || {};
  const name = m.name || m.fullName || azrielDesign.defaultName;
  const aboutParagraphs =
    Array.isArray(m.aboutParagraphs) && m.aboutParagraphs.length
      ? m.aboutParagraphs.filter(Boolean)
      : [m.about || m.description].filter(Boolean);

  return {
    name,
    firstName: name.split(' ')[0] || azrielDesign.defaultName,
    role: m.headline || m.role || azrielDesign.defaultRole,
    availability: m.availability || azrielDesign.defaultAvailability,
    location: m.location || '',
    email: contacts.email || '',
    githubUrl: contacts.githubUrl || '',
    linkedinUrl: contacts.linkedinUrl || '',
    photo: m.photo ? resolveAssetUrl(m.photo) : '',
    aboutParagraphs,
  };
});

const highlights = computed(() => {
  const m = member.value || {};
  const items = [];
  if (m.major) items.push({ label: 'Program', value: m.major });
  if (m.university) items.push({ label: 'University', value: m.university });
  if (m.gpa) items.push({ label: 'GPA', value: m.gpa });
  if (m.location) items.push({ label: 'Location', value: m.location });
  return items;
});

const headlineParts = computed(() =>
  profile.value.role
    .split('&')
    .map((part) => part.trim())
    .filter(Boolean)
);

const statementWords = computed(() =>
  azrielPrinciples.statement.split(' ').map((word, index) => {
    const clean = word.replace(/[.,]/g, '').toLowerCase();
    return {
      text: word,
      index,
      isAccent: azrielPrinciples.accentWords.includes(clean),
    };
  })
);

const skills = computed(() => (Array.isArray(member.value?.skills) ? member.value.skills : []));
const isSoftSkill = (skill) => /soft/i.test(skill?.category || '');

const technicalSkills = computed(() =>
  skills.value
    .filter((skill) => !isSoftSkill(skill))
    .map((skill, index) => ({
      id: skill.id ?? `${skill.name}-${index}`,
      name: skill.name,
      category: skill.category || 'Technical',
      level: skill.level || '',
      icon: resolveAzrielTechIcon(skill.name),
    }))
);

const softSkills = computed(() => skills.value.filter(isSoftSkill));

const projects = computed(() => {
  const list = Array.isArray(member.value?.projects) ? member.value.projects : [];
  return list.map((project) => {
    const images = Array.isArray(project.images) ? project.images.filter(Boolean) : [];
    const rawImage = project.imageUrl || images[0] || '';
    const features = Array.isArray(project.features) ? project.features : [];
    const techStack = Array.isArray(project.techStack) ? project.techStack : [];
    return {
      ...project,
      image: rawImage ? resolveAssetUrl(rawImage) : '',
      imageAlt: `${project.title || 'Project'} preview`,
      subtitle: project.visualLabel || project.role || project.category || '',
      group: azrielProjectGroup(project.category),
      features,
      techStack,
    };
  });
});

const projectFilters = computed(() => {
  const groups = [...new Set(projects.value.map((project) => project.group).filter(Boolean))];
  return ['All', ...groups];
});

watch(projectFilters, (filters) => {
  if (activeFilter.value !== 'All' && !filters.includes(activeFilter.value)) {
    activeFilter.value = 'All';
  }
});

const filteredProjects = computed(() => {
  if (activeFilter.value === 'All') return projects.value;
  return projects.value.filter((project) => project.group === activeFilter.value);
});

const experiences = computed(() =>
  Array.isArray(member.value?.experiences) ? member.value.experiences : []
);

const contactLinks = computed(() => buildMemberContactLinks(member.value || {}));
const emailLink = computed(() => contactLinks.value.find((link) => link.key === 'email' && link.url));
const profileLinks = computed(() =>
  contactLinks.value.filter((link) => link.key !== 'email' && link.url)
);

const navItems = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
];

function connectionLabel(link) {
  return link.key === 'linkedin' ? 'LinkedIn Profile ↗' : `${link.label} ↗`;
}

function clearTimers() {
  while (timers.length) {
    clearTimeout(timers.pop());
  }
}

function schedule(fn, delay) {
  const id = window.setTimeout(fn, delay);
  timers.push(id);
}

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function handleChangeMe() {
  if (isTransforming.value) return;
  clearTimers();

  const reduced = prefersReducedMotion();
  if (reduced) {
    const next = !isAlter.value;
    isAlter.value = next;
    showAlterPhoto.value = next;
    return;
  }

  isTransforming.value = true;

  if (!isAlter.value) {
    // Forward transformation (~2.6s)
    // 0.0s — Magic circle appears flat below portrait, spinning & glowing
    circleActive.value = true;

    // 0.4s — Green energy rises over the portrait
    schedule(() => {
      energyRising.value = true;
    }, 400);

    // 1.2s — Angled polygon wipe reveals the dark emerald alter theme across all sections
    schedule(() => {
      wipeMode.value = 'forward';
      schedule(() => {
        isAlter.value = true;
      }, 280);
    }, 1200);

    // 1.6s — Swap photo.png -> photo-alt.png behind the rising light
    schedule(() => {
      showAlterPhoto.value = true;
    }, 1600);

    // 2.0s — Single green flash fills the viewport
    schedule(() => {
      flashActive.value = true;
    }, 2000);

    // 2.6s — Settle with glowing emerald ring around portrait
    schedule(() => {
      circleActive.value = false;
      energyRising.value = false;
      wipeMode.value = '';
      flashActive.value = false;
      isTransforming.value = false;
    }, 2600);
  } else {
    // Reverse transformation (~0.8s): angled wipe back to normal main-page theme & photo
    wipeMode.value = 'reverse';
    schedule(() => {
      isAlter.value = false;
      showAlterPhoto.value = false;
    }, 300);

    schedule(() => {
      wipeMode.value = '';
      isTransforming.value = false;
    }, 800);
  }
}

const changeButtonLabel = computed(() => {
  if (isTransforming.value) return isAlter.value ? 'Reverting…' : 'Transforming…';
  return isAlter.value ? 'Change Back' : 'Change Me';
});

function toggleMobileMenu() {
  mobileMenuOpen.value = !mobileMenuOpen.value;
}
function closeMobileMenu() {
  mobileMenuOpen.value = false;
}
function openProject(project) {
  selectedProject.value = project;
}
function closeProject() {
  selectedProject.value = null;
}
function openExperience(exp) {
  selectedExperience.value = exp;
}
function closeExperience() {
  selectedExperience.value = null;
}

function handleCvClick(event) {
  if (!cvAvailable.value) {
    event.preventDefault();
    cvNotice.value = 'CV file is not uploaded yet (place at public/azriel/cv.pdf).';
  }
}

function preloadPortraits() {
  if (typeof Image === 'undefined') return;
  [azrielDesign.heroPhoto, azrielDesign.heroPhotoAltSrc, profile.value.photo].forEach((src) => {
    if (!src) return;
    const img = new Image();
    img.src = src;
  });
}

async function checkCvAvailability() {
  if (typeof fetch === 'undefined') return;
  try {
    const res = await fetch(azrielDesign.cvUrl, { method: 'HEAD' });
    const contentType = res.headers.get('content-type') || '';
    cvAvailable.value = res.ok && contentType.toLowerCase().includes('pdf');
  } catch {
    cvAvailable.value = false;
  }
}

function ensureFontsLoaded() {
  if (typeof document === 'undefined') return;
  const id = 'azriel-google-fonts';
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href =
    'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;1,500;1,600&display=swap';
  document.head.appendChild(link);
}

let observer = null;

function setupScrollReveal() {
  if (typeof window === 'undefined' || !rootRef.value) return;
  observer?.disconnect();
  observer = null;

  const targets = rootRef.value.querySelectorAll('.az-reveal, .az-principles-wrap');
  const reducedMotion = prefersReducedMotion();

  if (reducedMotion || typeof IntersectionObserver === 'undefined') {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer?.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

watch(
  () => member.value,
  async (value) => {
    if (!value) return;
    preloadPortraits();
    await nextTick();
    setupScrollReveal();
  }
);

onMounted(() => {
  ensureFontsLoaded();
  preloadPortraits();
  checkCvAvailability();
  setupScrollReveal();
});

onBeforeUnmount(() => {
  clearTimers();
  observer?.disconnect();
});
</script>

<template>
  <div
    ref="rootRef"
    class="azriel-page"
    :class="{ 'is-alter': isAlter, 'is-transforming': isTransforming }"
    data-theme="azriel"
  >
    <!-- Main-page style grid & ambient glows -->
    <div class="az-grid-overlay" aria-hidden="true"></div>
    <div class="az-blobs" aria-hidden="true">
      <span class="az-blob az-blob--one"></span>
      <span class="az-blob az-blob--two"></span>
      <span class="az-blob az-blob--three"></span>
    </div>

    <!-- Change Me transformation overlays -->
    <div
      class="az-wipe-overlay"
      :class="{
        'is-forward': wipeMode === 'forward',
        'is-reverse': wipeMode === 'reverse',
      }"
      aria-hidden="true"
    ></div>
    <div
      class="az-flash-overlay"
      :class="{ 'is-flash': flashActive }"
      aria-hidden="true"
    ></div>

    <div class="az-content-layer">
      <!-- 1. Navbar -->
      <div class="az-nav-wrap">
        <header class="az-nav">
          <a href="#top" class="az-brand">
            <span class="az-brand-dot" aria-hidden="true"></span>
            <span>{{ profile.name }}</span>
          </a>

          <nav class="az-nav-links" aria-label="Primary navigation">
            <a
              v-for="item in navItems"
              :key="item.href"
              :href="item.href"
              class="az-nav-link"
            >
              {{ item.label }}
            </a>
          </nav>

          <div class="az-nav-actions">
            <RouterLink to="/" class="az-back-link">← Kembali ke Tim</RouterLink>
          </div>

          <button
            type="button"
            class="az-menu-btn"
            :aria-expanded="mobileMenuOpen"
            aria-label="Toggle navigation menu"
            @click="toggleMobileMenu"
          >
            <svg v-if="!mobileMenuOpen" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </header>

        <nav
          v-if="mobileMenuOpen"
          class="az-mobile-drawer"
          aria-label="Mobile navigation"
        >
          <a
            v-for="item in navItems"
            :key="item.href"
            :href="item.href"
            @click="closeMobileMenu"
          >
            {{ item.label }}
          </a>
          <RouterLink to="/" class="az-drawer-back" @click="closeMobileMenu">
            ← Kembali ke Tim
          </RouterLink>
        </nav>
      </div>

      <main id="top">
        <!-- Loading / Error states from backend fetch -->
        <div v-if="loading" class="az-state-wrap">
          <LoadingSkeleton variant="profile" label="Memuat profil Azriel..." />
        </div>
        <div v-else-if="error" class="az-state-wrap">
          <ErrorState
            title="Gagal memuat profil Azriel"
            :message="error.message || 'Gagal memuat data dari server.'"
            :retrying="loading"
            @retry="reload"
          />
        </div>

        <template v-else-if="member">
          <!-- 2. Hero -->
          <section class="az-hero">
            <div class="az-container">
              <div class="az-hero-enter az-hero-d1">
                <span class="az-status-pill">
                  <span class="az-status-dot" aria-hidden="true"></span>
                  <span>{{ profile.availability }}</span>
                </span>
              </div>

              <h1 class="az-hero-title az-hero-enter az-hero-d2">
                Hi, I'm <span class="az-serif">{{ profile.firstName }}</span>
              </h1>

              <p class="az-hero-subtitle az-hero-enter az-hero-d3">
                <template v-if="headlineParts.length > 1">{{ headlineParts[0] }} &amp; <span class="az-serif">{{ headlineParts.slice(1).join(' & ') }}</span></template>
                <template v-else>{{ profile.role }}</template>
              </p>

              <div class="az-hero-actions az-hero-enter az-hero-d4">
                <button
                  type="button"
                  class="az-btn az-btn--change"
                  data-testid="change-me-btn"
                  :disabled="isTransforming"
                  :aria-pressed="isAlter"
                  @click="handleChangeMe"
                >
                  <span class="az-change-dot" aria-hidden="true"></span>
                  <span>{{ changeButtonLabel }}</span>
                </button>
                <a href="#projects" class="az-btn az-btn--primary">View Projects</a>
                <a
                  :href="azrielDesign.cvUrl"
                  :download="azrielDesign.cvFilename"
                  class="az-btn az-btn--outline"
                  @click="handleCvClick"
                >
                  Download CV
                </a>
              </div>
              <p v-if="cvNotice" class="az-cv-note" role="status">{{ cvNotice }}</p>

              <div class="az-hero-stage az-hero-enter az-hero-d5">
                <div class="az-hero-halo" aria-hidden="true"></div>
                <AzrielMagicCircle
                  :active="circleActive"
                  :settled="isAlter && !circleActive"
                />
                <div class="az-hero-portrait-frame">
                  <AzrielPortrait
                    :src="profile.photo"
                    :alt-src="azrielDesign.heroPhotoAltSrc"
                    :fallback-src="azrielDesign.heroPhoto"
                    :alt="azrielDesign.heroPhotoAlt"
                    :alter-alt="azrielDesign.heroPhotoAlterAlt"
                    :show-alter="showAlterPhoto"
                    :energy-rising="energyRising"
                    variant="hero"
                  />
                </div>
              </div>
            </div>
          </section>

          <!-- 3. My Principles -->
          <section class="az-section" aria-labelledby="az-principles-heading">
            <div class="az-container">
              <div class="az-principles-wrap">
                <span id="az-principles-heading" class="az-eyebrow">
                  {{ azrielPrinciples.eyebrow }}
                </span>

                <p class="az-statement">
                  <template
                    v-for="word in statementWords"
                    :key="`${word.text}-${word.index}`"
                  >
                    <span
                      class="az-word"
                      :class="{ 'is-accent': word.isAccent }"
                      :style="{ '--wi': word.index }"
                    >{{ word.text }}</span>{{ word.index < statementWords.length - 1 ? ' ' : '' }}
                  </template>
                </p>

                <div class="az-float-tags">
                  <span
                    v-for="(tag, idx) in azrielPrinciples.floatingTags"
                    :key="tag.label"
                    class="az-float-tag"
                    :class="[
                      idx === 0 ? 'az-float-tag--one' : idx === 1 ? 'az-float-tag--two' : 'az-float-tag--three',
                      `az-float-tag--${tag.position}`,
                    ]"
                  >
                    {{ tag.label }}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <!-- 4. Tech Stack & Tools (skills dari database) -->
          <section class="az-section az-reveal" aria-labelledby="az-tech-heading">
            <div class="az-container">
              <div class="az-section-head">
                <span class="az-eyebrow">Toolkit</span>
                <h2 id="az-tech-heading" class="az-h2">
                  Tech Stack &amp; <span class="az-serif">Tools</span>
                </h2>
                <p class="az-lead">
                  Languages, frameworks, databases, and collaborative tools I use to analyze systems and ship solutions.
                </p>
              </div>

              <div v-if="technicalSkills.length" class="az-tech-grid">
                <div
                  v-for="tool in technicalSkills"
                  :key="tool.id"
                  class="az-tech-card"
                  :title="tool.level ? `${tool.name} · ${tool.level}` : tool.name"
                >
                  <AzrielTechIcon :name="tool.icon" :label="tool.name" />
                  <div class="az-tech-meta">
                    <span class="az-tech-name">{{ tool.name }}</span>
                    <span class="az-tech-cat">{{ tool.category }}</span>
                  </div>
                </div>
              </div>
              <p v-else class="az-empty-note">Belum ada data keahlian di database.</p>
            </div>
          </section>

          <!-- 5. How I Work -->
          <section class="az-section az-reveal" aria-labelledby="az-work-heading">
            <div class="az-container">
              <div class="az-section-head">
                <span class="az-eyebrow">Process</span>
                <h2 id="az-work-heading" class="az-h2">
                  How I <span class="az-serif">Work</span>
                </h2>
                <p class="az-lead">
                  A structured workflow from understanding requirements to validating and delivering maintainable systems.
                </p>
              </div>

              <div class="az-workflow">
                <svg
                  class="az-workflow-curve"
                  viewBox="0 0 900 110"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="azCurveGrad" x1="0" y1="0" x2="900" y2="0" gradientUnits="userSpaceOnUse">
                      <stop :stop-color="isAlter ? '#3df56b' : '#3b82f6'" />
                      <stop offset="0.5" :stop-color="isAlter ? '#9bffae' : '#22d3ee'" />
                      <stop offset="1" :stop-color="isAlter ? '#16a34a' : '#8b5cf6'" />
                    </linearGradient>
                  </defs>
                  <path
                    class="az-workflow-path"
                    d="M20 46 C 180 10, 300 96, 450 56 C 600 16, 720 88, 880 42"
                    stroke="url(#azCurveGrad)"
                    stroke-width="3"
                    stroke-linecap="round"
                  />
                </svg>

                <article
                  v-for="item in azrielWorkflow"
                  :key="item.step"
                  class="az-step-card"
                >
                  <div class="az-step-num">{{ item.step }}</div>
                  <h3 class="az-step-title">{{ item.title }}</h3>
                  <p class="az-step-desc">{{ item.description }}</p>
                </article>
              </div>
            </div>
          </section>

          <!-- 6. My Recent Projects (projects dari database) -->
          <section id="projects" class="az-section az-reveal" aria-labelledby="az-projects-heading">
            <div class="az-container">
              <div class="az-section-head">
                <span class="az-eyebrow">Selected Work</span>
                <h2 id="az-projects-heading" class="az-h2">
                  My Recent <span class="az-serif">Projects</span>
                </h2>
                <p class="az-lead">
                  Professional, academic, and collaborative projects across data platforms, mobile apps, system analysis, and web development.
                </p>
              </div>

              <template v-if="projects.length">
                <div class="az-filters" role="tablist" aria-label="Filter projects by category">
                  <button
                    v-for="filter in projectFilters"
                    :key="filter"
                    type="button"
                    role="tab"
                    :aria-selected="activeFilter === filter"
                    class="az-filter-btn"
                    :class="{ 'is-active': activeFilter === filter }"
                    @click="activeFilter = filter"
                  >
                    {{ filter }}
                  </button>
                </div>

                <TransitionGroup name="az-proj" tag="div" class="az-project-grid">
                  <article
                    v-for="project in filteredProjects"
                    :key="project.id"
                    class="az-project-card"
                    role="button"
                    tabindex="0"
                    @click="openProject(project)"
                    @keydown.enter.prevent="openProject(project)"
                    @keydown.space.prevent="openProject(project)"
                  >
                    <AzrielProjectPreview :project="project" :alter="isAlter" />

                    <div class="az-project-body">
                      <div class="az-project-meta">
                        <span class="az-cat-pill">{{ project.category }}</span>
                        <span v-if="project.period" class="az-year">{{ project.period }}</span>
                      </div>

                      <h3 class="az-project-title">{{ project.title }}</h3>
                      <p v-if="project.subtitle" class="az-project-sub">{{ project.subtitle }}</p>
                      <p class="az-project-desc">{{ project.summary }}</p>

                      <div v-if="project.techStack.length" class="az-project-tags">
                        <span
                          v-for="tech in project.techStack.slice(0, 4)"
                          :key="tech"
                          class="az-mini-tag"
                        >
                          {{ tech }}
                        </span>
                      </div>

                      <span class="az-project-cta">View Details →</span>
                    </div>
                  </article>
                </TransitionGroup>
              </template>
              <div v-else class="az-empty-card">
                <p>Belum ada data proyek di database.</p>
              </div>
            </div>
          </section>

          <!-- 7. Experience (experiences dari database) -->
          <section id="experience" class="az-section az-reveal" aria-labelledby="az-exp-heading">
            <div class="az-container">
              <div class="az-section-head">
                <span class="az-eyebrow">Journey</span>
                <h2 id="az-exp-heading" class="az-h2">
                  My <span class="az-serif">Experience</span>
                </h2>
                <p class="az-lead">
                  Hands-on roles spanning government data analytics, student organization leadership, and university teaching assistance.
                </p>
              </div>

              <div v-if="experiences.length" class="az-exp-list">
                <article
                  v-for="exp in experiences"
                  :key="exp.id"
                  class="az-exp-card"
                  role="button"
                  tabindex="0"
                  @click="openExperience(exp)"
                  @keydown.enter.prevent="openExperience(exp)"
                  @keydown.space.prevent="openExperience(exp)"
                >
                  <div class="az-exp-head">
                    <div>
                      <h3 class="az-exp-role">{{ exp.role }}</h3>
                      <p class="az-exp-org">{{ exp.organization }}</p>
                    </div>
                    <div class="az-exp-right">
                      <span v-if="exp.period" class="az-exp-period">{{ exp.period }}</span>
                      <span v-if="exp.type" class="az-exp-type">{{ exp.type }}</span>
                    </div>
                  </div>

                  <p v-if="exp.description" class="az-exp-desc">{{ exp.description }}</p>

                  <ul v-if="exp.responsibilities?.length" class="az-exp-bullets">
                    <li v-for="(item, idx) in exp.responsibilities.slice(0, 3)" :key="idx">
                      {{ item }}
                    </li>
                  </ul>

                  <div class="az-exp-footer">
                    <div v-if="exp.tags?.length" class="az-project-tags" style="margin-top: 0">
                      <span v-for="tag in exp.tags.slice(0, 4)" :key="tag" class="az-mini-tag">
                        {{ tag }}
                      </span>
                    </div>
                    <span class="az-exp-cta">Read Full Role →</span>
                  </div>
                </article>
              </div>
              <div v-else class="az-empty-card">
                <p>Belum ada data pengalaman di database.</p>
              </div>
            </div>
          </section>

          <!-- 8. Getting to Know Me -->
          <section id="about" class="az-section az-reveal" aria-labelledby="az-about-heading">
            <div class="az-container">
              <div class="az-about-grid">
                <div class="az-about-photo-card">
                  <AzrielPortrait
                    :src="profile.photo"
                    :alt-src="azrielDesign.aboutPhotoAltSrc"
                    :fallback-src="azrielDesign.aboutPhoto"
                    :alt="azrielDesign.aboutPhotoAlt"
                    :alter-alt="azrielDesign.heroPhotoAlterAlt"
                    :show-alter="showAlterPhoto"
                    variant="about"
                  />
                </div>

                <div class="az-about-copy">
                  <span class="az-eyebrow">About</span>
                  <h2 id="az-about-heading" class="az-h2">
                    Getting to Know <span class="az-serif">Me</span>
                  </h2>

                  <p v-for="(para, idx) in profile.aboutParagraphs" :key="idx">
                    {{ para }}
                  </p>

                  <div v-if="highlights.length" class="az-fact-grid">
                    <div
                      v-for="fact in highlights"
                      :key="fact.label"
                      class="az-fact-card"
                    >
                      <span class="az-fact-label">{{ fact.label }}</span>
                      <span class="az-fact-val">{{ fact.value }}</span>
                    </div>
                  </div>

                  <div v-if="softSkills.length" class="az-soft-skills" aria-label="Soft skills">
                    <span
                      v-for="skill in softSkills"
                      :key="skill.id || skill.name"
                      class="az-soft-pill"
                    >
                      {{ skill.name }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- 9. CTA -->
          <section id="contact" class="az-section az-reveal" aria-labelledby="az-cta-heading">
            <div class="az-container">
              <div class="az-cta-card">
                <span class="az-eyebrow">Get in Touch</span>
                <h2 id="az-cta-heading" class="az-cta-title">
                  Let's Build Something <span class="az-serif">Great</span>
                </h2>
                <p class="az-cta-sub">
                  Open to internship, collaboration, data analysis, and system development opportunities based in Jakarta or remote.
                </p>

                <div v-if="emailLink || profileLinks.length" class="az-cta-actions">
                  <a
                    v-if="emailLink"
                    :href="emailLink.url"
                    class="az-btn az-btn--primary"
                  >
                    {{ profile.email || 'Email Me' }}
                  </a>
                  <a
                    v-for="link in profileLinks"
                    :key="link.key"
                    :href="link.url"
                    target="_blank"
                    rel="noreferrer"
                    class="az-btn az-btn--outline"
                  >
                    {{ connectionLabel(link) }}
                  </a>
                </div>
              </div>
            </div>
          </section>
        </template>
      </main>

      <!-- Footer -->
      <footer class="az-footer">
        <div class="az-container">
          <div class="az-footer-inner">
            <span>© {{ currentYear }} {{ profile.name }}. All rights reserved.</span>
            <div class="az-footer-links">
              <a v-if="emailLink" :href="emailLink.url">Email</a>
              <a
                v-for="link in profileLinks"
                :key="link.key"
                :href="link.url"
                target="_blank"
                rel="noreferrer"
              >
                {{ link.label }}
              </a>
              <RouterLink to="/">← Kembali ke Tim</RouterLink>
            </div>
          </div>
        </div>
      </footer>
    </div>

    <!-- Scoped Detail Modals -->
    <AzrielProjectModal :project="selectedProject" :alter="isAlter" @close="closeProject" />
    <AzrielExperienceModal :experience="selectedExperience" :alter="isAlter" @close="closeExperience" />
  </div>
</template>
