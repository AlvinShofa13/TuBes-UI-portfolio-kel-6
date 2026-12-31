/**
 * Experience service: CRUD pengalaman kerja/organisasi per anggota.
 * Data disimpan di tabel `experiences` dan dipakai oleh semua halaman portofolio.
 */
const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const { VALID_OWNERS } = require('../constants/members');

const SELECT_FIELDS = `
  id, owner, role, organization, location, period, type, description,
  responsibilities, tags, evidence_images, current, sort_order,
  created_at, updated_at
`.trim();

function normalizeOwner(raw) {
  const owner = String(raw || '').trim().toLowerCase();
  if (!VALID_OWNERS.includes(owner)) {
    throw new ApiError(400, `Owner harus salah satu dari: ${VALID_OWNERS.join(', ')}`);
  }
  return owner;
}

function normalizeText(value, fallback = '') {
  if (value === undefined || value === null) return fallback;
  return String(value).trim();
}

function parseStoredArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string') return [];
  const trimmed = value.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return trimmed
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);
}

function toStringArray(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed)
          ? parsed.map((item) => String(item).trim()).filter(Boolean)
          : [];
      } catch {
        return [];
      }
    }
    return trimmed
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function toEvidenceArray(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (item && typeof item === 'object') {
          const src = String(item.src || '').trim();
          if (!src) return null;
          return { src, caption: String(item.caption || '').trim() };
        }
        const src = String(item || '').trim();
        return src ? { src, caption: '' } : null;
      })
      .filter(Boolean);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        return toEvidenceArray(JSON.parse(trimmed));
      } catch {
        return [];
      }
    }
    return toEvidenceArray(trimmed.split('\n'));
  }
  return [];
}

function normalizeBool(value, fallback = false) {
  if (value === undefined || value === null) return fallback;
  if (typeof value === 'string') {
    return ['1', 'true', 'on', 'yes'].includes(value.toLowerCase());
  }
  return Boolean(value);
}

function normalizeSortOrder(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.trunc(number) : 0;
}

function mapExperience(row) {
  return {
    id: row.id,
    owner: row.owner,
    role: row.role,
    organization: row.organization || '',
    location: row.location || '',
    period: row.period || '',
    type: row.type || '',
    description: row.description || '',
    responsibilities: parseStoredArray(row.responsibilities),
    tags: parseStoredArray(row.tags),
    evidenceImages: toEvidenceArray(row.evidence_images),
    current: Boolean(row.current),
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

exports.findAll = async ({ owner } = {}) => {
  if (owner) {
    const validOwner = normalizeOwner(owner);
    const [rows] = await pool.query(
      `SELECT ${SELECT_FIELDS} FROM experiences
       WHERE owner = ? ORDER BY sort_order ASC, id ASC`,
      [validOwner]
    );
    return rows.map(mapExperience);
  }

  const [rows] = await pool.query(
    `SELECT ${SELECT_FIELDS} FROM experiences ORDER BY owner ASC, sort_order ASC, id ASC`
  );
  return rows.map(mapExperience);
};

exports.findById = async (id) => {
  const [rows] = await pool.query(
    `SELECT ${SELECT_FIELDS} FROM experiences WHERE id = ? LIMIT 1`,
    [id]
  );
  if (!rows[0]) {
    throw new ApiError(404, 'Experience tidak ditemukan');
  }
  return mapExperience(rows[0]);
};

exports.create = async (data) => {
  const owner = normalizeOwner(data.owner);
  const role = normalizeText(data.role);
  const organization = normalizeText(data.organization);

  if (!role || !organization) {
    throw new ApiError(400, 'Role dan organisasi experience wajib diisi');
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO experiences
       (owner, role, organization, location, period, type, description,
        responsibilities, tags, evidence_images, current, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        owner,
        role,
        organization,
        normalizeText(data.location),
        normalizeText(data.period),
        normalizeText(data.type),
        normalizeText(data.description),
        JSON.stringify(toStringArray(data.responsibilities)),
        JSON.stringify(toStringArray(data.tags)),
        JSON.stringify(toEvidenceArray(data.evidenceImages)),
        normalizeBool(data.current) ? 1 : 0,
        normalizeSortOrder(data.sortOrder),
      ]
    );
    return exports.findById(result.insertId);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new ApiError(409, 'Experience dengan role dan organisasi tersebut sudah ada untuk anggota ini');
    }
    throw err;
  }
};

exports.update = async (id, data) => {
  const [rows] = await pool.query(
    `SELECT ${SELECT_FIELDS} FROM experiences WHERE id = ? LIMIT 1`,
    [id]
  );
  const existing = rows[0];
  if (!existing) {
    throw new ApiError(404, 'Experience tidak ditemukan');
  }

  const owner = data.owner !== undefined ? normalizeOwner(data.owner) : existing.owner;
  const role = data.role !== undefined ? normalizeText(data.role) : existing.role;
  const organization =
    data.organization !== undefined
      ? normalizeText(data.organization)
      : normalizeText(existing.organization);

  if (!role || !organization) {
    throw new ApiError(400, 'Role dan organisasi experience tidak boleh kosong');
  }

  const responsibilities =
    data.responsibilities !== undefined
      ? JSON.stringify(toStringArray(data.responsibilities))
      : existing.responsibilities;
  const tags =
    data.tags !== undefined ? JSON.stringify(toStringArray(data.tags)) : existing.tags;
  const evidenceImages =
    data.evidenceImages !== undefined
      ? JSON.stringify(toEvidenceArray(data.evidenceImages))
      : existing.evidence_images;

  try {
    await pool.query(
      `UPDATE experiences
       SET owner = ?, role = ?, organization = ?, location = ?, period = ?, type = ?,
           description = ?, responsibilities = ?, tags = ?, evidence_images = ?,
           current = ?, sort_order = ?
       WHERE id = ?`,
      [
        owner,
        role,
        organization,
        data.location !== undefined ? normalizeText(data.location) : existing.location,
        data.period !== undefined ? normalizeText(data.period) : existing.period,
        data.type !== undefined ? normalizeText(data.type) : existing.type,
        data.description !== undefined
          ? normalizeText(data.description)
          : existing.description,
        responsibilities,
        tags,
        evidenceImages,
        data.current !== undefined
          ? normalizeBool(data.current)
            ? 1
            : 0
          : existing.current,
        data.sortOrder !== undefined
          ? normalizeSortOrder(data.sortOrder)
          : existing.sort_order,
        id,
      ]
    );
    return exports.findById(id);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new ApiError(409, 'Experience dengan role dan organisasi tersebut sudah ada untuk anggota ini');
    }
    throw err;
  }
};

exports.remove = async (id) => {
  const [result] = await pool.query('DELETE FROM experiences WHERE id = ?', [id]);
  if (result.affectedRows === 0) {
    throw new ApiError(404, 'Experience tidak ditemukan');
  }
};
