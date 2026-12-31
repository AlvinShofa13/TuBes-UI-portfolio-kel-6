/**
 * Auth service: verifikasi admin dan buat JWT.
 */
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const ApiError = require('../utils/ApiError');

exports.login = async (username, password) => {
  const [rows] = await pool.query(
    'SELECT id, username, password_hash FROM admins WHERE username = ? LIMIT 1',
    [username]
  );

  const admin = rows[0];
  if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
    throw new ApiError(401, 'Username atau password salah');
  }

  return jwt.sign(
    { id: admin.id, username: admin.username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
};
