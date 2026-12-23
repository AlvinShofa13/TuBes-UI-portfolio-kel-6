/**
 * Skill service: CRUD keahlian per anggota.
 * Kategori dipakai untuk mengelompokkan skill (mis. Technical, Soft, Core & Soft Skills).
 */
const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const { VALID_OWNERS } = require('../constants/members');

const SELECT_FIELDS = `
  id, owner, name, category, level, sort_order, created_at, updated_at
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

function normalizeSortOrder(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.trunc(number) : 0;
}

function mapSkill(row) {
  return {
    id: row.id,
    owner: row.owner,
    name: row.name,
    category: row.category || 'Technical',
    level: row.level || '',
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

exports.findAll = async ({ owner, category } = {}) => {
  if (owner) {
    const validOwner = normalizeOwner(owner);
    const params = [validOwner];
    let query = `SELECT ${SELECT_FIELDS} FROM skills WHERE owner = ?`;

    if (category) {
      query += ' AND category = ?';
      params.push(String(category).trim());
    }

    query += ' ORDER BY sort_order ASC, id ASC';
    const [rows] = await pool.query(query, params);
    return rows.map(mapSkill);
  }

  const [rows] = await pool.query(
    `SELECT ${SELECT_FIELDS} FROM skills ORDER BY owner ASC, sort_order ASC, id ASC`
  );
  return rows.map(mapSkill);
};

exports.findById = async (id) => {
  const [rows] = await pool.query(
    `SELECT ${SELECT_FIELDS} FROM skills WHERE id = ? LIMIT 1`,
    [id]
  );
  if (!rows[0]) {
    throw new ApiError(404, 'Skill tidak ditemukan');
  }
  return mapSkill(rows[0]);
};

exports.create = async (data) => {
  const owner = normalizeOwner(data.owner);
  const name = normalizeText(data.name);
  const category = normalizeText(data.category, 'Technical') || 'Technical';

  if (!name) {
    throw new ApiError(400, 'Nama skill wajib diisi');
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO skills (owner, name, category, level, sort_order)
       VALUES (?, ?, ?, ?, ?)`,
      [
        owner,
        name,
        category,
        normalizeText(data.level),
        normalizeSortOrder(data.sortOrder),
      ]
    );
    return exports.findById(result.insertId);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new ApiError(409, 'Skill dengan nama tersebut sudah ada untuk anggota ini');
    }
    throw err;
  }
};

exports.update = async (id, data) => {
  const [rows] = await pool.query(
    `SELECT ${SELECT_FIELDS} FROM skills WHERE id = ? LIMIT 1`,
    [id]
  );
  const existing = rows[0];
  if (!existing) {
    throw new ApiError(404, 'Skill tidak ditemukan');
  }

  const owner = data.owner !== undefined ? normalizeOwner(data.owner) : existing.owner;
  const name = data.name !== undefined ? normalizeText(data.name) : existing.name;
  const category =
    data.category !== undefined
      ? normalizeText(data.category, existing.category) || existing.category
      : existing.category;

  if (!name) {
    throw new ApiError(400, 'Nama skill tidak boleh kosong');
  }

  try {
    await pool.query(
      `UPDATE skills
       SET owner = ?, name = ?, category = ?, level = ?, sort_order = ?
       WHERE id = ?`,
      [
        owner,
        name,
        category,
        data.level !== undefined ? normalizeText(data.level) : existing.level,
        data.sortOrder !== undefined
          ? normalizeSortOrder(data.sortOrder)
          : existing.sort_order,
        id,
      ]
    );
    return exports.findById(id);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new ApiError(409, 'Skill dengan nama tersebut sudah ada untuk anggota ini');
    }
    throw err;
  }
};

exports.remove = async (id) => {
  const [result] = await pool.query('DELETE FROM skills WHERE id = ?', [id]);
  if (result.affectedRows === 0) {
    throw new ApiError(404, 'Skill tidak ditemukan');
  }
};
