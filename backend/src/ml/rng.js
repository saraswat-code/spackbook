/**
 * Seeded XorShift32 RNG. Deterministic across runs so that
 * synthetic datasets and ML weights are reproducible.
 */
class SeededRNG {
  constructor(seed = 42) {
    this.state = seed >>> 0;
  }

  next() {
    let x = this.state;
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    this.state = x >>> 0;
    return (this.state >>> 0) / 4294967296;
  }

  intBetween(a, b) {
    return a + Math.floor(this.next() * (b - a + 1));
  }

  realBetween(a, b) {
    return a + this.next() * (b - a);
  }
}

module.exports = { SeededRNG };
