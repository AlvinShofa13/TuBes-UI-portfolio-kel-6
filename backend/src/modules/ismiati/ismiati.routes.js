const router = require('express').Router();
const data = require('./ismiati.data.json');
const projectService = require('../../services/project.service');
const memberService = require('../../services/member.service');

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function applyDemoOptions(req, res) {
  const delay = Math.min(Math.max(Number(req.query.delay) || 0, 0), 3000);
  if (delay > 0) await wait(delay);

  if (req.query.simulateError === '1' || req.query.simulateError === 'true') {
    res.status(503).json({ message: 'Simulasi gangguan koneksi ke server API.' });
    return true;
  }
  return false;
}

/**
 * Proyek Ismiati dibaca dari database (tabel projects, owner = ismi)
 * lalu dipetakan ke bentuk data yang dipakai komponen UI Ismiati.
 */
function mapProject(project) {
  return {
    id: project.id,
    owner: project.owner,
    slug: project.slug,
    title: project.title,
    period: project.period,
    category: project.category,
    summary: project.summary,
    background: project.background,
    objectives: project.objective
      ? project.objective.split('\n').map((item) => item.trim()).filter(Boolean)
      : [],
    owners: project.owners || [project.owner],
    deliverables: project.features || [],
    methodsAndTools: project.techStack || [],
    images: project.images || (project.imageUrl ? [project.imageUrl] : []),
    visualPreview: {
      label: project.visualLabel || project.title,
      caption: project.summary,
      accent: '#0F4C5C',
      image: project.imageUrl || '',
    },
    contribution: project.contribution,
    role: project.role,
    repoUrl: project.repoUrl,
    demoUrl: project.demoUrl,
  };
}

router.get('/profile', async (req, res, next) => {
  try {
    if (await applyDemoOptions(req, res)) return;
    // Experiences & skills diambil dari database lewat /api/experiences & /api/skills.
    const { experiences, skills, ...profile } = data.profile;
    const photoOverride = await memberService.getPhotoOverride('ismi');
    res.json({ data: { ...profile, photo: photoOverride || profile.photo } });
  } catch (err) {
    next(err);
  }
});

router.get('/projects', async (req, res, next) => {
  try {
    if (await applyDemoOptions(req, res)) return;

    const q = String(req.query.q || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim();

    const allProjects = await projectService.findAll({ owner: 'ismi' });
    const mapped = allProjects.map(mapProject);

    let items = mapped;
    if (category && category !== 'Semua') {
      items = items.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }

    if (q) {
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.methodsAndTools || []).some((m) => m.toLowerCase().includes(q))
      );
    }

    const categories = ['Semua', ...new Set(mapped.map((p) => p.category).filter(Boolean))];

    res.json({
      data: {
        items,
        total: mapped.length,
        filteredTotal: items.length,
        categories,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/projects/:slug', async (req, res, next) => {
  try {
    if (await applyDemoOptions(req, res)) return;

    const allProjects = (await projectService.findAll({ owner: 'ismi' })).map(mapProject);
    const idx = allProjects.findIndex((p) => p.slug === req.params.slug);
    if (idx === -1) {
      return res.status(404).json({ message: 'Proyek tidak ditemukan' });
    }

    const project = allProjects[idx];
    const prev = idx > 0 ? allProjects[idx - 1] : null;
    const nextProject = idx < allProjects.length - 1 ? allProjects[idx + 1] : null;

    res.json({
      data: {
        project,
        prev: prev ? { slug: prev.slug, title: prev.title } : null,
        next: nextProject ? { slug: nextProject.slug, title: nextProject.title } : null,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/contact', async (req, res, next) => {
  try {
    if (await applyDemoOptions(req, res)) return;

    const { name, email, subject, message } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Nama wajib diisi.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ message: 'Format email tidak valid.' });
    }
    if (!message || String(message).trim().length < 10) {
      return res.status(400).json({ message: 'Pesan minimal 10 karakter.' });
    }

    res.status(201).json({
      data: {
        id: `msg_${Date.now()}`,
        name: String(name).trim(),
        email: String(email).trim(),
        subject: String(subject || '').trim() || 'Pesan Portofolio',
        receivedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
