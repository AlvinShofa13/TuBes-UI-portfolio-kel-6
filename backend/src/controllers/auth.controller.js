/**
 * Auth controller.
 * TODO login: ambil { username, password } dari req.body, validasi,
 *             panggil authService.login, balas { data: { token } }.
 * TODO me:    balas { data: req.admin } (diisi auth.middleware).
 */
// const authService = require('../services/auth.service');

exports.login = async (req, res, next) => {
  try {
    res.status(501).json({ message: 'Belum diimplementasi' });
  } catch (err) {
    next(err);
  }
};

exports.me = async (req, res, next) => {
  try {
    res.status(501).json({ message: 'Belum diimplementasi' });
  } catch (err) {
    next(err);
  }
};
