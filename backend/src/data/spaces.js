const { SpaceType } = require('./constants');

const SPACES = [
  { id: 0, name: 'Cubbon Park Parking',         type: SpaceType.PARKING,        capacity: 50,  baseUtilization: 0.62, icon: '🅿', color: '#c8ceee', area: 'Cubbon Park, CBD' },
  { id: 1, name: 'Lalbagh Parking Zone',        type: SpaceType.PARKING,        capacity: 40,  baseUtilization: 0.55, icon: '🅿', color: '#a7abde', area: 'Lalbagh, South Bengaluru' },
  { id: 2, name: 'Koramangala CoWork Hub',      type: SpaceType.COWORKING,      capacity: 30,  baseUtilization: 0.71, icon: '💼', color: '#d8bee5', area: 'Koramangala, 4th Block' },
  { id: 3, name: 'Indiranagar CoWork Loft',     type: SpaceType.COWORKING,      capacity: 25,  baseUtilization: 0.68, icon: '💼', color: '#e8daf0', area: 'Indiranagar, 100ft Road' },
  { id: 4, name: 'Jayanagar Study Lounge',      type: SpaceType.STUDY_ZONE,     capacity: 20,  baseUtilization: 0.80, icon: '📚', color: '#fcdce1', area: 'Jayanagar, 4th Block' },
  { id: 5, name: 'HSR Layout Reading Room',     type: SpaceType.STUDY_ZONE,     capacity: 15,  baseUtilization: 0.75, icon: '📚', color: '#f3e4f5', area: 'HSR Layout, Sector 1' },
  { id: 6, name: 'Kanteerava Stadium Court',    type: SpaceType.SPORTS_VENUE,   capacity: 10,  baseUtilization: 0.58, icon: '🏅', color: '#d8bee5', area: 'Kanteerava, CBD' },
  { id: 7, name: 'Whitefield Sports Arena',     type: SpaceType.SPORTS_VENUE,   capacity: 10,  baseUtilization: 0.50, icon: '🏅', color: '#c8ceee', area: 'Whitefield, ITPL Road' },
  { id: 8, name: 'Town Hall Auditorium',        type: SpaceType.COMMUNITY_HALL, capacity: 100, baseUtilization: 0.45, icon: '🏛', color: '#e8daf0', area: 'Town Hall, MG Road' },
  { id: 9, name: 'Bannerghatta Community Hall', type: SpaceType.COMMUNITY_HALL, capacity: 80,  baseUtilization: 0.48, icon: '🏛', color: '#fcdce1', area: 'Bannerghatta Road' },
];

module.exports = { SPACES };
