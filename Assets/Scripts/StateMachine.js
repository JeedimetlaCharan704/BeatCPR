const DEFAULT_CONFIG = require('./Config');
const TempoEngine = require('./TempoEngine');

class StateMachine {
  constructor(config = DEFAULT_CONFIG, tempoEngine = new TempoEngine(config)) {
    this.config = config;
    this.tempo = tempoEngine;
    this.onReset();
  }

  onReset() {
    this.tempo.reset();
    this.state = 'WELCOME';
    this.stateElapsedMs = 0;
    this.cycle = 1;
    this.totalCompressions = 0;
    this.cyclesCompleted = 0;
    this.cycleBpms = [];
    this.summary = null;
    return this.getSnapshot();
  }

  reset() { return this.onReset(); }

  update(dtMs, nowMs) {
    const dt = Number.isFinite(dtMs) && dtMs > 0 ? dtMs : 0;
    this.stateElapsedMs += dt;
    if (this.state === 'WELCOME' && this.stateElapsedMs >= this.config.WELCOME_DURATION_SEC * 1000) this.state = 'PLACE';
    if (this.state === 'BREATHS') {
      if (this.stateElapsedMs >= this.config.BREATHS_DURATION_SEC * 1000) {
        if (this.cycle < this.config.TOTAL_CYCLES) {
          this.cycle += 1;
          this.state = 'COMPRESS';
          this.tempo.startCycle();
        } else {
          this.state = 'SUMMARY';
          this.makeSummary();
        }
        this.stateElapsedMs = 0;
      }
    }
    if (this.state === 'COMPRESS' && nowMs !== undefined) this.tempo.tick(nowMs);
    return this.getSnapshot();
  }

  onPlaced() {
    if (this.state === 'PLACE') { this.state = 'READY'; this.stateElapsedMs = 0; }
    return this.getSnapshot();
  }

  onPress(nowMs) {
    if (this.state === 'READY') {
      this.state = 'COMPRESS';
      this.stateElapsedMs = 0;
      this.tempo.startCycle();
    }
    if (this.state !== 'COMPRESS') return this.getSnapshot();
    const before = this.tempo.getSnapshot().totalPresses;
    const snap = this.tempo.recordPress(nowMs);
    if (snap.totalPresses > before) {
      this.totalCompressions += 1;
      if (this.totalCompressions % this.config.COMPRESSIONS_PER_CYCLE === 0) {
        const cBpm = Math.round(snap.cycleAverageBpm || snap.averageBpm || 0);
        if (cBpm > 0) this.cycleBpms.push(cBpm);
        this.cyclesCompleted += 1;
        this.state = 'BREATHS';
        this.stateElapsedMs = 0;
      }
    }
    return this.getSnapshot();
  }

  onEndEarly() {
    if (this.state !== 'SUMMARY') {
      const prevState = this.state;
      this.state = 'SUMMARY';
      this.makeSummary(prevState);
    }
    return this.getSnapshot();
  }

  onRestart() {
    this.onReset();
    this.state = 'PLACE';
    return this.getSnapshot();
  }

  makeSummary(prevState = this.state) {
    const s = this.tempo.getSnapshot();
    const history = this.cycleBpms.slice();
    if (prevState === 'COMPRESS' && s.cycleAverageBpm > 0) {
      history.push(Math.round(s.cycleAverageBpm));
    }
    let driftNote = '';
    if (history.length >= 2) {
      const first = history[0];
      const last = history[history.length - 1];
      const diff = last - first;
      if (Math.abs(diff) <= 4) {
        driftNote = 'Steady (+/-' + Math.abs(diff) + ' BPM C1-C' + history.length + ')';
      } else if (diff < 0) {
        driftNote = 'Slowed ' + diff + ' BPM by C' + history.length;
      } else {
        driftNote = 'Sped +' + diff + ' BPM by C' + history.length;
      }
    }
    let tip = 'Keep practicing at a steady, comfortable rhythm.';
    if (s.accuracyPercent >= 80) tip = 'Nice steady rhythm; keep practicing to build consistency.';
    else if (s.averageBpm > this.config.MAX_ON_TEMPO_BPM) tip = 'Try easing your pace to find a steadier rhythm.';
    else if (s.averageBpm > 0 && s.averageBpm < this.config.MIN_ON_TEMPO_BPM) tip = 'Try a slightly quicker, steadier rhythm next time.';
    this.summary = {
      totalCompressions: this.totalCompressions,
      cyclesCompleted: this.cyclesCompleted,
      averageBpm: s.averageBpm,
      accuracyPercent: s.accuracyPercent,
      phaseLockPercent: Math.round(s.phaseLockPercent || 0),
      cycleBpms: history,
      driftNote,
      bestStreak: s.bestStreak,
      practiceTip: tip
    };
    return this.summary;
  }

  getSnapshot() {
    const cyclePresses = this.state === 'BREATHS'
      ? this.config.COMPRESSIONS_PER_CYCLE
      : Math.max(0, this.totalCompressions - this.cyclesCompleted * this.config.COMPRESSIONS_PER_CYCLE);
    const breathsRemainingMs = this.state === 'BREATHS'
      ? Math.max(0, this.config.BREATHS_DURATION_SEC * 1000 - this.stateElapsedMs)
      : 0;
    return {
      state: this.state,
      stateElapsedMs: this.stateElapsedMs,
      cycle: this.cycle,
      cyclePresses,
      breathsRemainingMs,
      totalCompressions: this.totalCompressions,
      cyclesCompleted: this.cyclesCompleted,
      tempo: this.tempo.getSnapshot(),
      summary: this.summary ? { ...this.summary } : null
    };
  }
}

module.exports = StateMachine;
