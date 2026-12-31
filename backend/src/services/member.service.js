/**
 * Member service: profil anggota (konstanta backend) digabung dengan
 * override profil dari database (mis. foto), serta projects, experiences,
 * dan skills yang tersimpan di database.
 */
const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const profiles = require('../data/member-profiles.json');
const projectService = require('./project.service');
const experienceService = require('./experience.service');
const skillService = require('./skill.service');

const SLUG_ALIASES = {
  ismi: 'ismiati',
  dito: 'nandito',
  nandito: 'nandito',
  alvin: 'ahmad-alvin',
};

function publicProfile(profile) {
  const { owner, ...rest } = profile;
  return { fullName: profile.name, ...rest };
}

function resolveProfile(slugOrOwner) {
  const key = String(slugOrOwner || '').trim().toLowerCase();
  const slug = SLUG_ALIASES[key] || key;
  return profiles.find((profile) => profile.slug === slug || profile.owner === key);
}

async function loadPhotoOverrides() {
  try {
    const [rows] = await pool.query('SELECT owner, photo FROM member_profiles');
    return new Map(rows.map((row) => [row.owner, row.photo]));
  } catch (err) {
    // Tabel belum dibuat (mis. sebelum migrasi): tetap gunakan foto statis.
    if (err.code === 'ER_NO_SUCH_TABLE') return new Map();
    throw err;
  }
}

function withPhoto(profile, overrides) {
  const photo = overrides.get(profile.owner) || profile.photo;
  return publicProfile({ ...profile, photo });
}

function validatePhoto(raw) {
  const photo = String(raw ?? '').trim();
  if (photo.length > 500) {
    throw new ApiError(400, 'URL foto terlalu panjang (maksimal 500 karakter)');
  }
  if (photo && !photo.startsWith('/uploads/') && !photo.startsWith('/assets/') && !photo.startsWith('/images/') && !/^https?:\/\//i.test(photo)) {
    throw new ApiError(400, 'URL foto harus berupa path upload, /assets/... atau URL http(s)');
  }
  return photo;
}

exports.getPhotoOverride = async (owner) => {
  const overrides = await loadPhotoOverrides();
  return overrides.get(String(owner || '').toLowerCase()) || null;
};

exports.findAll = async () => {
  const overrides = await loadPhotoOverrides();
  return profiles.map((profile) => withPhoto(profile, overrides));
};

exports.findBySlug = async (slug) => {
  const profile = resolveProfile(slug);
  if (!profile) {
    throw new ApiError(404, 'Anggota tidak ditemukan');
  }

  const [projects, experiences, skills, overrides] = await Promise.all([
    projectService.findAll({ owner: profile.owner }),
    experienceService.findAll({ owner: profile.owner }),
    skillService.findAll({ owner: profile.owner }),
    loadPhotoOverrides(),
  ]);

  return {
    ...withPhoto(profile, overrides),
    projects,
    experiences,
    skills,
  };
};

exports.update = async (idOrSlug, data = {}) => {
  const profile = resolveProfile(idOrSlug);
  if (!profile) {
    throw new ApiError(404, 'Anggota tidak ditemukan');
  }

  if (data.photo !== undefined) {
    const photo = validatePhoto(data.photo);
    if (!photo) {
      await pool.query('DELETE FROM member_profiles WHERE owner = ?', [profile.owner]);
    } else {
      await pool.query(
        `INSERT INTO member_profiles (owner, photo) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE photo = VALUES(photo)`,
        [profile.owner, photo]
      );
    }
  }

  const overrides = await loadPhotoOverrides();
  return withPhoto(profile, overrides);
};
