const { BookingStatus } = require('../data/constants');

const PEAK_HOURS = [9, 10, 14, 15, 16, 17, 19];
const WALK_IN_CAP_RATIO = 0.15;

/**
 * Uses the no-show predictor to free up over-reserved capacity and
 * re-allocate it as walk-in slots for nearby informal demand.
 */
class SpaceAllocator {
  optimize(data, predictor, spaces) {
    const results = [];

    for (const space of spaces) {
      for (const hour of PEAK_HOURS) {
        const slice = data.filter((b) => b.spaceId === space.id && b.hourOfDay === hour);
        if (!slice.length) continue;

        const confirmed = slice.filter(
          (b) => b.status === BookingStatus.CONFIRMED || b.status === BookingStatus.ATTENDED,
        ).length;
        const totalShowP = slice.reduce((s, b) => s + (1 - predictor.predictNoShowProb(b)), 0);
        const predictedActual = Math.max(1, Math.round(totalShowP));
        const unusedReserved = Math.max(0, confirmed - predictedActual);
        const walkInCap = Math.min(unusedReserved, Math.floor(space.capacity * WALK_IN_CAP_RATIO));

        const naiveUtil = confirmed / space.capacity;
        const optimUtil = Math.min(1.0, (predictedActual + walkInCap) / space.capacity);

        results.push({
          spaceId: space.id,
          hour,
          reservedSlots: confirmed,
          predictedActual,
          walkInCapacity: walkInCap,
          utilizationRate: optimUtil,
          efficiencyGain: optimUtil - naiveUtil,
        });
      }
    }
    return results;
  }
}

module.exports = { SpaceAllocator };
