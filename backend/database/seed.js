/**
 * Seed akun admin awal dari .env + data proyek awal dari JSON Dito, Ismi, Alif.
 * Jalankan: npm run seed
 */
require('dotenv').config();
const bcrypt = require('bcrypt');
const pool = require('../src/config/db');
const ditoProjects = require('./dito-projects.json');
const ismiatiData = require('../src/modules/ismiati/ismiati.data.json');
const alifProjects = require('./alif-projects.json');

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

  await pool.query(
    `INSERT INTO projects
     (owner, slug, title, category, period, role, summary, background, objective,
      features, tech_stack, contribution, visual_label, image_url, repo_url, demo_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
      p.imageUrl || '',
      p.repoUrl || '',
      p.demoUrl || '',
    ]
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
}

seed()
  .then(() => console.log('Seed selesai (admin + project dito, ismi, alif)'))
  .catch((err) => {
    console.error('Seed gagal:', err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
