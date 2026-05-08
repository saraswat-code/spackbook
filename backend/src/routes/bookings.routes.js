const { Router } = require('express');
const ctrl = require('../controllers/bookings.controller');

const router = Router();

router.get('/', ctrl.listBookings);
router.post('/', ctrl.createBooking);
router.patch('/:id/cancel', ctrl.cancelBooking);

module.exports = router;
