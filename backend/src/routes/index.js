/**
 * Gabungan semua route di bawah prefix /api.
 */
const router = require('express').Router();

router.get('/health', (req, res) => res.json({ data: { status: 'ok' } }));
router.use('/auth', require('./auth.routes'));
router.use('/members', require('./member.routes'));
router.use('/projects', require('./project.routes'));
router.use('/ismiati', require('../modules/ismiati/ismiati.routes'));
router.use('/dito', require('./dito.routes'));

module.exports = router;
