/**
 * Error handler terpusat. Semua controller cukup memanggil next(err).
 */
// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message;

  if (err.name === 'MulterError') {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE'
      ? 'Ukuran file maksimal 5MB'
      : `Upload gagal: ${err.message}`;
  }

  if (status >= 500) console.error(err);
  res.status(status).json({
    message: status >= 500 ? 'Terjadi kesalahan pada server' : message,
  });
};
