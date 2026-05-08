const { BookingStatus } = require('../data/constants');

/**
 * Aggregates historical bookings into hourly per-space demand curves and
 * applies a seasonal weight to project the next N hours of demand.
 */
class DemandForecaster {
  constructor(numSpaces = 10) {
    this.numSpaces = numSpaces;
    this.hourlyDemand = Array.from({ length: numSpaces }, () => new Array(24).fill(0));
    this.hourlyCounts = Array.from({ length: numSpaces }, () => new Array(24).fill(0));
  }

  seasonalWeight(h) {
    if (h >= 9 && h <= 11) return 1.3;
    if (h >= 14 && h <= 17) return 1.25;
    if (h >= 19 && h <= 21) return 1.1;
    if (h < 7) return 0.5;
    return 1.0;
  }

  fit(data) {
    for (const b of data) {
      if (b.status === BookingStatus.ATTENDED || b.status === BookingStatus.CONFIRMED) {
        this.hourlyDemand[b.spaceId][b.hourOfDay] += 1.0;
        this.hourlyCounts[b.spaceId][b.hourOfDay]++;
      }
    }
  }

  predict(horizonHours) {
    const forecasts = [];
    for (let h = 0; h < horizonHours; h++) {
      const hour = h % 24;
      let totalDemand = 0;
      let count = 0;
      for (let s = 0; s < this.numSpaces; s++) {
        const c = this.hourlyCounts[s][hour];
        if (c > 0) {
          const days = Math.max(1, Math.floor(c / 2));
          totalDemand += (this.hourlyDemand[s][hour] / days) * this.seasonalWeight(hour);
          count++;
        }
      }
      const avgDemand = count > 0 ? totalDemand / count : 0.3;
      const normalized = Math.min(1.0, avgDemand / 5.0);
      forecasts.push({
        hour,
        predictedDemand: normalized,
        isPeak: normalized > 0.6,
        confidence: 0.75 + 0.1 * Math.sin(hour * 0.5),
      });
    }
    return forecasts;
  }
}

module.exports = { DemandForecaster };
