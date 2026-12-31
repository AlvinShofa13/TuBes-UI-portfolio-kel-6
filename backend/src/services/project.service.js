/**
 * Project service: CRUD project yang terhubung ke satu atau beberapa anggota
 * (azriel/alif/ismi/dito/alvin). `owner` tetap menjadi pemilik utama,
 * sedangkan daftar kolaborator disimpan di tabel project_members.
 */
const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const { VALID_OWNERS } = require('../constants/members');

const MAX_IMAGES = 5;

const SELECT_FIELDS = `
  id, owner, slug, title, category, period, role, summary, background, objective,
  features, tech_stack, contribution, visual_label, image_url, images, repo_url, demo_url,
  created_at, updated_at
`.trim();

function normalizeOwner(raw) {
  const owner = String(raw || '').trim().toLowerCase();
  if (!VALID_OWNERS.includes(owner)) {
    throw new ApiError(400, `Owner harus salah satu dari: ${VALID_OWNERS.join(', ')}`);
  }
  return owner;
}

function normalizeOwners(data = {}) {
  const rawList = [];
  if (Array.isArray(data.owners)) rawList.push(...data.owners);
  else if (typeof data.owners === 'string' && data.owners.trim()) {
    rawList.push(...data.owners.split(','));
  }
  if (data.owner !== undefined && data.owner !== null && data.owner !== '') {
    rawList.push(data.owner);
  }

  const owners = [];
  for (const raw of rawList) {
    const owner = normalizeOwner(raw);
    if (!owners.includes(owner)) owners.push(owner);
  }
  if (!owners.length) {
    throw new ApiError(400, `Minimal pilih satu anggota: ${VALID_OWNERS.join(', ')}`);
  }

  // Pemilik utama adalah `owner` yang dikirim (jika valid & terpilih), selain itu anggota pertama.
  const requestedPrimary = data.owner ? String(data.owner).trim().toLowerCase() : '';
  const primary = VALID_OWNERS.includes(requestedPrimary) && owners.includes(requestedPrimary)
    ? requestedPrimary
    : owners[0];

  return { primary, owners };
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

function normalizeImages(value) {
  let rawList;
  if (Array.isArray(value)) rawList = value;
  else if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) rawList = [];
    else if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        rawList = Array.isArray(parsed) ? parsed : [];
      } catch {
        rawList = [trimmed];
      }
    } else {
      rawList = [trimmed];
    }
  } else {
    rawList = [];
  }

  const images = [];
  for (const item of rawList) {
    const url = typeof item === 'string' ? item.trim() : String(item?.url || item?.src || '').trim();
    if (url && !images.includes(url)) images.push(url);
  }

  if (images.length > MAX_IMAGES) {
    throw new ApiError(400, `Maksimal ${MAX_IMAGES} foto per project`);
  }
  return images;
}

function rowImages(row) {
  const parsed = normalizeImages(row.images);
  if (parsed.length) return parsed;
  return normalizeImages(row.image_url || '');
}

