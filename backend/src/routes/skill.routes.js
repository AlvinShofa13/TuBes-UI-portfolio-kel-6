/**
 * GET    /api/skills      (publik, ?owner=ismi & ?category=Technical opsional)
 * GET    /api/skills/:id  (publik)
 * POST   /api/skills      (admin)
 * PUT    /api/skills/:id  (admin)
 * DELETE /api/skills/:id  (admin)
 */
const router = require('express').Router();
const auth = require('../middlewares/auth.middleware');
const controller = require('../controllers/skill.controller');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', auth, controller.create);
router.put('/:id', auth, controller.update);
router.delete('/:id', auth, controller.remove);

module.exports = router;
