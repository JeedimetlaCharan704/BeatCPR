const test = require('node:test');
const assert = require('node:assert/strict');
const Config = require('../Assets/Scripts/Config');
const TempoEngine = require('../Assets/Scripts/TempoEngine');
const StateMachine = require('../Assets/Scripts/StateMachine');

test('tempo states, debounce, and rolling BPM', () => {
  const e = new TempoEngine();
  assert.equal(e.getSnapshot().tempoState, 'READY');
  e.startCycle();
  e.recordPress(0);
  e.recordPress(180); // debounce lower bound accepted
  assert.equal(e.getSnapshot().tempoState, 'TOO_FAST');
  const count = e.getSnapshot().totalPresses;
  e.recordPress(200);
  assert.equal(e.getSnapshot().totalPresses, count);
  e.recordPress(780); // 600 ms -> 100 BPM, on-tempo boundary
  assert.equal(e.getSnapshot().tempoState, 'ON_TEMPO');
  e.recordPress(1280); // 500 ms -> 120 BPM
  e.recordPress(1830);
  e.recordPress(2380);
  assert.equal(e.getSnapshot().intervals.length, Config.ROLLING_WINDOW_SIZE);
  assert.ok(Math.abs(e.getSnapshot().rollingBpm - 60000 / ((600 + 500 + 550 + 550) / 4)) < 0.001);
  e.recordPress(2981); // 601ms -> slow
  assert.equal(e.getSnapshot().tempoState, 'TOO_SLOW');
});

test('idle timeout updates state and guidance', () => {
  const e = new TempoEngine(); e.startCycle(); e.recordPress(100);
  assert.equal(e.tick(2099).tempoState, 'READY');
  assert.equal(e.tick(2100).tempoState, 'IDLE');
  assert.equal(e.getSnapshot().guidance, 'Keep going');
});

test('accuracy and breath gap isolation', () => {
  const e = new TempoEngine(); e.startCycle();
  e.recordPress(0); e.recordPress(545); e.recordPress(1090);
  assert.equal(e.getSnapshot().accuracyPercent, 100);
  e.startCycle(); e.recordPress(10000);
  assert.equal(e.getSnapshot().scoredPresses, 2);
  assert.equal(e.getSnapshot().lastPressMs, 10000);
});

test('30-count cycle transitions and three-cycle summary', () => {
  const sm = new StateMachine();
  sm.update(3000); assert.equal(sm.getSnapshot().state, 'PLACE');
  sm.onPlaced(); assert.equal(sm.getSnapshot().state, 'READY');
  let now = 0;
  for (let cycle = 1; cycle <= 3; cycle += 1) {
    for (let n = 0; n < 30; n += 1) { now += 545; sm.onPress(now); }
    assert.equal(sm.getSnapshot().state, 'BREATHS');
    if (cycle < 3) {
      sm.update(5000, now + 5000);
      assert.equal(sm.getSnapshot().state, 'COMPRESS');
      now += 5000;
    } else {
      sm.update(5000, now + 5000);
    }
  }
  const s = sm.getSnapshot();
  assert.equal(s.state, 'SUMMARY');
  assert.deepEqual({ total: s.summary.totalCompressions, cycles: s.summary.cyclesCompleted }, { total: 90, cycles: 3 });
  assert.ok(s.summary.practiceTip.length > 0);
});

test('early end, restart, and full reset', () => {
  const sm = new StateMachine();
  sm.onEndEarly(); assert.equal(sm.getSnapshot().state, 'SUMMARY');
  assert.equal(sm.getSnapshot().summary.totalCompressions, 0);
  sm.onRestart();
  assert.equal(sm.getSnapshot().state, 'PLACE');
  assert.equal(sm.getSnapshot().totalCompressions, 0);
  assert.equal(sm.getSnapshot().tempo.totalPresses, 0);
  sm.onReset();
  assert.equal(sm.getSnapshot().state, 'WELCOME');
});

test('config practice pad dimensions, rebound timing, and cycle numbers stay consistent', () => {
  assert.ok(Config.PAD_WIDTH_CM >= Config.TARGET_DIAMETER_CM);
  assert.ok(Config.PAD_DEPTH_CM >= Config.PAD_CHEST_SIZE_CM);
  assert.ok(Config.PRESS_FLASH_DURATION_SEC > 0 && Config.PRESS_REBOUND_DROP_CM > 0);
  const sm = new StateMachine();
  sm.update(Config.WELCOME_DURATION_SEC * 1000);
  sm.onPlaced();
  let t = 1000;
  for (let i = 0; i < Config.COMPRESSIONS_PER_CYCLE; i += 1) {
    t += 545;
    sm.onPress(t);
  }
  const breathSnap = sm.getSnapshot();
  assert.equal(breathSnap.state, 'BREATHS');
  assert.equal(breathSnap.cycle, 1);
  sm.update(Config.BREATHS_DURATION_SEC * 1000, t + Config.BREATHS_DURATION_SEC * 1000);
  const nextSnap = sm.getSnapshot();
  assert.equal(nextSnap.state, 'COMPRESS');
  assert.equal(nextSnap.cycle, 2);
});

test('phase sync tracking and cycle-by-cycle drift analysis', () => {
  const e = new TempoEngine();
  e.startCycle();
  e.recordPress(0);
  assert.equal(e.recordPress(545).phaseStatus, 'LOCKED');
  assert.equal(e.recordPress(1000).phaseStatus, 'EARLY'); // 455 ms -> -90 ms early
  assert.equal(e.recordPress(1650).phaseStatus, 'LATE');  // 650 ms -> +105 ms late
  assert.ok(Math.abs(e.getSnapshot().phaseLockPercent - (100 / 3)) < 0.01);

  const sm = new StateMachine();
  sm.update(Config.WELCOME_DURATION_SEC * 1000);
  sm.onPlaced();
  let t = 0;
  // Cycle 1 around ~115 BPM, Cycle 2 around ~104 BPM
  for (let i = 0; i < 30; i += 1) { t += 520; sm.onPress(t); }
  sm.update(Config.BREATHS_DURATION_SEC * 1000, t + 5000);
  t += 5000;
  for (let i = 0; i < 30; i += 1) { t += 575; sm.onPress(t); }
  sm.onEndEarly();
  const sum = sm.getSnapshot().summary;
  assert.equal(sum.cycleBpms.length, 2);
  assert.ok(sum.driftNote.includes('Slowed'));
});
