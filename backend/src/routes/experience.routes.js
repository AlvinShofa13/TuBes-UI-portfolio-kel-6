/**
 * GET    /api/experiences      (publik, ?owner=ismi opsional)
 * GET    /api/experiences/:id  (publik)
 * POST   /api/experiences      (admin)
 * PUT    /api/experiences/:id  (admin)
 * DELETE /api/experiences/:id  (admin)
 */
const router = require('express').Router();
const auth = require('../middlewares/auth.middleware');
const controller = require('../controllers/experience.controller');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', auth, controller.create);
router.put('/:id', auth, controller.update);
router.delete('/:id', auth, controller.remove);

module.exports = router;
