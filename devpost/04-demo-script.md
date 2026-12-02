# BeatCPR — Demo Video Script (< 3:00)

**Target Length:** 2:45 (must stay under 3:00, public on YouTube)  
**Pre-Recording Setup:** Open `my hackathon project.esproj` in Lens Studio `5.25.1`, select `BeatCPRController` in Scene Hierarchy, check **`demoMode` = ON** (or set `DEMO_MODE = true` in `Assets/Scripts/Config.js`), and open Interactive Preview (`Preview 1`).

---

## 0:00 – 0:15 | Problem & Stakes
- **Visual:** Full-screen title card / kneeling beside a practice pillow or mannequin with a phone on the floor.
- **Voiceover:** *"Practicing CPR cadence is hard when you're trying to follow a phone screen on the floor. Your hands are busy pressing on the chest, and your eyes need to stay on the practice target—not on a flat app."*
- **On-Screen Caption:** `BeatCPR — Hands-free CPR cadence practice for Snap SPECS`  
  *(Small footer caption: `Practice aid only. Not a medical device.`)*

---

## 0:15 – 1:45 | Uninterrupted Lens Studio Preview Recording (`DEMO_MODE`)
*(Record a single continuous take of `Preview 1` from reset through `SUMMARY` — ~70 seconds total.)*

- **0:15 – 0:20 (`WELCOME`):** Lens launches showing the title, disclaimer (`"Practice aid. Not a medical device. Take a certified course."`), and placement prompt.
  - **Voiceover:** *"Everything you're about to see runs live inside Lens Studio's SPECS Preview. In `DEMO_MODE`, press input is simulated so the timing sequence is reproducible."*
- **0:20 – 0:24 (`PLACE` → `READY`):** Reticle locks onto the practice plane ~85 cm ahead, pins the 15 cm chest target with the center cross and start heart marker.
  - **Caption:** `15 cm target anchored at real scale in the world`
- **0:24 – 0:42 (`COMPRESS` Cycle 1 — Off-Tempo to On-Tempo):**
  - First presses run intentionally fast/slow → ring eases smoothly to **Amber (`Slower`)** and **Blue (`Faster`)**.
  - Tempo settles into 105–115 BPM → ring turns **Teal/Green (`ON TEMPO`)**, contracting in sync with the 110 BPM beat while the counter climbs (`1/30` … `30/30`).
  - **Voiceover:** *"Start too fast or too slow and the ring shifts amber or blue. Settle into 100 to 120 BPM and it locks emerald green—with just three glanceable readouts, zero menus."*
- **0:42 – 0:48 (`BREATHS`):** At `30/30`, target dims, cyan countdown arc shrinks over 5 seconds (`"Give 2 breaths — 5s"`).
  - **Caption:** `30:2 cycle transition — target dims automatically`
- **0:48 – 1:26 (Cycles 2 & 3):** Smooth return to `COMPRESS` (`1/30`) for Cycles 2 and 3, building the on-tempo streak.
- **1:26 – 1:45 (`SUMMARY`):** Hold clearly on the **Summary Card** (`Total Compressions: 90`, `Average BPM`, `Tempo Accuracy: 90%`, `Best Streak`, practice tip, `"Pinch to practice again"`).
  - **Voiceover:** *"After three cycles, BeatCPR shows your session metrics—including 90% tempo accuracy—right where you're looking, and one pinch restarts."*
  - **Caption:** **HOLD ON METRIC:** `Tempo Accuracy: 90% | 90 Compressions | Pinch to Practice Again`

---

## 1:45 – 2:30 | Design Decisions & Why Glasses
- **Visual:** Brief split/walkthrough showing Scene Hierarchy (`BeatCPR`, `InputProvider`, `TargetVisuals`, `Config.js`) and `devpost/design-brief.md`.
- **Voiceover:**
  1. **Why Glasses:** *"It shares your view, draws at 15 cm scale on the chest, and leaves both hands and eyes free."*
  2. **Zero Menus:** *"Max three text elements during compressions, high-contrast colors on an additive black-transparent display."*
  3. **Input Abstraction & Honesty:** *"Laptop preview can't sense two-handed compression depth, so `InputProvider` separates `TempoEngine` from SIK pinch, tap/key fallback, and `DEMO_MODE`."*

---

## 2:30 – 2:55 | What I Learned & What's Next
- **Visual:** Terminal showing `node --test tests/beatcpr.test.js` (5/5 passing) + LEAF scenario `beatcpr-welcome-to-place` passing + GitHub repo `devpost/` folder.
- **Voiceover:** *"Planning first with the Devpost `plan-lens` brief, building with CLAD and the Lens Studio MCP, and testing pure tempo logic alongside LEAF made iteration fast and honest. Next on physical SPECS hardware: tuning real hand-tracking cadence detection. Thanks for watching."*
- **On-Screen Caption:** `github.com/<your-repo> | Practice aid only — take a certified course`
