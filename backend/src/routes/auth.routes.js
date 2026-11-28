/**
 * POST /api/auth/login  (publik)
 * GET  /api/auth/me     (admin)
 */
const router = require('express').Router();
const auth = require('../middlewares/auth.middleware');
const controller = require('../controllers/auth.controller');

router.post('/login', controller.login);
router.get('/me', auth, controller.me);

module.exports = router;
