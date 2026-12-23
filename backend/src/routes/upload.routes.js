/**
 * POST /api/uploads (admin) -> upload 1 file gambar, field multipart "file".
 * Mengembalikan { data: { url, filename, originalName, size, mimetype } }.
 */
const router = require('express').Router();
const auth = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');
const ApiError = require('../utils/ApiError');

router.post('/', auth, upload.single('file'), (req, res, next) => {
  try {
    if (!req.file) {
      throw new ApiError(400, 'File gambar wajib dipilih');
    }
    res.status(201).json({
      data: {
        url: `/uploads/${req.file.filename}`,
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
