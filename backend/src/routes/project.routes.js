/**
 * GET    /api/projects      (publik, ?owner=azriel opsional)
 * GET    /api/projects/:id  (publik)
 * POST   /api/projects      (admin)
 * PUT    /api/projects/:id  (admin)
 * DELETE /api/projects/:id  (admin)
 */
const router = require('express').Router();
const auth = require('../middlewares/auth.middleware');
const controller = require('../controllers/project.controller');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', auth, controller.create);
router.put('/:id', auth, controller.update);
router.delete('/:id', auth, controller.remove);

module.exports = router;
