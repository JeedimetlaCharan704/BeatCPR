# BeatCPR: Comprehensive Design Brief & Technical Specification

## 1. Problem & Who It's For
* **Problem:** During cardiac arrest emergencies or CPR practice, bystanders often lose count or drift away from the recommended compression tempo (100–120 BPM) due to stress and distraction. Traditional phone apps or metronomes force the user to look down at a screen on the floor, breaking focus and interfering with hand placement.
* **Who It's For:** Everyday learners, students, families, lifeguards, and trainees practicing hands-on CPR cadence and cycle timing in their own space on a practice mannequin or pillow.
* **Disclaimer:** *Practice aid only. Not a medical device. Does not detect cardiac arrest, measure compression depth, or replace certified training courses.*

---

## 2. Design Thesis: Why Smart Glasses?
1. **Shares Your View:** The camera sees the practice dummy or surface the user is facing.
2. **Draws in the World:** The target sits at real scale (15 cm) physically anchored to the practice surface, not as a flat screen stuck to the nose.
3. **Leaves Hands & Eyes Free:** Practicing compressions requires both hands on the target and eyes on the practice surface. There are zero menus, zero floating web dashboards, and glanceable status perceptible in under 1 second.

---

## 3. User Flow (Single Linear Loop, Zero Menus)
1. **WELCOME (3s):** Title "BeatCPR" fades in with disclaimer: *"Practice aid. Not a medical device. Take a certified course."* Prompt: *"Look at a flat surface or practice dummy chest. Pinch to place."*
2. **PLACE:** A soft reticle follows gaze across the surface. A pinch gesture (or preview fallback) pins the 15 cm chest target in 3D world space.
3. **READY:** Target illuminates. Prompt: *"Hands on target. Press to begin."* Metronome is armed and silent until first press.
4. **COMPRESS (Main Practice Loop):** Metronome pulses visually and audibly at 110 BPM (target range: 100–120 BPM). Each press computes inter-press interval ($\Delta t$). Real-time color ring shifts:
   - *Green / Teal:* On Tempo (100–120 BPM)
   - *Amber:* Too Fast (>120 BPM, prompt: "Slower")
   - *Blue:* Too Slow (<100 BPM, prompt: "Faster")
   - *Idle:* No press for 2s (gentle pulse cue)
   - Counter increments: "1 / 30", "2 / 30", ..., "30 / 30".
5. **BREATHS:** Upon reaching 30 presses, target dims. A calm prompt shows *"Give 2 breaths"* with a 5-second countdown ring. At 0s, auto-transitions back to COMPRESS for the next cycle.
6. **SUMMARY:** After 3 complete cycles (90 presses) or manual reset/end gesture, displays session result card:
   - Total Compressions (e.g., 90)
   - Average BPM
   - Tempo Accuracy %
   - Best On-Tempo Streak
   - One-line practice tip
   - Prompt: *"Pinch to practice again."*

---

## 4. State Machine Architecture

```mermaid
stateDiagram-v2
    [*] --> WELCOME
    WELCOME --> PLACE : 3s Timer Elapsed
    PLACE --> READY : Pinch on Surface (Target Placed)
    READY --> COMPRESS : First Press Detected
    COMPRESS --> BREATHS : 30 Compressions Completed
    BREATHS --> COMPRESS : 5s Timer Elapsed (Cycle < 3)
    BREATHS --> SUMMARY : 3 Cycles Completed
    SUMMARY --> PLACE : Pinch / Reset Gesture
```

---

## 5. UI & Visual Specification
* **Color Palette:**
  - Background/Empty Space: Additive Black (`#000000`, rendered transparent on SPECS see-through display)
  - Neutral Ring / Cross: High-contrast Pure White (`#FFFFFF`)
  - On-Tempo Active Accent: Luminous Emerald / Teal (`#00E5FF` / `#00E676`)
  - Warning (Fast): Amber (`#FFB300`)
  - Warning (Slow): Soft Cyan/Blue (`#2979FF`)
  - Initial Heart Marker: Warm Crimson (`#FF1744`)
