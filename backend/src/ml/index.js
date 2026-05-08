const { generateDataset } = require('./dataset');
const { NoShowPredictor } = require('./noShowPredictor');
const { DemandForecaster } = require('./demandForecaster');
const { SpaceAllocator } = require('./spaceAllocator');
const { BookingStatus } = require('../data/constants');
const config = require('../config');
const { SPACES } = require('../data/spaces');

let trainedState = null;

/**
 * Train all ML models once at boot, against a synthetic but
 * deterministic dataset. Cached for the lifetime of the process.
 */
function trainModels() {
  if (trainedState) return trainedState;

  const dataset = generateDataset(config.ml.syntheticDatasetSize, config.ml.seed);
  const predictor = new NoShowPredictor();
  predictor.train(dataset, config.ml.learningRate, config.ml.epochs);
  const accuracy = predictor.evaluate(dataset);

  const forecaster = new DemandForecaster(SPACES.length);
  forecaster.fit(dataset);

  const allocator = new SpaceAllocator();
  const allocations = allocator.optimize(dataset, predictor, SPACES);

  trainedState = { dataset, predictor, forecaster, allocator, allocations, accuracy };
  return trainedState;
}

function buildAggregateAnalytics() {
  const { dataset, allocations } = trainModels();
  const total = dataset.length;
  const noShows = dataset.filter((b) => b.status === BookingStatus.NO_SHOW).length;
  const cancels = dataset.filter((b) => b.status === BookingStatus.CANCELLED).length;
  const informal = dataset.filter((b) => b.status === BookingStatus.INFORMAL).length;

  let utilBefore = 0;
  let utilAfter = 0;
  let wastedTotal = 0;
  let walkinTotal = 0;

  for (const r of allocations) {
    const space = SPACES[r.spaceId];
    utilBefore += r.reservedSlots / space.capacity;
    utilAfter += r.utilizationRate;
    wastedTotal += Math.max(0, r.reservedSlots - r.predictedActual);
    walkinTotal += r.walkInCapacity;
  }

  const count = allocations.length || 1;
  utilBefore /= count;
  utilAfter /= count;

  const perSpace = SPACES.map((space) => {
    const spaceData = dataset.filter((b) => b.spaceId === space.id);
    const spNS = spaceData.filter((b) => b.status === BookingStatus.NO_SHOW).length;
    const spActual = spaceData.filter((b) => b.status === BookingStatus.ATTENDED).length;
    const spInformal = spaceData.filter((b) => b.status === BookingStatus.INFORMAL).length;
    const spAlloc = allocations.filter((r) => r.spaceId === space.id);
    const spWasted = spAlloc.reduce((s, r) => s + Math.max(0, r.reservedSlots - r.predictedActual), 0);
    const spWalkin = spAlloc.reduce((s, r) => s + r.walkInCapacity, 0);
    const spPredAvg = spAlloc.length
      ? spAlloc.reduce((s, r) => s + r.utilizationRate, 0) / spAlloc.length
      : spActual / Math.max(1, space.capacity);

    return {
      space,
      noShowRate: spaceData.length ? spNS / spaceData.length : 0,
      utilization: spPredAvg,
      wasted: spWasted,
      recovered: spWalkin,
      actual: spActual,
      walkins: spInformal,
      noShowCount: spNS,
      sampleSize: spaceData.length,
    };
  });

  return {
    total,
    noShows,
    cancels,
    informal,
    noShowRate: noShows / total,
    cancelRate: cancels / total,
    utilBefore,
    utilAfter,
    wastedTotal,
    walkinTotal,
    perSpace,
  };
}

module.exports = { trainModels, buildAggregateAnalytics };
