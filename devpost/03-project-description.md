# BeatCPR

**BeatCPR** is a hands-free CPR cadence practice coach for **Snap SPECS** AR glasses. *Practice aid only — not a medical device; does not detect cardiac arrest, measure compression depth, or replace certified training.*

### What It Does
Look at a practice dummy or flat surface and pinch once to anchor a real-scale 15 cm chest target on top of a toggleable, procedural **3D sculpted training manikin** (`showPracticePad = true` for tabletop practice, toggleable off over a real physical manikin). Once you begin pressing, BeatCPR pulses an audible `110 BPM` WAV metronome click alongside an expanding cyan **BeatRippleRing**, a 12 o'clock **PhaseSyncDot** (`±55 ms` beat-lock window), `-0.65 cm` vertical chest-cushion compression rebound, and a 4-press rolling tempo scorer: emerald green (`ON TEMPO`, `100–120 BPM`), amber (`Slower`, `>120 BPM`), or blue (`Faster`, `<100 BPM`). Every 30 presses, a chime and cyan countdown arc cue rescue breaths before the next cycle. After 3 cycles, the summary card logs total compressions, average BPM, **Beat Sync %**, tempo accuracy %, best streak, **Cycle-by-Cycle Drift** (`C1–C3`), and a practice tip.

### Who It Is For
Learners and students practicing CPR cadence on a dummy or flat surface. Because both hands stay on the practice chest and eyes stay on the target, smart glasses fit naturally where a phone beside the manikin forces you to look away.

### What I Learned & Tooling Used
Planned with the Devpost `plan-lens` skill (`devpost/01-design-brief.md`), unit-tested pure `TempoEngine` and `StateMachine` logic in Node.js (7/7 passing with automated GitHub Actions CI), and built in **Lens Studio 5.25.1** using **CLAD**, the `lens-studio` MCP (`VirtualScene`, `RecompileTypeScriptTool`, `PreviewPanelTool`, `CapturePanelScreenshotTool`, `RunAndCollectLogsTool`), and **LEAF** (`beatcpr-welcome-to-place` and `beatcpr-ready-compress-summary` both passing, 0 compile/runtime errors).
