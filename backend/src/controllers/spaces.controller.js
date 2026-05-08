const { getSpaces, findSpace } = require('../data/store');
const { getAvailability, todayISO } = require('../services/availability.service');

function listSpaces(req, res) {
  const today = todayISO();
  const spaces = getSpaces().map((s) => ({
    ...s,
    availability: getAvailability(s.id, today),
  }));
  res.json({ spaces });
}

function getSpace(req, res) {
  const id = parseInt(req.params.id, 10);
  const space = findSpace(id);
  if (!space) return res.status(404).json({ error: 'Space not found' });

  res.json({
    space: { ...space, availability: getAvailability(id, todayISO()) },
  });
}

function getSlotAvailability(req, res) {
  const { spaceId, date } = req.query;
  if (!spaceId || !date) {
    return res.status(400).json({ error: 'spaceId and date are required' });
  }
  const availability = getAvailability(parseInt(spaceId, 10), date);
  if (!availability) return res.status(404).json({ error: 'Space not found' });
  res.json(availability);
}

module.exports = { listSpaces, getSpace, getSlotAvailability };
