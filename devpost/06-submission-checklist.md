# Devpost Round 2 Final Submission Guide — BeatCPR

**Deadline:** Monday, December 7, 2026 at 5:00 PM ET  
**Safety Positioning:** *Practice aid. Not a medical device. Take a certified course.*

---

## 1. Upload the Demo Video First (Required for Devpost)

1. Open YouTube (Studio → Create → Upload videos) or Vimeo.
2. Upload **`C:\Users\sudha\OneDrive\Documents\BeatCPR\BeatCPR-Demo-1080p.mp4`** (includes voiceover + genuine `110 BPM` BeatCPR metronome & breath audio SFX).
   - *Optional:* If you prefer recording your own microphone voiceover, upload **`C:\Users\sudha\OneDrive\Documents\BeatCPR\BeatCPR-Demo-NoVoice-1080p.mp4`** instead.
3. Set visibility to **Unlisted** or **Public**, copy the video URL, and paste it into Devpost's **Video Demo Link** field.

---

## 2. Copy-Paste Devpost Form Fields

- **Project Name:** `BeatCPR`
- **Elevator Pitch / Tagline (≤ 200 chars):**  
  `Hands-free 110 BPM CPR cadence coach for Snap SPECS AR glasses — world-locked 3D training manikin, ±55 ms phase-sync dot, and 3-cycle drift tracking. Practice aid only.`
- **Built With:**  
  `snap-specs`, `lens-studio`, `typescript`, `javascript`, `nodejs`, `html5`, `github-actions`
- **"Try it out" Links:**
  - Live Web Showcase & Interactive Tempo Demo: `https://jeedimetlacharan704.github.io/BeatCPR/`
  - GitHub Repository: `https://github.com/JeedimetlaCharan704/BeatCPR`

### About the Project (Paste Directly into Devpost Story Box)

> *Practice aid only — not a medical device. BeatCPR does not detect cardiac arrest, measure compression depth, or replace certified CPR training courses.*

#### Inspiration
When practicing CPR compression rhythm on a dummy or pillow, **both hands are occupied** on the chest. A phone metronome sitting beside the dummy forces you to glance sideways away from your hands. **Snap SPECS** places a lightweight, world-locked `110 BPM` timing anchor directly on the target surface so learners stay focused on rhythm without visual clutter.

#### What It Does
1. **Safety Welcome & One-Pinch Anchor (`WELCOME -> PLACE -> READY`):** Shows a clear practice-aid disclaimer, then lets learners look at a flat surface or practice dummy chest and pinch once to anchor a real-scale `15 cm` world-locked ring.
2. **3D Sculpted Training Manikin (`showPracticePad` toggle):** Procedurally builds a contoured 3D torso, collarbones, neck, oval head, and raised chest cushion (`-0.65 cm` tactile compression rebound per beat) with zero external mesh dependencies—ideal in Lens Studio Preview and easy to toggle off over a real physical manikin.
3. **Real-Time Beat-Phase Sync (`±55 ms`) & Expanding Beat Ripple (`COMPRESS`):** Pulses genuine `110 BPM` audio clicks (`metronome_click.wav`), expands a cyan `BeatRippleRing` per beat, shifts a 12 o'clock `PhaseSyncDot` left/right around the `±55 ms` sweet spot, and scores 4-tap rolling cadence (`ON TEMPO` `100–120 BPM` green, `Faster` `<100 BPM`, `Slower` `>120 BPM`) behind a strictly minimal 3-line HUD (`Status`, `Count`, `BPM`).
4. **`30:2` Rescue Breaths & Cycle-by-Cycle Drift (`BREATHS -> SUMMARY`):** Cues rescue breaths with `breath_cue.wav` and a cyan countdown arc every 30 hits, then logs total compressions, average BPM, **Beat Sync %**, tempo accuracy %, best streak, and **Cycles (`C1–C3`)** drift in a clean summary scorecard.

#### How We Built It
- **Pure Logic Core (`TempoEngine.js`, `StateMachine.js`, `Config.js`):** Decoupled CommonJS timing and cycle analytics tested deterministically in Node.js (`7/7` tests passing automatically in GitHub Actions CI).
- **Procedural 3D Geometry (`TargetVisuals.ts`):** Single shared `makeBeveledPrism(...)` helper generating watertight `CCW`-wound 3D manikin surfaces plus vertex-colored concentric rings and ripple geometry.
- **Automated Lens Studio Verification:** Built and verified in **Lens Studio 5.25.1** (`SPECS 27`, `Preview 1`) using **CLAD**, the `lens-studio` MCP (`VirtualScene`, `RecompileTypeScriptTool`, `PreviewPanelTool`, `RunAndCollectLogsTool`), and two end-to-end **LEAF** test scenarios (`beatcpr-welcome-to-place` & `beatcpr-ready-compress-summary`).

#### Challenges & What We Learned
- **Vertex-color additive shading & winding in Lens Studio:** Unlit `vertexBaseColorMaterial` uses `BlendMode: Disabled` and `CullMode: Back`; we solved smooth opacity fade artifacts on ripple rings by cleanly clamping visibility at `phase >= 0.72` and verifying outward triangle winding mathematically.
- **Designing cleanly for simulator limits:** Lens Studio's desktop Preview simulates a single hand pointer and cannot sense real chest compression force; separating `InputProvider.ts` (SIK `Interactable` / `HandInputData` pinch / `Space` key / `DEMO_MODE`) let us verify full multi-cycle timing honestly without faking physical depth hardware.

#### Accomplishments That We're Proud Of
- **0 TypeScript / 0 runtime errors** across clean Preview 1 boot and full `DEMO_MODE` runs (`90` compressions, `110 BPM` average, **`91%` Beat Sync**, **`90%` Tempo Accuracy**, Best Streak **`26`**, Cycles **`110 / 110 / 110 BPM` steady**).
- **`7 / 7` automated CI tests** + **`2 / 2` LEAF end-to-end scenarios** passing.
- Clean minimal creamy live showcase website + animated Preview GIFs + 1080p walkthrough film.

#### What's Next for BeatCPR
- Hand/chest occlusion tuning and speaker-level testing on physical **Snap SPECS** hardware over a real physical manikin (`showPracticePad = false`).
