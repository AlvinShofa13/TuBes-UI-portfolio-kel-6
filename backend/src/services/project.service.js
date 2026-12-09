/**
 * Project service: CRUD project yang terhubung langsung ke owner (azriel/alif/ismi/dito/alvin).
 */
const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const { VALID_OWNERS } = require('../constants/members');

const SELECT_FIELDS =
  'id, owner, slug, title, description, thumbnail_url, repo_url, demo_url, tech_stack, created_at, updated_at';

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

function normalizeTechStack(value) {
  if (Array.isArray(value)) {
    return value.map((s) => String(s).trim()).filter(Boolean).join(',');
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .join(',');
  }
  return null;
}

function mapProject(row) {
  return {
    id: row.id,
    owner: row.owner,
    slug: row.slug,
    title: row.title,
    description: row.description,
    thumbnailUrl: row.thumbnail_url,
    repoUrl: row.repo_url,
    demoUrl: row.demo_url,
    techStack: row.tech_stack
      ? row.tech_stack.split(',').map((s) => s.trim()).filter(Boolean)
      : [],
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
  if (!title) {
    throw new ApiError(400, 'Judul project wajib diisi');
  }

  const slug = slugify(data.slug || title);

  try {
    const [result] = await pool.query(
      `INSERT INTO projects (owner, slug, title, description, thumbnail_url, repo_url, demo_url, tech_stack)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        owner,
        slug,
        title,
        data.description ?? null,
        data.thumbnailUrl ?? null,
        data.repoUrl ?? null,
        data.demoUrl ?? null,
        normalizeTechStack(data.techStack),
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
  if (!title) {
    throw new ApiError(400, 'Judul project tidak boleh kosong');
  }

  const slug = data.slug !== undefined
    ? slugify(data.slug)
    : data.title !== undefined
      ? slugify(title)
      : existing.slug;

  const techStack = data.techStack !== undefined
    ? normalizeTechStack(data.techStack)
    : existing.tech_stack;

  try {
    await pool.query(
      `UPDATE projects
       SET owner = ?, slug = ?, title = ?, description = ?, thumbnail_url = ?, repo_url = ?, demo_url = ?, tech_stack = ?
       WHERE id = ?`,
      [
        owner,
        slug,
        title,
        data.description !== undefined ? data.description : existing.description,
        data.thumbnailUrl !== undefined ? data.thumbnailUrl : existing.thumbnail_url,
        data.repoUrl !== undefined ? data.repoUrl : existing.repo_url,
        data.demoUrl !== undefined ? data.demoUrl : existing.demo_url,
        techStack,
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
