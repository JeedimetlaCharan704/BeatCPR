// Shared, environment-independent BeatCPR configuration.
const DISCLAIMER_TEXT = "Practice aid. Not a medical device. Take a certified course.";
const TARGET_BPM = 110;
const TARGET_INTERVAL_MS = 60000 / 110;
const MIN_ON_TEMPO_BPM = 100;
const MAX_ON_TEMPO_BPM = 120;
const ROLLING_WINDOW_SIZE = 4;
const IDLE_TIMEOUT_MS = 2000;
// Ignore contacts closer than 180 ms (above 333 BPM) as bounce/noise.
const MIN_PRESS_DEBOUNCE_MS = 180;
const COMPRESSIONS_PER_CYCLE = 30;
const TOTAL_CYCLES = 3;
const WELCOME_DURATION_SEC = 3.0;
const BREATHS_DURATION_SEC = 5.0;
const TARGET_DIAMETER_CM = 15.0;
const DEFAULT_PLACEMENT_DISTANCE_CM = 85.0;
const DEFAULT_PLACEMENT_DROP_CM = 35.0;
const TRANSITION_DURATION_MS = 200;
// auto priority: hand/press -> sik_pinch -> preview_fallback.
const INPUT_MODE = "auto";
// Set true to enable deterministic scripted demo press intervals.
const DEMO_MODE = false;
const AUDIO_MUTED = false;
// RGBA values are normalized for additive display.
const COLORS = {
  BLACK_TRANSPARENT: [0, 0, 0, 0],
  DEEP_CHARCOAL: [0.035, 0.055, 0.07, 1],
  ON_TEMPO: [0, 0.9, 0.46, 1], // #00E676
  ON_TEMPO_CYAN: [0, 0.898, 1, 1], // #00E5FF
  TOO_FAST: [1, 0.702, 0, 1], // #FFB300
  TOO_SLOW: [0.267, 0.541, 1, 1], // #448AFF
  TARGET_HEART: [1, 0.231, 0.361, 1], // #FF3B5C, initial marker only
  NEUTRAL: [1, 1, 1, 1] // #FFFFFF
};
// Three 30-press bouts: begins fast/slow, then settles near 110 BPM.
const DEMO_SCRIPT_INTERVALS_MS = [
  470, 480, 625, 590, 560, 550, 545, 540, 548, 535,
  552, 544, 550, 546, 540, 548, 545, 550, 542, 548,
  545, 550, 540, 548, 545, 552, 544, 548, 545, 550,
  630, 610, 470, 480, 560, 550, 545, 540, 548, 535,
  552, 544, 550, 546, 540, 548, 545, 550, 542, 548,
  545, 550, 540, 548, 545, 552, 544, 548, 545, 550,
  470, 480, 625, 590, 560, 550, 545, 540, 548, 535,
  552, 544, 550, 546, 540, 548, 545, 550, 542, 548,
  545, 550, 540, 548, 545, 552, 544, 548, 545, 550
];

module.exports = {
  DISCLAIMER_TEXT, TARGET_BPM, TARGET_INTERVAL_MS, MIN_ON_TEMPO_BPM,
  MAX_ON_TEMPO_BPM, ROLLING_WINDOW_SIZE, IDLE_TIMEOUT_MS,
  MIN_PRESS_DEBOUNCE_MS, COMPRESSIONS_PER_CYCLE, TOTAL_CYCLES,
  WELCOME_DURATION_SEC, BREATHS_DURATION_SEC, TARGET_DIAMETER_CM,
  DEFAULT_PLACEMENT_DISTANCE_CM, DEFAULT_PLACEMENT_DROP_CM,
  TRANSITION_DURATION_MS, INPUT_MODE, DEMO_MODE, AUDIO_MUTED, COLORS,
  DEMO_SCRIPT_INTERVALS_MS
};
