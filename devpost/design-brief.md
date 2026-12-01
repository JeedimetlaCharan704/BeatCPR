---
status: approved
name: BeatCPR
platform: SPECS
---

# Design brief: BeatCPR

## The one spatial moment
The user kneels beside a training dummy or flat practice surface; the Lens pins a luminous 15 cm target on the practice chest that pulses at 110 BPM, shifting to calm teal/green when presses are on-tempo and amber when rushing, keeping their hands pressing and eyes on the practice target.

## Why it belongs on glasses
- **Uses:** Shares your view, draws in the world, leaves your body free.
- **Why it's better than the phone or laptop version:** During CPR practice, both hands are occupied pressing on the practice surface, and eyes need to stay on the target area. A phone on the floor forces the learner to look away and breaks focus. Smart glasses place the cadence guide directly on the practice surface hands-free.

## Product or overlay
- **Type:** Overlay on a practice surface or training mannequin.
- **What the real version would sense:** Hand-position target area on a practice surface and compression press cadence.
- **Stand-in for the preview:** Soft reticle follows gaze; user pinches to place the 15 cm target on any surface. Compressions in preview are driven by mouse pinch/click, key input, or the integrated `DEMO_MODE` auto-simulator.

## Where things live
- **Where the user is looking during the main task:** Looking downward at the practice target at roughly 0.8 m to 1.0 m distance.
- **Chest Target:** Anchored to the practice surface, 15 cm diameter, glowing reticle with inner target cross and contracting tempo ring.
- **Count & Status HUD:** Floats near (not covering) the target, facing the user. Maximum 3 text elements at once: state word (e.g., "ON TEMPO" / "FASTER" / "SLOWER"), large count ("14 / 30"), and small BPM readout ("112 BPM").
- **Rescue Breath Indicator:** Appears over the dimmed target after 30 presses: "Give 2 breaths" with a 5-second countdown ring.

## Hands and input
- **Placement:** Gaze + Pinch gesture to anchor target.
- **Active Compressions:** Hands press on target. In preview: mouse pinch on target, spacebar press, or automated `DEMO_MODE`.
- **Target Size:** 15 cm wide interactive hit-box, large and forgiving.
- **Voice:** Muted by default to ensure privacy; all cues delivered via spatial audio and visual ring.

## When things show
- **Welcome / Disclaimer:** Shows for 3 seconds on launch, then fades out.
- **Reticle:** Visible during placement; hides once placed.
- **Target & Metronome Ring:** Appears upon placement; pulses at 110 BPM.
- **Rescue Breath Prompt:** Shows immediately upon the 30th compression; hides after 5 seconds or upon next compression.
- **Summary Card:** Appears after 3 cycles (90 compressions) or manual reset gesture.

## Done criteria
Each one can be checked in Lens Studio's preview:
1. **Target Placement:** Looking at a surface and pinching pins the 15 cm glowing target at that 3D location.
2. **110 BPM Metronome:** The concentric ring smoothly contracts and pulses in sync with an audible 110 BPM click.
3. **Live Tempo Feedback:** Compressing on tempo (100–120 BPM) shifts the ring to emerald green; compressing too fast (>120 BPM) shifts to amber with "Slower"; compressing too slow (<100 BPM) shifts to blue with "Faster".
4. **30:2 Resuscitation Cycle:** The counter increments from 1 to 30 with each press. At 30, it transitions to a 5-second "Give 2 Breaths" indicator, then resets for the next cycle.
5. **Session Summary Card:** Completing 3 cycles displays total compressions, average BPM, tempo accuracy %, and a "Pinch to practice again" reset.
6. **DEMO MODE Toggle:** Enabling `DEMO_MODE` plays an automated, realistic demonstration sequence without manual clicks.

## Out of scope
- Medical diagnostic claims or depth-sensing claims (strictly a training aid).
- Complex multi-menu navigation or settings panels.
- Persistent cross-session cloud storage.

## Risks and open questions
- *Preview compression simulation:* Physical two-handed force cannot be felt by a mouse. Mitigated via clear `InputProvider` abstraction and reproducible `DEMO_MODE` for video capture.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview.
- Use Spectacles Interaction Kit (SIK) for interactive target placement.
- Additive display: Black is transparent. High contrast teal (`#00E5FF`), amber (`#FFB300`), blue (`#448AFF`), and white (`#FFFFFF`).
- Zero floating menus during active state. Max 3 text elements visible at once.
- Frame-rate independent timing using `getTime()`.
