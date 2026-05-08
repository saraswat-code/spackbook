const { findSpace, getBookings } = require('../data/store');
const { BookingStatus } = require('../data/constants');

function getAvailability(spaceId, date) {
  const space = findSpace(spaceId);
  if (!space) return null;

  const confirmed = getBookings().filter(
    (b) => b.spaceId === spaceId && b.date === date && b.status === BookingStatus.CONFIRMED,
  ).length;

  const free = Math.max(0, space.capacity - confirmed);
  return {
    spaceId,
    date,
    total: space.capacity,
    confirmed,
    free,
    utilization: confirmed / space.capacity,
  };
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

module.exports = { getAvailability, todayISO };
