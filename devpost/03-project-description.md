# BeatCPR

**BeatCPR** is a hands-free CPR cadence practice coach for **Snap SPECS** AR glasses. *Practice aid only — not a medical device; does not detect cardiac arrest, measure compression depth, or replace certified training.*

### What It Does
Look at a practice dummy or flat surface and pinch to anchor a real-scale 15 cm chest target. Once you begin pressing, BeatCPR pulses an audible and visual 110 BPM metronome ring on the target and scores your rolling tempo across the last four presses: teal/green (`ON TEMPO`, 100–120 BPM), amber (`Slower`, >120 BPM), or blue (`Faster`, <100 BPM). Every 30 presses, the target dims into a 5-second `"Give 2 breaths"` countdown arc before the next cycle. After 3 cycles, a summary card displays total compressions, average BPM, tempo accuracy %, best streak, and a practice tip.

### Who It Is For
Learners and students practicing CPR cadence on a dummy or pillow. Because both hands stay on the practice surface and eyes stay on the target, smart glasses fit naturally where a phone on the floor forces you to look away.

### What I Learned & Tooling Used
Planned with the Devpost `plan-lens` skill (`devpost/design-brief.md`), unit-tested pure `TempoEngine` and `StateMachine` logic in Node.js (5/5 passing), and built in Lens Studio 5.25.1 using **CLAD**, the `lens-studio` MCP (`VirtualScene`, `RecompileTypeScriptTool`, `PreviewPanelTool`, `PreviewInteractTool`, `CapturePanelScreenshotTool`), and **LEAF** (`beatcpr-welcome-to-place` passing, 0 errors).
