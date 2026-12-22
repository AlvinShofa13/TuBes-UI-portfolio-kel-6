/**
 * Auth controller.
 */
const authService = require('../services/auth.service');
const ApiError = require('../utils/ApiError');

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== 'string' || !username.trim() || typeof password !== 'string' || !password) {
      throw new ApiError(400, 'Username dan password wajib diisi');
    }

    const token = await authService.login(username.trim(), password);
    res.json({ data: { token } });
  } catch (err) {
    next(err);
  }
};

exports.me = async (req, res, next) => {
  try {
    res.json({
      data: {
        id: req.admin.id,
        username: req.admin.username,
      },
    });
  } catch (err) {
    next(err);
  }
};
