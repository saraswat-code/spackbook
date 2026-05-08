const { Router } = require('express');
const ctrl = require('../controllers/analytics.controller');

const router = Router();

router.get('/', ctrl.getAnalytics);
router.get('/forecast', ctrl.getForecast);
router.get('/allocations', ctrl.getAllocations);

module.exports = router;
