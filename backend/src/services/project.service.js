/**
 * Project service: CRUD project yang terhubung langsung ke owner (azriel/alif/ismi/dito/alvin)
 * dengan struktur field selaras dengan dito-projects.json.
 */
const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const { VALID_OWNERS } = require('../constants/members');

const SELECT_FIELDS = `
  id, owner, slug, title, category, period, role, summary, background, objective,
  features, tech_stack, contribution, visual_label, image_url, repo_url, demo_url,
  created_at, updated_at
`.trim();

function normalizeOwner(raw) {
  const owner = String(raw || '').trim().toLowerCase();
  if (!VALID_OWNERS.includes(owner)) {
    throw new ApiError(400, `Owner harus salah satu dari: ${VALID_OWNERS.join(', ')}`);
  }
  return owner;
}

function slugify(text) {
  const slug = String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  if (!slug) {
    throw new ApiError(400, 'Judul atau slug project tidak valid');
  }
  return slug;
}

function toArray(value) {
  if (Array.isArray(value)) {
    return value.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed.map((s) => String(s).trim()).filter(Boolean) : [];
      } catch {
        return [];
      }
    }
    return trimmed.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

function mapProject(row) {
  return {
    id: row.id,
    owner: row.owner,
    slug: row.slug,
    title: row.title,
    category: row.category,
    period: row.period || '',
    role: row.role || '',
    summary: row.summary || '',
    background: row.background || '',
    objective: row.objective || '',
    features: toArray(row.features),
    techStack: toArray(row.tech_stack),
    contribution: row.contribution || '',
    visualLabel: row.visual_label || '',
    imageUrl: row.image_url || '',
    repoUrl: row.repo_url || '',
    demoUrl: row.demo_url || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

exports.findAll = async ({ owner } = {}) => {
  if (owner) {
    const validOwner = normalizeOwner(owner);
    const [rows] = await pool.query(
      `SELECT ${SELECT_FIELDS} FROM projects WHERE owner = ? ORDER BY created_at DESC, id DESC`,
      [validOwner]
    );
    return rows.map(mapProject);
  }

  const [rows] = await pool.query(
    `SELECT ${SELECT_FIELDS} FROM projects ORDER BY created_at DESC, id DESC`
  );
  return rows.map(mapProject);
};

exports.findById = async (id) => {
  const [rows] = await pool.query(
    `SELECT ${SELECT_FIELDS} FROM projects WHERE id = ? LIMIT 1`,
    [id]
  );
  if (!rows[0]) {
    throw new ApiError(404, 'Project tidak ditemukan');
  }
  return mapProject(rows[0]);
};

exports.findByOwnerAndSlug = async (rawOwner, projectSlug) => {
  const owner = normalizeOwner(rawOwner);
  const [rows] = await pool.query(
    `SELECT ${SELECT_FIELDS} FROM projects WHERE owner = ? AND slug = ? LIMIT 1`,
    [owner, projectSlug]
  );
  if (!rows[0]) {
    throw new ApiError(404, 'Project tidak ditemukan');
  }
  return mapProject(rows[0]);
};

exports.create = async (data) => {
  const owner = normalizeOwner(data.owner);
  const title = String(data.title || '').trim();
  const category = String(data.category || '').trim();
  const summary = String(data.summary || '').trim();

  if (!title || !category || !summary) {
    throw new ApiError(400, 'Judul, kategori, dan ringkasan project wajib diisi');
  }

  const slug = slugify(data.slug || title);

  try {
    const [result] = await pool.query(
      `INSERT INTO projects
       (owner, slug, title, category, period, role, summary, background, objective,
        features, tech_stack, contribution, visual_label, image_url, repo_url, demo_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        owner,
        slug,
        title,
        category,
        (data.period || '').trim(),
        (data.role || '').trim(),
        summary,
        (data.background || '').trim(),
        (data.objective || '').trim(),
        JSON.stringify(toArray(data.features)),
        JSON.stringify(toArray(data.techStack)),
        (data.contribution || '').trim(),
        (data.visualLabel || '').trim(),
        (data.imageUrl || '').trim(),
        (data.repoUrl || '').trim(),
        (data.demoUrl || '').trim(),
      ]
    );
    return exports.findById(result.insertId);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new ApiError(409, 'Project dengan slug tersebut sudah ada untuk anggota ini');
    }
    throw err;
  }
};

exports.update = async (id, data) => {
  const [rows] = await pool.query(
    `SELECT ${SELECT_FIELDS} FROM projects WHERE id = ? LIMIT 1`,
    [id]
  );
  const existing = rows[0];
  if (!existing) {
    throw new ApiError(404, 'Project tidak ditemukan');
  }

  const owner = data.owner !== undefined ? normalizeOwner(data.owner) : existing.owner;
  const title = data.title !== undefined ? String(data.title).trim() : existing.title;
  const category = data.category !== undefined ? String(data.category).trim() : existing.category;
  const summary = data.summary !== undefined ? String(data.summary).trim() : existing.summary;

  if (!title || !category || !summary) {
    throw new ApiError(400, 'Judul, kategori, dan ringkasan project tidak boleh kosong');
  }

  const slug = data.slug !== undefined
    ? slugify(data.slug)
    : data.title !== undefined
      ? slugify(title)
      : existing.slug;

  const features = data.features !== undefined
    ? JSON.stringify(toArray(data.features))
    : existing.features;

  const techStack = data.techStack !== undefined
    ? JSON.stringify(toArray(data.techStack))
    : existing.tech_stack;

  try {
    await pool.query(
      `UPDATE projects
       SET owner = ?, slug = ?, title = ?, category = ?, period = ?, role = ?, summary = ?,
           background = ?, objective = ?, features = ?, tech_stack = ?, contribution = ?,
           visual_label = ?, image_url = ?, repo_url = ?, demo_url = ?
       WHERE id = ?`,
      [
        owner,
        slug,
        title,
        category,
        data.period !== undefined ? String(data.period).trim() : existing.period,
        data.role !== undefined ? String(data.role).trim() : existing.role,
        summary,
        data.background !== undefined ? String(data.background).trim() : existing.background,
        data.objective !== undefined ? String(data.objective).trim() : existing.objective,
        features,
        techStack,
        data.contribution !== undefined ? String(data.contribution).trim() : existing.contribution,
        data.visualLabel !== undefined ? String(data.visualLabel).trim() : existing.visual_label,
        data.imageUrl !== undefined ? String(data.imageUrl).trim() : existing.image_url,
        data.repoUrl !== undefined ? String(data.repoUrl).trim() : existing.repo_url,
        data.demoUrl !== undefined ? String(data.demoUrl).trim() : existing.demo_url,
        id,
      ]
    );
    return exports.findById(id);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new ApiError(409, 'Project dengan slug tersebut sudah ada untuk anggota ini');
    }
    throw err;
  }
};

exports.remove = async (id) => {
  const [result] = await pool.query('DELETE FROM projects WHERE id = ?', [id]);
  if (result.affectedRows === 0) {
    throw new ApiError(404, 'Project tidak ditemukan');
  }
};
