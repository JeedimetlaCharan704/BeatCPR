# BeatCPR

A hands-free CPR cadence practice coach for **Snap SPECS** AR glasses, built in **Lens Studio 5.25.1** using **CLAD** (`ls-clad`), the `lens-studio` MCP, and **LEAF**.

> **Disclaimer:** Practice aid only. Not a medical device. BeatCPR does not detect cardiac arrest, measure compression depth, or replace certified CPR training courses.

**[Live Web Showcase & Interactive Tempo Demo](https://jeedimetlacharan704.github.io/BeatCPR/)** · **[Will It Ship? Live Review Pitch](devpost/05-will-it-ship-pitch.md)** · **[Design Brief](devpost/01-design-brief.md)** · **[Preview Test Log](devpost/02-test-log.md)**

---

## Lens Studio `Preview 1` Captures

| Welcome | Place | Ready (Practice Pad) | Compress (`ON TEMPO`) | Breaths (`5s` Arc) | Summary |
| :---: | :---: | :---: | :---: | :---: | :---: |
| ![Welcome](docs/screenshots/00-welcome.jpg) | ![Place](docs/screenshots/01-place.jpg) | ![Ready](docs/screenshots/02-ready.jpg) | ![Compress On Tempo](docs/screenshots/03-compress-ontempo.jpg) | ![Breaths Countdown](docs/screenshots/04-breaths.jpg) | ![Session Summary](docs/screenshots/05-summary.jpg) |

---

## Who It Is For

Everyday learners, students, instructors, and anyone practicing CPR compression tempo and 30:2 cycle timing on a training dummy or flat practice surface in their own space.

---

## Why Smart Glasses

1. **Shares your view:** Anchors a practice target to the dummy or flat surface in front of you.
2. **Draws in the world:** Renders a real-scale 15 cm chest target, concentric 110 BPM metronome ring, and rescue-breath countdown ring directly on the practice surface.
3. **Leaves hands and eyes free:** Both hands remain on the practice surface while your eyes stay on the target — zero menus, zero floating dashboards, and at most three glanceable text elements (`Status`, `Count`, `BPM`) visible during compressions.

---

## How to Run (Lens Studio Preview)

### Prerequisites
- **Lens Studio `5.25.1`** (Public, `targetPlatform: Spectacles`)
- **Node.js** (tested on `v24.16.0`) for pure-logic unit tests

### Open & Preview
1. Open [my hackathon project.esproj](my%20hackathon%20project.esproj) in **Lens Studio 5.25.1**.
2. Wait for TypeScript compilation to finish cleanly.
3. Open **Interactive Preview** (`Preview 1` on `SPECS 27`).
   - Move with `WASD` / `Q` / `E`, look with right-drag, and click (or press a key) to simulate a pinch/press.
4. **Toggle `DEMO_MODE` (for reproducible walkthroughs & video capture):**
   - **Option A (Inspector):** Select `BeatCPR -> BeatCPRController` in the Scene Hierarchy and toggle the **`demoMode`** checkbox.
   - **Option B (Config):** In [Assets/Scripts/Config.js](Assets/Scripts/Config.js), set `const DEMO_MODE = true;` (default is `false`).
   - **Mute Audio:** Toggle `audioMuted` on `AudioController` or set `AUDIO_MUTED = true` in [Config.js](Assets/Scripts/Config.js).

### Controls
- **Gaze + Pinch / Click (in `PLACE`):** Anchors the 15 cm chest target on the surface.
- **Pinch / Click / Space (in `READY` / `COMPRESS`):** Logs each compression press and updates live tempo state (`ON TEMPO` 100–120 BPM, `Faster` < 100 BPM, `Slower` > 120 BPM).
- **`E` key:** Ends the current session early and opens the Summary card.
- **`R` key:** Resets back to `WELCOME`.
- **`D` key:** Toggles `DEMO_MODE` live in Preview without editing Inspector settings.
- **Pinch / Click (in `SUMMARY`):** Restarts a new practice round at `PLACE`.
- **Virtual Practice Cushion Stand-In:** Select `BeatCPR -> TargetVisuals` and toggle `showPracticePad` (`true` by default for Preview context; uncheck when practicing on a real physical manikin or pillow).

---

## Architecture

Pure timing and cycle logic are separated from Lens Studio rendering so they can be unit-tested in Node.js while executing identically in the Lens runtime:

```text
Assets/Scripts/
├── Config.js                  # All thresholds, timing, geometry sizes, colors, DEMO_MODE flag
├── TempoEngine.js             # Pure rolling-BPM scorer (last 4 intervals), idle & accuracy %
├── StateMachine.js            # Pure WELCOME -> PLACE -> READY -> COMPRESS -> BREATHS -> SUMMARY loop
├── InputProvider.ts           # SIK Interactable + HandInputData pinch + preview click/key + DEMO_MODE
├── TargetVisuals.ts           # Procedural MeshBuilder 15 cm rings, cross, start heart, 200 ms color easing
├── AudioController.ts         # 110 BPM click, 30-count chime, and breath cue (procedural WAVs)
├── UIController.ts            # Glanceable world-space Text3D (max 3 elements during COMPRESS)
├── SummaryController.ts       # End-of-session metrics card (hidden during active flow)
├── BeatCPRController.ts       # Main orchestrator coordinating StateMachine and views
├── BeatCPRWelcomeScenario.ts  # LEAF scenario 1 (beatcpr-welcome-to-place)
├── BeatCPRFlowScenario.ts     # LEAF scenario 2 (beatcpr-ready-compress-summary)
└── LeafIndex.ts               # LEAF scenario registry
```

---

## Unit Tests

Run the pure logic suite with Node.js:

```bash
node --test tests/beatcpr.test.js
```

Covers tempo states (`ON_TEMPO`, `TOO_FAST`, `TOO_SLOW`, `IDLE`), debounce, 4-interval rolling BPM, breath-gap interval isolation, 30-count cycle transitions across 3 cycles, summary metrics, early end, restart, reset, and practice pad / rebound config invariants (6 passing tests).

---

## Limitations & What Is Simulated in Preview

- **Virtual practice pad stand-in:** `TargetVisuals` draws a procedural `PracticeTorsoBase`, `PracticePadOutline`, and `PracticeChestCushion` underneath the 15 cm ring (`showPracticePad = true` default) as a virtual stand-in so the target surface is immediately clear in Preview 1; disable `showPracticePad` when using physical glasses on a real manikin or pillow.
- **Compression input simulation:** Lens Studio's laptop Interactive Preview simulates a single hand via mouse/key events and cannot measure real two-handed chest compression force or depth. `InputProvider` abstracts input cleanly (`HandInputData` pinch / `Interactable` / preview tap & key fallback / deterministic `DEMO_MODE`) without faking physical depth sensing.
- **Surface placement fallback:** If tracked AR planes are unavailable in the preview room, placement falls back deterministically along the camera gaze ray (`DEFAULT_PLACEMENT_DISTANCE_CM`, `DEFAULT_PLACEMENT_DROP_CM`) so placement remains reliable in preview.
- **Audio playback:** Runtime logs confirm all three procedural WAV files (`metronome_click.wav`, `cycle_chime.wav`, `breath_cue.wav`) load cleanly; speaker output depends on local system audio settings.
- **Windows OneDrive note:** Clone outside OneDrive-synced folders (or pause OneDrive / set *Always keep on this device*) so OneDrive's `ReadOnly` ReparsePoint sync locks never block Lens Studio's `Cache/TypeScript` folder.

---

## License

[MIT](LICENSE)