* **Typography:** Clean, sans-serif, high-legibility. Maximum 3 elements visible simultaneously:
  1. Primary State / Guidance Word (e.g., "ON TEMPO", "SLOWER", "BREATHE")
  2. Large Compression Counter (e.g., "18 / 30")
  3. Secondary BPM Readout (e.g., "112 BPM")
* **Motion & Animation:** Precision time-based math (`getTime()`), $150\text{ ms} - 250\text{ ms}$ cubic easing on color transitions to eliminate flickering.

---

## 6. Audio Specification
* **Metronome Click:** Crisp 110 BPM percussion woodblock / click ($545\text{ ms}$ interval).
* **Cycle Milestone Chime:** Distinct harmonic 2-tone chime upon 30th compression.
* **Rescue Breath Cue:** Soft rising tone prompting breaths.
* **Mute Toggle:** Configurable via `Config.AUDIO_MUTED = false`.

---

## 7. Scope Cut-Lines (P1 vs P2)
* **P0 (Non-Negotiable Core):**
  - Surface placement & spatial anchoring
  - 110 BPM metronome & dynamic contracting ring
  - Live tempo scoring engine (green/amber/blue)
  - 30:2 cycle state machine & counter
  - Summary metrics card
  - InputProvider abstraction with reproducible `DEMO_MODE`
* **P1 (Nice to Have):**
  - Sound variation packs
  - Multiple rescue breath cadence options (hands-only CPR mode vs 30:2)
* **Cut First if Time Runs Short:**
  - Extra audio tone options $\rightarrow$ Summary coaching tips text $\rightarrow$ Complex particle effects.

---

## 8. Test Plan & Done Criteria (LEAF & Manual Preview)
| Test ID | Scenario | Expected Preview Behavior |
| :--- | :--- | :--- |
| **TEST-01** | Gaze & Pinch Placement | Raycast hits virtual floor/table; 15 cm target anchors at world position. |
| **TEST-02** | Metronome Timing | Ring contracts exactly every $545\text{ ms}$ ($\pm 5\text{ ms}$). |
| **TEST-03** | Tempo Engine - On Beat | Presses at $545\text{ ms}$ produce green glow and increment accuracy score. |
| **TEST-04** | Tempo Engine - Rush | Presses at $<500\text{ ms}$ (>120 BPM) turn ring amber and display "Slower". |
| **TEST-05** | 30:2 Transition | At 30th press, metronome pauses; 5s countdown circle shows "Give 2 Breaths". |
| **TEST-06** | 3-Cycle Summary | After 90 compressions, summary card displays with total count, avg BPM, and accuracy %. |
| **TEST-07** | `DEMO_MODE` Run-Through | Autonomous execution delivers a complete 3-cycle run for video recording. |

---

## 9. Demo Video Script (< 3:00 Target)
* **0:00 - 0:15 (Hook & Problem):** Learning steady CPR cadence is hard when you are looking down at a phone on the floor instead of keeping your hands and eyes on the practice dummy.
* **0:15 - 1:45 (Uninterrupted Lens Studio Preview Recording):**
  - Show Lens launch with the practice-aid disclaimer.
  - Pinch to place target on the practice surface.
  - Active presses with 110 BPM metronome (noting preview input simulation).
  - Demonstrate adaptive feedback (too fast amber $\rightarrow$ on-tempo teal/green).
  - Transition to "Give 2 breaths" 5-second countdown at count 30.
  - Final summary card showing total presses, average BPM, and tempo accuracy %.
* **1:45 - 2:30 (Design Decisions & Glasses Fit):** Explain spatial anchoring, hands-free ergonomics, zero floating menus, and preview input abstraction.
* **2:30 - 2:55 (Learning & Future Outlook):** Reflection on SnapOS design principles, CLAD agentic workflow, and what's next.
