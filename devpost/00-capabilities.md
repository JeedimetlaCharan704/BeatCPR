# Lens Studio & Preview Capabilities Audit: BeatCPR

**Target Platform:** Snap SPECS (SnapOS)  
**Authoring Tool:** Lens Studio 5.25.0 / 5.24  
**Testing Environment:** Lens Studio Interactive Laptop Preview  
**Audit Date:** November 30, 2026  

---

## 1. Environment & Preview Support Overview

| Capability | Lens Studio Preview Support | Implementation Strategy for BeatCPR |
| :--- | :---: | :--- |
| **6DoF Head / World Tracking** | **Native** (WASD + Q/E + Right-Click Look) | User navigates room; target remains spatially anchored to surface. |
| **Surface / World Placement** | **Native** | Gaze reticle + Pinch-to-place pins the chest target at real-world scale (~15 cm). |
| **Hand Tracking (SIK)** | **Simulated via Mouse** | Mouse click acts as single-hand pinch on Spectacles Interaction Kit (SIK) components. |
| **Compressions Sensing** | **Simulated / Stand-in Required** | True two-handed physical compression depth cannot be sensed via laptop mouse in preview. **Solution:** InputProvider abstraction supporting (1) SIK Pinch / Tap, (2) Keyboard Spacebar trigger, and (3) automated `DEMO_MODE` loop for video capture. |
| **Audio Playback** | **Native** (AudioComponent) | 110 BPM rhythmic click/percussion metronome + transition chimes. |
| **Additive Display Simulation** | **Native** | Black pixels render transparent. High-contrast luminous palette: Teal (`#00E5FF`), Amber (`#FFB300`), Soft Blue (`#448AFF`), White (`#FFFFFF`). |
| **UI & Glanceability** | **Native** (World Transform / Screen Transform) | Maximum 3 simultaneous text elements. Large legible sans-serif anchored above target. |

---

## 2. Input Abstraction Architecture

Because the preview simulates a single hand via mouse, `BeatCPR` decouples input detection from the core resuscitation logic:

```
[Physical Hand (Device)] ──┐
[SIK Mouse Pinch (Preview)] ─┼──> [InputProvider] ──> "onPress()" ──> [TempoEngine] ──> [CPR StateMachine]
[Spacebar / Click Fallback] ─┤
[DEMO_MODE Auto-Simulator] ──┘
```

1. **`SIKInputProvider`:** Subscribes to SIK `Interactable` on the chest target for mouse pinch/click.
2. **`KeyInputProvider`:** Listens for Spacebar/Click in preview for rapid tempo testing.
3. **`DemoSimulatorProvider`:** Deterministically simulates a CPR session (initiates at 92 BPM $\rightarrow$ speeds up to 112 BPM on-tempo $\rightarrow$ delivers 30 compressions $\rightarrow$ pauses for 2 rescue breaths $\rightarrow$ completes 3 cycles $\rightarrow$ triggers summary). Perfect for reproducible, glitch-free demo video recording.

---

## 3. Optical & Ergonomic Constraints (SPECS AR)

* **Field of View (FoV):** SPECS display is approximately $37^\circ \times 32^\circ$. All essential indicators (Target ring, 30-count, BPM) are clustered within a $20\text{ cm}$ radius at $0.8\text{ m} - 1.2\text{ m}$ distance.
* **Hands-Free Priority:** No buttons or floating menus during active resuscitation. Once placed, all transitions are driven by compression count (30:2) and timer.
* **Glanceable Status:** User eyes remain on the patient's chest; feedback is perceived peripherally via color shifts (Green = On-tempo, Amber = Rush, Blue = Drag).
