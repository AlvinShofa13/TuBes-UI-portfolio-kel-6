/**
 * Middleware validasi sederhana untuk field wajib.
 * Contoh: router.post('/', auth, requireFields(['title']), controller.create)
 * TODO: tambah aturan validasi lain sesuai kebutuhan.
 */
exports.requireFields = (fields) => (req, res, next) => {
  const missing = fields.filter((f) => req.body?.[f] === undefined || req.body[f] === '');
  if (missing.length) {
    return res.status(400).json({ message: `Field wajib: ${missing.join(', ')}` });
  }
  return next();
};
