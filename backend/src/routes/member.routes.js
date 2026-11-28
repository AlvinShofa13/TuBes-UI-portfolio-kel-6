/**
 * GET /api/members        (publik)
 * GET /api/members/:slug  (publik)
 * PUT /api/members/:id    (admin)
 */
const router = require('express').Router();
const auth = require('../middlewares/auth.middleware');
const controller = require('../controllers/member.controller');

router.get('/', controller.getAll);
router.get('/:slug', controller.getBySlug);
router.put('/:id', auth, controller.update);

module.exports = router;
