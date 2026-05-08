const { trainModels, buildAggregateAnalytics } = require('../ml');
const { SPACES } = require('../data/spaces');

function getAnalytics(req, res) {
  const { accuracy } = trainModels();
  const aggregate = buildAggregateAnalytics();
  res.json({ accuracy, ...aggregate });
}

function getForecast(req, res) {
  const horizon = Math.min(parseInt(req.query.horizon, 10) || 24, 168);
  const { forecaster } = trainModels();
  res.json({ horizon, forecast: forecaster.predict(horizon) });
}

function getAllocations(req, res) {
  const { allocations } = trainModels();
  const enriched = allocations.map((a) => ({
    ...a,
    spaceName: SPACES[a.spaceId]?.name,
  }));
  res.json({ allocations: enriched });
}

module.exports = { getAnalytics, getForecast, getAllocations };