function mapProject(row) {
  const images = rowImages(row);
  return {
    id: row.id,
    owner: row.owner,
    owners: [row.owner],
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
    imageUrl: images[0] || row.image_url || '',
    images,
    repoUrl: row.repo_url || '',
    demoUrl: row.demo_url || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function loadOwnerMap(ids) {
  if (!ids.length) return new Map();
  const [rows] = await pool.query(
    `SELECT project_id, owner FROM project_members WHERE project_id IN (?)`,
    [ids]
  );
  const map = new Map();
  for (const row of rows) {
    if (!map.has(row.project_id)) map.set(row.project_id, []);
    map.get(row.project_id).push(row.owner);
  }
  return map;
}

function sortOwners(owners, primary) {
  const unique = [...new Set(owners)];
  if (primary && unique.includes(primary)) {
    return [primary, ...unique.filter((owner) => owner !== primary)];
  }
  return unique;
}

async function hydrate(rows) {
  if (!rows.length) return [];
  const ownerMap = await loadOwnerMap(rows.map((row) => row.id));
  return rows.map((row) => {
    const project = mapProject(row);
    const joined = ownerMap.get(row.id) || [];
    project.owners = sortOwners([[row.owner], joined].flat(), row.owner);
    return project;
  });
}

async function replaceOwners(connection, projectId, owners) {
  await connection.query('DELETE FROM project_members WHERE project_id = ?', [projectId]);
  if (!owners.length) return;
  const values = owners.map((owner) => [projectId, owner]);
  await connection.query('INSERT INTO project_members (project_id, owner) VALUES ?', [values]);
}

exports.findAll = async ({ owner } = {}) => {
  if (owner) {
    const validOwner = normalizeOwner(owner);
    const [rows] = await pool.query(
      `SELECT DISTINCT ${SELECT_FIELDS.split(',').map((f) => `p.${f.trim()}`).join(', ')}
       FROM projects p
       LEFT JOIN project_members pm ON pm.project_id = p.id
       WHERE p.owner = ? OR pm.owner = ?
       ORDER BY p.created_at DESC, p.id DESC`,
      [validOwner, validOwner]
    );
    return hydrate(rows);
  }

  const [rows] = await pool.query(
    `SELECT ${SELECT_FIELDS} FROM projects ORDER BY created_at DESC, id DESC`
  );
  return hydrate(rows);
};

exports.findById = async (id) => {
  const [rows] = await pool.query(
    `SELECT ${SELECT_FIELDS} FROM projects WHERE id = ? LIMIT 1`,
    [id]
  );
  if (!rows[0]) {
    throw new ApiError(404, 'Project tidak ditemukan');
  }
  const [project] = await hydrate(rows);
  return project;
};

exports.findByOwnerAndSlug = async (rawOwner, projectSlug) => {
  const owner = normalizeOwner(rawOwner);
  const [rows] = await pool.query(
    `SELECT DISTINCT ${SELECT_FIELDS.split(',').map((f) => `p.${f.trim()}`).join(', ')}
     FROM projects p
     LEFT JOIN project_members pm ON pm.project_id = p.id
     WHERE p.slug = ? AND (p.owner = ? OR pm.owner = ?)
     LIMIT 1`,
    [projectSlug, owner, owner]
  );
  if (!rows[0]) {
    throw new ApiError(404, 'Project tidak ditemukan');
  }
  const [project] = await hydrate(rows);
  return project;
};

exports.create = async (data) => {
  const { primary: owner, owners } = normalizeOwners(data);
  const title = String(data.title || '').trim();
  const category = String(data.category || '').trim();
  const summary = String(data.summary || '').trim();

  if (!title || !category || !summary) {
    throw new ApiError(400, 'Judul, kategori, dan ringkasan project wajib diisi');
  }

  const slug = slugify(data.slug || title);

  let images;
  if (data.images !== undefined) images = normalizeImages(data.images);
  else if (data.imageUrl !== undefined) images = normalizeImages([data.imageUrl]);
  else images = [];

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.query(
      `INSERT INTO projects
       (owner, slug, title, category, period, role, summary, background, objective,
        features, tech_stack, contribution, visual_label, image_url, images, repo_url, demo_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
        images[0] || '',
        JSON.stringify(images),
        (data.repoUrl || '').trim(),
        (data.demoUrl || '').trim(),
      ]
    );
    await replaceOwners(connection, result.insertId, owners);
    await connection.commit();
    return exports.findById(result.insertId);
  } catch (err) {
    await connection.rollback();
    if (err.code === 'ER_DUP_ENTRY') {
      throw new ApiError(409, 'Project dengan slug tersebut sudah ada untuk anggota ini');
    }
    throw err;
  } finally {
    connection.release();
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

  const existingOwners = (await loadOwnerMap([id])).get(id) || [];
  const existingOwnerList = sortOwners([[existing.owner], existingOwners].flat(), existing.owner);
  const ownerProvided = data.owner !== undefined || data.owners !== undefined;
  const normalized = ownerProvided
    ? normalizeOwners({
        owner: data.owner !== undefined ? data.owner : existing.owner,
        owners: data.owners !== undefined ? data.owners : existingOwnerList,
      })
    : { primary: existing.owner, owners: existingOwnerList };
  const owner = normalized.primary;
  const owners = normalized.owners;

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

  let images;
  if (data.images !== undefined) images = normalizeImages(data.images);
  else if (data.imageUrl !== undefined) images = normalizeImages([data.imageUrl]);
  else images = rowImages(existing);

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.query(
      `UPDATE projects
       SET owner = ?, slug = ?, title = ?, category = ?, period = ?, role = ?, summary = ?,
           background = ?, objective = ?, features = ?, tech_stack = ?, contribution = ?,
           visual_label = ?, image_url = ?, images = ?, repo_url = ?, demo_url = ?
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
        images[0] || '',
        JSON.stringify(images),
        data.repoUrl !== undefined ? String(data.repoUrl).trim() : existing.repo_url,
        data.demoUrl !== undefined ? String(data.demoUrl).trim() : existing.demo_url,
        id,
      ]
    );
    await replaceOwners(connection, id, owners);
    await connection.commit();
    return exports.findById(id);
  } catch (err) {
    await connection.rollback();
    if (err.code === 'ER_DUP_ENTRY') {
      throw new ApiError(409, 'Project dengan slug tersebut sudah ada untuk anggota ini');
    }
    throw err;
  } finally {
    connection.release();
  }
};

exports.remove = async (id) => {
  const [result] = await pool.query('DELETE FROM projects WHERE id = ?', [id]);
  if (result.affectedRows === 0) {
    throw new ApiError(404, 'Project tidak ditemukan');
  }
};
