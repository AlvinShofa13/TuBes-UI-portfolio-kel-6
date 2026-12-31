/**
 * Gabungan semua route di bawah prefix /api.
 */
const router = require('express').Router();
const projectController = require('../controllers/project.controller');

router.get('/health', (req, res) => res.json({ data: { status: 'ok' } }));
router.use('/auth', require('./auth.routes'));
router.use('/projects', require('./project.routes'));
router.use('/members', require('./member.routes'));
router.use('/experiences', require('./experience.routes'));
router.use('/skills', require('./skill.routes'));
router.use('/uploads', require('./upload.routes'));
router.use('/ismiati', require('../modules/ismiati/ismiati.routes'));

// Route publik per anggota: /api/:nama/project dan /api/:nama/project/:projectSlug
router.get('/:nama/project', projectController.getByOwner);
router.get('/:nama/project/:projectSlug', projectController.getByOwnerAndSlug);
router.use('/dito', require('./dito.routes'));

module.exports = router;
