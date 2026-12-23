const fs = require('fs/promises');
const path = require('path');
const router = require('express').Router();
const ApiError = require('../utils/ApiError');
const auth = require('../middlewares/auth.middleware');
const projectService = require('../services/project.service');

const MESSAGES_PATH = path.join(__dirname, '../../database/dito-messages.json');

async function readMessages() {
  try {
    const raw = await fs.readFile(MESSAGES_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeMessages(messages) {
  await fs.writeFile(MESSAGES_PATH, JSON.stringify(messages, null, 2), 'utf-8');
}

router.get('/projects', async (req, res, next) => {
  try {
    let projects = await projectService.findAll({ owner: 'dito' });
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
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new ApiError(400, 'ID proyek tidak valid');
    }

    const project = await projectService.findById(id);
    if (!(project.owners || [project.owner]).includes('dito')) {
      throw new ApiError(404, 'Proyek tidak ditemukan');
    }

    res.json({ data: project });
  } catch (err) {
    next(err);
  }
});

router.post('/projects', auth, async (req, res, next) => {
  try {
    const newProject = await projectService.create({ ...(req.body || {}), owner: 'dito' });
    res.status(201).json({ data: newProject });
  } catch (err) {
    next(err);
  }
});

router.put('/projects/:id', auth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new ApiError(400, 'ID proyek tidak valid');
    }

    const existing = await projectService.findById(id);
    if (!(existing.owners || [existing.owner]).includes('dito')) {
      throw new ApiError(404, 'Proyek tidak ditemukan');
    }

    const updated = await projectService.update(id, { ...(req.body || {}), owner: 'dito' });
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/projects/:id', auth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new ApiError(400, 'ID proyek tidak valid');
    }

    const existing = await projectService.findById(id);
    if (!(existing.owners || [existing.owner]).includes('dito')) {
      throw new ApiError(404, 'Proyek tidak ditemukan');
    }

    await projectService.remove(id);
    res.json({ data: existing });
  } catch (err) {
    next(err);
  }
});

router.get('/messages', auth, async (req, res, next) => {
  try {
    const messages = await readMessages();
    res.json({ data: messages });
  } catch (err) {
    next(err);
  }
});

router.post('/messages', async (req, res, next) => {
  try {
    const name = String(req.body.name ?? '').trim();
    const email = String(req.body.email ?? '').trim();
    const subject = String(req.body.subject ?? '').trim();
    const message = String(req.body.message ?? '').trim();

    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || subject.length < 3 || message.length < 10) {
      throw new ApiError(400, 'Data pesan belum lengkap atau format email tidak valid');
    }

    const messages = await readMessages();
    const nextId = messages.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;

    const newMessage = {
      id: nextId,
      name,
      email,
      subject,
      message,
      read: false,
      createdAt: new Date().toISOString(),
    };

    messages.unshift(newMessage);
    await writeMessages(messages);

    res.status(201).json({ data: newMessage });
  } catch (err) {
    next(err);
  }
});

router.patch('/messages/:id/read', auth, async (req, res, next) => {
  try {
    const messages = await readMessages();
    const index = messages.findIndex((m) => String(m.id) === String(req.params.id));

    if (index === -1) {
      throw new ApiError(404, 'Pesan tidak ditemukan');
    }

    messages[index] = {
      ...messages[index],
      read: req.body.read !== undefined ? Boolean(req.body.read) : true,
    };

    await writeMessages(messages);
    res.json({ data: messages[index] });
  } catch (err) {
    next(err);
  }
});

router.delete('/messages/:id', auth, async (req, res, next) => {
  try {
    const messages = await readMessages();
    const index = messages.findIndex((m) => String(m.id) === String(req.params.id));

    if (index === -1) {
      throw new ApiError(404, 'Pesan tidak ditemukan');
    }

    const [removed] = messages.splice(index, 1);
    await writeMessages(messages);

    res.json({ data: removed });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
