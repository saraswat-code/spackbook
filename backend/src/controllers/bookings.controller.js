const {
  findSpace,
  getBookings,
  getBookingsForUser,
  findBooking,
  addBooking,
  nextBookingId,
} = require('../data/store');
const { BookingStatus } = require('../data/constants');
const { getAvailability } = require('../services/availability.service');

function listBookings(req, res) {
  const { userId } = req.query;
  const result = userId ? getBookingsForUser(parseInt(userId, 10)) : getBookings();
  res.json({ bookings: result });
}

function createBooking(req, res) {
  const { userId, spaceId, date, timeSlot, peopleCount, purpose } = req.body || {};
  if (!userId || spaceId === undefined || !date || !timeSlot) {
    return res.status(400).json({ error: 'userId, spaceId, date and timeSlot are required' });
  }

  const space = findSpace(spaceId);
  if (!space) return res.status(404).json({ error: 'Space not found' });

  const availability = getAvailability(spaceId, date);
  if (availability.free <= 0) {
    return res.status(409).json({ error: 'Space fully booked for this date' });
  }

  const booking = addBooking({
    id: nextBookingId(),
    userId,
    spaceId,
    spaceName: space.name,
    date,
    timeSlot,
    peopleCount: peopleCount || 1,
    purpose: purpose || '',
    status: BookingStatus.CONFIRMED,
    createdAt: new Date().toISOString(),
    bookingRef: `SB-${Date.now().toString(36).toUpperCase()}`,
  });

  res.status(201).json({ booking });
}

function cancelBooking(req, res) {
  const booking = findBooking(parseInt(req.params.id, 10));
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  if (booking.status !== BookingStatus.CONFIRMED) {
    return res.status(400).json({ error: 'Only confirmed bookings can be cancelled' });
  }
  booking.status = BookingStatus.CANCELLED;
  res.json({ booking });
}

module.exports = { listBookings, createBooking, cancelBooking };
