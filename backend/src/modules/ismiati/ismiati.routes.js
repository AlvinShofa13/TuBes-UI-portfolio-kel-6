const router = require('express').Router();
const data = require('./ismiati.data.json');
const projectService = require('../../services/project.service');

function mapToIsmiatiProject(p) {
  const objectives = p.objective
    ? p.objective.split('\n').map((s) => s.trim()).filter(Boolean)
    : [];

  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    period: p.period || '',
    category: p.category,
    summary: p.summary,
    background: p.background || '',
    objectives,
    deliverables: p.features || [],
    methodsAndTools: p.techStack || [],
    visualPreview: {
      label: p.visualLabel || p.title,
      caption: p.summary,
      accent: '#0F4C5C',
    },
    contribution: p.contribution || '',
    imageUrl: p.imageUrl || '',
    repoUrl: p.repoUrl || '',
    demoUrl: p.demoUrl || '',
  };
}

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

router.get('/profile', async (req, res, next) => {
  try {
    if (await applyDemoOptions(req, res)) return;
    res.json({ data: data.profile });
  } catch (err) {
    next(err);
  }
});

router.get('/projects', async (req, res, next) => {
  try {
    if (await applyDemoOptions(req, res)) return;

    const allProjects = (await projectService.findAll({ owner: 'ismi' })).map(mapToIsmiatiProject);
    const q = String(req.query.q || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim();

    let items = allProjects;

    if (category && category !== 'Semua') {
      items = items.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }

    if (q) {
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.methodsAndTools.some((m) => m.toLowerCase().includes(q))
      );
    }

    const categories = ['Semua', ...new Set(allProjects.map((p) => p.category))];

    res.json({
      data: {
        items,
        total: allProjects.length,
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

    const allProjects = (await projectService.findAll({ owner: 'ismi' })).map(mapToIsmiatiProject);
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
