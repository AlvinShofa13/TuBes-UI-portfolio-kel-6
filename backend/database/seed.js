/**
 * Seed data awal.
 * TODO:
 *  - Hash ADMIN_PASSWORD dari .env dengan bcrypt, lalu INSERT ke tabel admins
 *    (pakai INSERT ... ON DUPLICATE KEY UPDATE agar aman dijalankan ulang).
 *  - INSERT 5 anggota ke tabel members (name, slug, role, bio).
 *  - Tutup pool setelah selesai.
 * Jalankan: npm run seed
 */
require('dotenv').config();
const pool = require('../src/config/db');

async function seed() {
  // TODO: implementasi seed
}

seed()
  .then(() => console.log('Seed selesai'))
  .catch((err) => {
    console.error('Seed gagal:', err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
