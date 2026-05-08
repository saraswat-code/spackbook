const { extractFeatures } = require('./dataset');
const { BookingStatus } = require('../data/constants');

/**
 * Logistic regression on no-show probability. Trained via batch gradient
 * descent over 7 hand-crafted booking features (hour, day, advance days,
 * repeat-user, peak-hour, weekend, user cancellation rate).
 */
class NoShowPredictor {
  constructor() {
    this.weights = new Array(8).fill(0.0);
  }

  sigmoid(z) {
    return 1.0 / (1.0 + Math.exp(-z));
  }

  predictRaw(f) {
    let z = this.weights[0];
    for (let i = 0; i < f.length; i++) z += this.weights[i + 1] * f[i];
    return this.sigmoid(z);
  }

  train(data, lr = 0.05, epochs = 200) {
    const n = data.length;
    for (let epoch = 0; epoch < epochs; epoch++) {
      const grad = new Array(8).fill(0.0);
      for (const b of data) {
        const f = extractFeatures(b);
        const pred = this.predictRaw(f);
        const label = b.status === BookingStatus.NO_SHOW ? 1.0 : 0.0;
        const err = pred - label;
        grad[0] += err;
        for (let i = 0; i < f.length; i++) grad[i + 1] += err * f[i];
      }
      for (let i = 0; i < 8; i++) this.weights[i] -= (lr / n) * grad[i];
    }
  }

  predictNoShowProb(b) {
    return this.predictRaw(extractFeatures(b));
  }

  evaluate(data) {
    let correct = 0;
    for (const b of data) {
      const predicted = this.predictNoShowProb(b) >= 0.5;
      const actual = b.status === BookingStatus.NO_SHOW;
      if (predicted === actual) correct++;
    }
    return correct / data.length;
  }
}

module.exports = { NoShowPredictor };
