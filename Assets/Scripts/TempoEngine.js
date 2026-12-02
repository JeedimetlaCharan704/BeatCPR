const DEFAULT_CONFIG = require('./Config');

class TempoEngine {
  constructor(config = DEFAULT_CONFIG) {
    this.config = config;
    this.reset();
  }

  reset() {
    this.intervals = [];
    this.lastPressMs = null;
    this.lastActivityMs = null;
    this.totalPresses = 0;
    this.scoredPresses = 0;
    this.onTempoPresses = 0;
    this.intervalSumMs = 0;
    this.currentStreak = 0;
    this.bestStreak = 0;
    this.rollingBpm = 0;
    this.averageBpm = 0;
    this.accuracyPercent = 0;
    this.tempoState = 'READY';
    this.guidance = '';
    this.active = false;
    return this.getSnapshot();
  }

  startCycle() {
    this.lastPressMs = null;
    this.lastActivityMs = null;
    this.intervals = [];
    this.rollingBpm = 0;
    this.tempoState = 'READY';
    this.guidance = '';
    this.active = true;
    return this.getSnapshot();
  }

  recordPress(nowMs) {
    if (!Number.isFinite(nowMs)) return this.getSnapshot();
    if (this.lastPressMs !== null && nowMs - this.lastPressMs < this.config.MIN_PRESS_DEBOUNCE_MS) {
      return this.getSnapshot();
    }
    this.totalPresses += 1;
    this.lastActivityMs = nowMs;
    this.active = true;
    if (this.lastPressMs !== null) {
      const interval = nowMs - this.lastPressMs;
      if (interval > 0) {
        this.intervals.push(interval);
        if (this.intervals.length > this.config.ROLLING_WINDOW_SIZE) this.intervals.shift();
        this.rollingBpm = 60000 / (this.intervals.reduce((a, b) => a + b, 0) / this.intervals.length);
        this.scoredPresses += 1;
        this.intervalSumMs += interval;
        this.averageBpm = 60000 / (this.intervalSumMs / this.scoredPresses);
        const bpm = 60000 / interval;
        if (bpm >= this.config.MIN_ON_TEMPO_BPM && bpm <= this.config.MAX_ON_TEMPO_BPM) {
          this.onTempoPresses += 1;
          this.currentStreak += 1;
          this.bestStreak = Math.max(this.bestStreak, this.currentStreak);
          this.tempoState = 'ON_TEMPO';
          this.guidance = 'ON TEMPO';
        } else {
          this.currentStreak = 0;
          this.tempoState = bpm > this.config.MAX_ON_TEMPO_BPM ? 'TOO_FAST' : 'TOO_SLOW';
          this.guidance = bpm > this.config.MAX_ON_TEMPO_BPM ? 'Slower' : 'Faster';
        }
        this.accuracyPercent = 100 * this.onTempoPresses / this.scoredPresses;
      }
    }
    this.lastPressMs = nowMs;
    return this.getSnapshot();
  }

  tick(nowMs) {
    if (this.lastActivityMs !== null && nowMs - this.lastActivityMs >= this.config.IDLE_TIMEOUT_MS) {
      this.tempoState = 'IDLE';
      this.guidance = 'Keep going';
      this.currentStreak = 0;
      this.active = false;
    }
    return this.getSnapshot();
  }

  getSnapshot() {
    return {
      totalPresses: this.totalPresses,
      scoredPresses: this.scoredPresses,
      onTempoPresses: this.onTempoPresses,
      accuracyPercent: this.accuracyPercent,
      averageBpm: this.averageBpm,
      rollingBpm: this.rollingBpm,
      currentStreak: this.currentStreak,
      bestStreak: this.bestStreak,
      tempoState: this.tempoState,
      guidance: this.guidance,
      lastPressMs: this.lastPressMs,
      intervals: this.intervals.slice()
    };
  }
}

module.exports = TempoEngine;
