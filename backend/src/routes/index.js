const { Router } = require('express');
const spaceRoutes = require('./spaces.routes');
const bookingRoutes = require('./bookings.routes');
const authRoutes = require('./auth.routes');
const analyticsRoutes = require('./analytics.routes');
const { getSlotAvailability } = require('../controllers/spaces.controller');

const router = Router();

router.get('/health', (req, res) => res.json({ ok: true, ts: new Date().toISOString() }));
router.get('/availability', getSlotAvailability);
router.use('/spaces', spaceRoutes);
router.use('/bookings', bookingRoutes);
router.use('/auth', authRoutes);
router.use('/analytics', analyticsRoutes);

module.exports = router;
