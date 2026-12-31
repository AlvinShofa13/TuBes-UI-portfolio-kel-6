/**
 * Seed akun admin awal dari .env + data proyek, experience, dan skill awal.
 * Jalankan: npm run seed
 */
require('dotenv').config();
const bcrypt = require('bcrypt');
const pool = require('../src/config/db');
const ditoProjects = require('./dito-projects.json');
const ismiatiData = require('../src/modules/ismiati/ismiati.data.json');
const alifProjects = require('./alif-projects.json');
const alvinProjects = require('./alvin-projects.json');
const azrielProjects = require('./azriel-projects.json');
const profileSeed = require('./profile-seed.json');

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

async function upsertProject(owner, p) {
  const slug = p.slug || slugify(p.title);
  const objective = Array.isArray(p.objectives)
    ? p.objectives.join('\n')
    : (p.objective || '');
  const features = JSON.stringify(p.features || p.deliverables || []);
  const techStack = JSON.stringify(p.techStack || p.methodsAndTools || []);
  const visualLabel = p.visualLabel || p.visualPreview?.label || '';
  const rawImages = Array.isArray(p.images)
    ? p.images
    : [p.imageUrl || p.visualPreview?.image || ''];
  const images = rawImages.map((img) => String(img || '').trim()).filter(Boolean).slice(0, 5);

  await pool.query(
    `INSERT INTO projects
     (owner, slug, title, category, period, role, summary, background, objective,
      features, tech_stack, contribution, visual_label, image_url, images, repo_url, demo_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       title = VALUES(title),
       category = VALUES(category),
       period = VALUES(period),
       role = VALUES(role),
       summary = VALUES(summary),
       background = VALUES(background),
       objective = VALUES(objective),
       features = VALUES(features),
       tech_stack = VALUES(tech_stack),
       contribution = VALUES(contribution),
       visual_label = VALUES(visual_label),
       image_url = VALUES(image_url),
       images = VALUES(images),
       repo_url = VALUES(repo_url),
       demo_url = VALUES(demo_url)`,
    [
      owner,
      slug,
      p.title,
      p.category || 'Lainnya',
      p.period || '',
      p.role || '',
      p.summary || '',
      p.background || '',
      objective,
      features,
      techStack,
      p.contribution || '',
      visualLabel,
      images[0] || '',
      JSON.stringify(images),
      p.repoUrl || '',
      p.demoUrl || '',
    ]
  );

  const [rows] = await pool.query(
    'SELECT id FROM projects WHERE owner = ? AND slug = ? LIMIT 1',
    [owner, slug]
  );
  if (rows[0]) {
    const owners = [owner, ...(Array.isArray(p.owners) ? p.owners : [])]
      .map((value) => String(value || '').toLowerCase())
      .filter((value, index, arr) => value && arr.indexOf(value) === index);
    for (const member of owners) {
      await pool.query(
        'INSERT IGNORE INTO project_members (project_id, owner) VALUES (?, ?)',
        [rows[0].id, member]
      );
    }
  }
}

async function upsertExperience(owner, experience, index) {
  const responsibilities = JSON.stringify(
    experience.responsibilities || experience.deliverables || []
  );
  const tags = JSON.stringify(experience.tags || []);
  const evidenceImages = JSON.stringify(
    experience.evidenceImages || experience.evidence_images || []
  );
  const description = experience.description || experience.summary || '';
  const current = experience.current || /sekarang/i.test(experience.period || '') ? 1 : 0;
  const sortOrder = experience.sortOrder ?? index;

  await pool.query(
    `INSERT INTO experiences
     (owner, role, organization, location, period, type, description,
      responsibilities, tags, evidence_images, current, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       location = VALUES(location),
       period = VALUES(period),
       type = VALUES(type),
       description = VALUES(description),
       responsibilities = VALUES(responsibilities),
       tags = VALUES(tags),
       evidence_images = VALUES(evidence_images),
       current = VALUES(current),
       sort_order = VALUES(sort_order)`,
    [
      owner,
      experience.role || '',
      experience.organization || experience.company || experience.place || '',
      experience.location || '',
      experience.period || '',
      experience.type || '',
      description,
      responsibilities,
      tags,
      evidenceImages,
      current,
      sortOrder,
    ]
  );
}

async function upsertSkill(owner, skill, index) {
  const name = typeof skill === 'string' ? skill : skill.name;
  const category = (typeof skill === 'object' && skill.category) || 'Technical';
  const level = (typeof skill === 'object' && skill.level) || '';
  const sortOrder = typeof skill === 'object' && skill.sortOrder !== undefined
    ? skill.sortOrder
    : index;

  await pool.query(
    `INSERT INTO skills (owner, name, category, level, sort_order)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       category = VALUES(category),
       level = VALUES(level),
       sort_order = VALUES(sort_order)`,
    [owner, name, category, level, sortOrder]
  );
}

async function upsertMemberPhoto(owner, photo) {
  await pool.query(
    `INSERT INTO member_profiles (owner, photo)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE photo = VALUES(photo)`,
    [owner, photo]
  );
}

async function seed() {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD;

  if (!password) {
    throw new Error('ADMIN_PASSWORD belum diisi di file .env');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await pool.query(
    `INSERT INTO admins (username, password_hash)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
    [username, passwordHash]
  );

  for (const p of ditoProjects) {
    await upsertProject('dito', p);
  }

  for (const p of ismiatiData.projects || []) {
    await upsertProject('ismi', p);
  }

  for (const p of alifProjects) {
    await upsertProject('alif', p);
  }

  for (const p of alvinProjects) {
    await upsertProject('alvin', p);
  }

  for (const p of azrielProjects) {
    await upsertProject('azriel', p);
  }

  // Experiences
  const ismiExperiences = ismiatiData.profile?.experiences || [];
  for (const [index, experience] of ismiExperiences.entries()) {
    await upsertExperience('ismi', experience, index);
  }

  for (const owner of Object.keys(profileSeed)) {
    const bundle = profileSeed[owner] || {};
    if (bundle.photo) {
      await upsertMemberPhoto(owner, bundle.photo);
    }
    for (const [index, experience] of (bundle.experiences || []).entries()) {
      await upsertExperience(owner, experience, index);
    }
  }

  // Skills
  for (const [index, group] of (ismiatiData.profile?.skills || []).entries()) {
    const items = group.items || [];
    for (const [itemIndex, item] of items.entries()) {
      await upsertSkill(
        'ismi',
        {
          name: item.name,
          category: group.category,
          level: item.level,
          sortOrder: index * 100 + itemIndex,
        },
        itemIndex
      );
    }
  }

  for (const owner of Object.keys(profileSeed)) {
    const bundle = profileSeed[owner] || {};
    for (const [index, skill] of (bundle.skills || []).entries()) {
      await upsertSkill(owner, skill, index);
    }
  }
}

if (require.main === module) {
  seed()
    .then(() =>
      console.log('Seed selesai (admin + project + experience + skill semua anggota)')
    )
    .catch((err) => {
      console.error('Seed gagal:', err);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}

module.exports = { seed, upsertProject, upsertExperience, upsertSkill, upsertMemberPhoto };
