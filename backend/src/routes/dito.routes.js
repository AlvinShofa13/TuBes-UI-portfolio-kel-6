const fs = require('fs/promises');
const path = require('path');
const router = require('express').Router();
const ApiError = require('../utils/ApiError');

const DATA_PATH = path.join(__dirname, '../../database/dito-projects.json');

async function readProjects() {
  const raw = await fs.readFile(DATA_PATH, 'utf-8');
  return JSON.parse(raw);
}

async function writeProjects(projects) {
  await fs.writeFile(DATA_PATH, JSON.stringify(projects, null, 2), 'utf-8');
}

function normalizeProjectPayload(body, existing = {}) {
  const title = (body.title ?? existing.title ?? '').trim();
  const category = (body.category ?? existing.category ?? '').trim();
  const summary = (body.summary ?? existing.summary ?? '').trim();

  if (!title || !category || !summary) {
    throw new ApiError(400, 'Judul, kategori, dan ringkasan proyek wajib diisi');
  }

  const parseList = (val, fallback = []) => {
    if (Array.isArray(val)) return val.map((item) => String(item).trim()).filter(Boolean);
    if (typeof val === 'string') return val.split(',').map((item) => item.trim()).filter(Boolean);
    return fallback;
  };

  return {
    title,
    category,
    period: (body.period ?? existing.period ?? '').trim(),
    role: (body.role ?? existing.role ?? '').trim(),
    summary,
    background: (body.background ?? existing.background ?? '').trim(),
    objective: (body.objective ?? existing.objective ?? '').trim(),
    features: parseList(body.features, existing.features || []),
    techStack: parseList(body.techStack, existing.techStack || []),
    contribution: (body.contribution ?? existing.contribution ?? '').trim(),
    visualLabel: (body.visualLabel ?? existing.visualLabel ?? 'Dokumentasi Visual Proyek').trim(),
    imageUrl: (body.imageUrl ?? existing.imageUrl ?? '').trim(),
    repoUrl: (body.repoUrl ?? existing.repoUrl ?? '').trim(),
    demoUrl: (body.demoUrl ?? existing.demoUrl ?? '').trim(),
  };
}

router.get('/projects', async (req, res, next) => {
  try {
    let projects = await readProjects();
    const { search, category } = req.query;

    if (category && category !== 'Semua') {
      projects = projects.filter((p) => p.category.toLowerCase() === String(category).toLowerCase());
    }

    if (search) {
      const q = String(search).toLowerCase().trim();
      projects = projects.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          p.techStack.some((t) => t.toLowerCase().includes(q))
      );
    }

    res.json({ data: projects });
  } catch (err) {
    next(err);
  }
});

router.get('/projects/:id', async (req, res, next) => {
  try {
    const projects = await readProjects();
    const project = projects.find((p) => String(p.id) === String(req.params.id));

    if (!project) {
      throw new ApiError(404, 'Proyek tidak ditemukan');
    }

    res.json({ data: project });
  } catch (err) {
    next(err);
  }
});

router.post('/projects', async (req, res, next) => {
  try {
    const projects = await readProjects();
    const payload = normalizeProjectPayload(req.body);
    const nextId = projects.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1;

    const newProject = { id: nextId, ...payload };
    projects.unshift(newProject);
    await writeProjects(projects);

    res.status(201).json({ data: newProject });
  } catch (err) {
    next(err);
  }
});

router.put('/projects/:id', async (req, res, next) => {
  try {
    const projects = await readProjects();
    const index = projects.findIndex((p) => String(p.id) === String(req.params.id));

    if (index === -1) {
      throw new ApiError(404, 'Proyek tidak ditemukan');
    }

    const updated = {
      id: projects[index].id,
      ...normalizeProjectPayload(req.body, projects[index]),
    };

    projects[index] = updated;
    await writeProjects(projects);

    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/projects/:id', async (req, res, next) => {
  try {
    const projects = await readProjects();
    const index = projects.findIndex((p) => String(p.id) === String(req.params.id));

    if (index === -1) {
      throw new ApiError(404, 'Proyek tidak ditemukan');
    }

    const [removed] = projects.splice(index, 1);
    await writeProjects(projects);

    res.json({ data: removed });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
