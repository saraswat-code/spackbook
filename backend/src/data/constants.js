const SpaceType = Object.freeze({
  PARKING: 'Parking',
  COWORKING: 'Coworking',
  STUDY_ZONE: 'Study Zone',
  SPORTS_VENUE: 'Sports Venue',
  COMMUNITY_HALL: 'Community Hall',
});

const BookingStatus = Object.freeze({
  CONFIRMED: 'CONFIRMED',
  CANCELLED: 'CANCELLED',
  NO_SHOW: 'NO_SHOW',
  ATTENDED: 'ATTENDED',
  INFORMAL: 'INFORMAL',
});

module.exports = { SpaceType, BookingStatus };
