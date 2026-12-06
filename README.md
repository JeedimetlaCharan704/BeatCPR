# BeatCPR

[![BeatCPR Unit Tests](https://github.com/JeedimetlaCharan704/BeatCPR/actions/workflows/tests.yml/badge.svg)](https://github.com/JeedimetlaCharan704/BeatCPR/actions/workflows/tests.yml)

A hands-free CPR cadence practice coach for **Snap SPECS** AR glasses, built in **Lens Studio 5.25.1** using **CLAD** (`ls-clad`), the `lens-studio` MCP, and **LEAF**.

> **Disclaimer:** Practice aid only. Not a medical device. BeatCPR does not detect cardiac arrest, measure compression depth, or replace certified CPR training courses.

**[Live Web Showcase & Interactive Tempo Demo](https://jeedimetlacharan704.github.io/BeatCPR/)** · **[Demo Video (`docs/video/beatcpr-demo.mp4`)](docs/video/beatcpr-demo.mp4)** · **[Design Brief](devpost/01-design-brief.md)** · **[Preview Test Log](devpost/02-test-log.md)**

---

## Animated Preview GIFs (`Lens Studio 5.25.1 · Preview 1`)

| Placement & 3D Manikin | Phase-Sync & Beat Ripple (`±55 ms`) | `30:2` Breaths & Cycle-Drift Summary |
| :---: | :---: | :---: |
| ![Placement and 3D Sculpted Manikin](docs/gif/01-place-manikin.gif) | ![Compressions and Phase Sync](docs/gif/02-compress-phase-sync.gif) | ![Breaths and Cycle Summary](docs/gif/03-breaths-summary.gif) |

## Lens Studio `Preview 1` Stills

| Welcome | Place | Ready (3D Manikin) | Compress (`ON TEMPO`) | Breaths (`5s` Arc) | Summary (`91% Beat Sync`) | Isometric 3D Manikin |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| ![Welcome](docs/screenshots/00-welcome.jpg) | ![Place](docs/screenshots/01-place.jpg) | ![Ready](docs/screenshots/02-ready.jpg) | ![Compress On Tempo](docs/screenshots/03-compress-ontempo.jpg) | ![Breaths Countdown](docs/screenshots/04-breaths.jpg) | ![Session Summary](docs/screenshots/05-summary.jpg) | ![Isometric 3D Manikin](docs/screenshots/06-manikin-3d.jpg) |

---

## What Makes BeatCPR Stand Out (Round 2 vs. Round 1 Winner Benchmark)

Inspired by Round 1 1st-place winner [*Footlight*](https://github.com/Marc-Dvci/Footlight)'s discipline (procedural world geometry, stand-in preview toggle, animated README previews, and automated CI checks), **BeatCPR** extends the formula where Snap SPECS delivers irreplaceable value:

- **True Hands-Free Necessity:** During CPR practice, *both hands stay on the chest*. Phones sit on the side and force you to look away; SPECS anchors cues directly onto the target.
- **3D Sculpted Training Manikin (`showPracticePad = true`):** Procedural contoured torso, collarbones, neck, oval head, and raised chest cushion using a single beveled-prism helper (`makeBeveledPrism`) with zero external mesh dependencies and tactile `-0.65 cm` vertical chest rebound per compression. Toggle `showPracticePad` off when using a real physical dummy.
- **Beat-Phase Sync & Expanding Beat Ripple (`±55 ms`):** Beyond static BPM averaging, `PhaseSyncDot` tracks timing offset relative to the `110 BPM` metronome beat, paired with an expanding cyan `BeatRippleRing`.
- **Longitudinal Cycle-by-Cycle Drift:** Tracks per-cycle BPM and fatigue drift across all 3 rounds (`Cycles: 110 / 110 / 110 BPM (Steady +/-0 BPM C1-C3)` in Preview verification) alongside `91%` Beat Sync, `90%` Tempo Accuracy, and `26` best streak.

## For Judges

| Judging Criterion | Where It Lives |
| --- | --- |
| **Design** | World-locked 3-line peripheral HUD (`Status`, `Count`, `BPM` only during compression), additive high-contrast cyan/green/amber cues, toggleable 3D training manikin (`showPracticePad`) |
| **Technical Implementation** | Pure CommonJS timing core (`TempoEngine.js`, `StateMachine.js`) decoupled from Lens Studio TypeScript (`TargetVisuals.ts`, `InputProvider.ts`), single shared `makeBeveledPrism` 3D generator, 7/7 CI unit tests, 2/2 LEAF E2E scenarios |
| **Innovation** | Real-time `±55 ms` beat-phase sync dot + expanding wave ripple + per-cycle drift analytics built specifically around a both-hands-occupied task |
| **Presentation** | Unedited Preview 1 GIFs & stills, interactive browser cadence coach + demo video at [jeedimetlacharan704.github.io/BeatCPR](https://jeedimetlacharan704.github.io/BeatCPR/), transparent [Capabilities & Limits](devpost/00-capabilities.md) |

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
.github/workflows/tests.yml     # Automated Node 24 CI running pure-logic unit tests
Assets/Scripts/
├── Config.js                  # Thresholds, phase-sync tolerance (±55 ms), 3D manikin dimensions, colors
├── TempoEngine.js             # Rolling-BPM scorer (4 intervals), Beat Sync % phase tracking & drift
├── StateMachine.js            # WELCOME -> PLACE -> READY -> COMPRESS -> BREATHS -> SUMMARY + cycleBpms
├── InputProvider.ts           # SIK Interactable + HandInputData pinch + preview click/key + DEMO_MODE
├── TargetVisuals.ts           # Procedural 3D sculpted manikin, BeatRippleRing, PhaseSyncDot & dip rebound
├── AudioController.ts         # 110 BPM click, 30-count chime, and breath cue (procedural WAVs)
├── UIController.ts            # Glanceable world-space Text3D (max 3 elements during COMPRESS)
├── SummaryController.ts       # End-of-session metrics card + Cycle Drift & Beat Sync %
├── BeatCPRController.ts       # Main orchestrator coordinating StateMachine and views
├── BeatCPRWelcomeScenario.ts  # LEAF scenario 1 (beatcpr-welcome-to-place)
├── BeatCPRFlowScenario.ts     # LEAF scenario 2 (beatcpr-ready-compress-summary)
└── LeafIndex.ts               # LEAF scenario registry
```

---

## Unit Tests

Run the pure logic suite with Node.js (also verified automatically via `.github/workflows/tests.yml`):

```bash
node --test tests/beatcpr.test.js
```

Covers tempo states (`ON_TEMPO`, `TOO_FAST`, `TOO_SLOW`, `IDLE`), debounce, 4-interval rolling BPM, breath-gap interval isolation, `±55 ms` beat-phase sync lock %, cycle-by-cycle BPM drift tracking across 3 cycles, early end, restart, reset, and 3D manikin / rebound config invariants (7 passing tests).

---

## Limitations & What Is Simulated in Preview

- **3D training manikin stand-in:** `TargetVisuals` draws a procedural 3D sculpted CPR training manikin (`ManikinTorsoCrown`, `PracticeTorsoBase`, `ManikinNeck`, `ManikinHeadLower`/`ManikinHeadCrown`, `ManikinCollarLeft`/`ManikinCollarRight`, `PracticePadOutline`, and `PracticeChestCushion`, `showPracticePad = true` default) as a tabletop stand-in in Preview 1; uncheck `showPracticePad` when using physical glasses on a real dummy.
- **Compression input simulation:** Lens Studio's laptop Interactive Preview simulates a single hand via mouse/key events and cannot measure real two-handed chest compression force or depth. In the Dec 6 Interactive Preview pass, `PreviewInteractTool` poke on `ChestTarget` timed out, while the `Space` key fallback, deterministic `DEMO_MODE`, and both LEAF scenarios ran cleanly end-to-end.
- **Surface placement fallback:** If tracked AR planes are unavailable in the preview room, placement falls back deterministically along the camera gaze ray (`DEFAULT_PLACEMENT_DISTANCE_CM`, `DEFAULT_PLACEMENT_DROP_CM`).
- **Audio playback:** Runtime logs confirm all three procedural WAV files (`metronome_click.wav`, `cycle_chime.wav`, `breath_cue.wav`) load cleanly; hardware speaker testing is pending physical SPECS access.
- **Windows OneDrive note:** Clone outside OneDrive-synced folders (or pause OneDrive) so OneDrive's sync locks do not interfere with Lens Studio's `Cache/TypeScript` folder.

---

## License

[MIT](LICENSE)
