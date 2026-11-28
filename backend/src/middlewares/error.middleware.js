/**
 * Error handler terpusat. Semua controller cukup memanggil next(err).
 */
// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  const status = err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    message: status >= 500 ? 'Terjadi kesalahan pada server' : err.message,
  });
};
