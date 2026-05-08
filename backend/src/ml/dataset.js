const { SeededRNG } = require('./rng');
const { BookingStatus } = require('../data/constants');

function noShowProbability(b) {
  let p = 0.10;
  if (!b.isRepeatUser) p += 0.12;
  if (b.advanceDays > 7) p += 0.08;
  if (b.isWeekend) p += 0.05;
  if (b.hourOfDay < 7 || b.hourOfDay > 21) p += 0.10;
  p += b.cancellationRateUser * 0.3;
  return Math.min(p, 0.65);
}

function extractFeatures(b) {
  return [
    b.hourOfDay / 23.0,
    b.dayOfWeek / 6.0,
    b.advanceDays / 30.0,
    b.isRepeatUser ? 1.0 : 0.0,
    b.isPeakHour ? 1.0 : 0.0,
    b.isWeekend ? 1.0 : 0.0,
    b.cancellationRateUser,
  ];
}

function generateDataset(n = 500, seed = 42) {
  const rng = new SeededRNG(seed);
  const seenUsers = new Set();
  const data = [];

  for (let i = 0; i < n; i++) {
    const b = {
      bookingId: i + 1,
      spaceId: rng.intBetween(0, 9),
      userId: rng.intBetween(1, 100),
      hourOfDay: rng.intBetween(6, 22),
      dayOfWeek: rng.intBetween(0, 6),
      advanceDays: rng.intBetween(0, 30),
    };
    b.isWeekend = b.dayOfWeek >= 5;
    b.isPeakHour =
      (b.hourOfDay >= 9 && b.hourOfDay <= 11) ||
      (b.hourOfDay >= 14 && b.hourOfDay <= 17);
    b.cancellationRateUser = rng.realBetween(0, 0.5);
    b.isRepeatUser = seenUsers.has(b.userId);
    seenUsers.add(b.userId);

    const noShowP = noShowProbability(b);
    const r = rng.next();
    if (r < noShowP * 0.4) b.status = BookingStatus.CANCELLED;
    else if (r < noShowP) b.status = BookingStatus.NO_SHOW;
    else if (rng.next() < 0.05) b.status = BookingStatus.INFORMAL;
    else b.status = BookingStatus.ATTENDED;

    data.push(b);
  }
  return data;
}

module.exports = { generateDataset, extractFeatures, noShowProbability };
