/**
 * Auth service.
 * TODO login(username, password):
 *  - SELECT admin by username
 *  - bcrypt.compare(password, admin.password_hash)
 *  - gagal -> throw new ApiError(401, 'Username atau password salah')
 *  - sukses -> jwt.sign({ id, username }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
 */
// const bcrypt = require('bcrypt');
// const jwt = require('jsonwebtoken');
// const pool = require('../config/db');
// const ApiError = require('../utils/ApiError');

exports.login = async (username, password) => {
  // TODO
};
