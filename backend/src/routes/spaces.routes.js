const { Router } = require('express');
const ctrl = require('../controllers/spaces.controller');

const router = Router();

router.get('/', ctrl.listSpaces);
router.get('/:id', ctrl.getSpace);

module.exports = router;
