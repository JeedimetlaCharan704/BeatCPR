# Lens Studio & Preview Capabilities Audit: BeatCPR

**Target Platform:** Snap SPECS (SnapOS)  
**Authoring Tool:** Lens Studio (Installation / MCP Inspection Pending)  
**Testing Environment:** Lens Studio Interactive Preview  
**Audit Date:** December 1, 2026  

---

## 1. Setup & Tooling Status

- **Devpost Learn Skill Pack (`plan-lens`):** Installed (`~\AppData\Local\Programs\antigravity\.agents\skills\plan-lens`).
- **CLAD Plugin (`ls-clad@ls-extensions`):** Installed v1.1.0 for Claude Code and Codex.
- **Lens Studio & `lens-studio` MCP:** Pending Lens Studio installation, sign-in, and SPECS Base Template creation in `Documents\BeatCPR`.
- **API Verification:** No Lens Studio APIs have been assumed or verified via MCP yet. Once `Documents\BeatCPR` is open in Lens Studio and connected to Claude Code / Codex, Phase 0 MCP inspection must verify and update this table.

---

## 2. Capabilities to Verify via `lens-studio` MCP

| Capability | Status | Planned Verification / Fallback Strategy |
| :--- | :---: | :--- |
| **SPECS Base Template & Version** | Pending MCP check | Confirm Lens Studio version (5.25.0 or 5.23.2 fallback) and SPECS template structure. |
| **Surface / World Placement** | Pending MCP check | Verify World/Surface placement and gaze reticle raycasting in Interactive Preview. |
| **Hand Tracking / SIK Pinch** | Pending MCP check | Verify SIK `Interactable` mouse-pinch simulation in Interactive Preview. |
| **Press / Compression Input** | Preview Fallback Planned | Physical two-handed compression depth/force cannot be sensed via mouse in preview. Planned `InputProvider` abstraction: (a) hand/press if reliably supported, (b) SIK pinch/tap, (c) preview click/key fallback + deterministic `DEMO_MODE`. |
| **Audio Playback** | Pending MCP check | Verify `AudioComponent` playback for 110 BPM click and breath/cycle chimes. |
| **Text / UI & Materials** | Pending MCP check | Verify world-space Text components and additive materials (black = transparent). |

---

## 3. Input Abstraction Plan (Preview Honesty)

Because Interactive Preview drives interactions via mouse/keyboard rather than physical two-handed chest compressions, `BeatCPR` decouples press input from tempo logic:

```
[SIK Pinch / Hand Event] ───┐
[Preview Click / Key] ──────┼──> [InputProvider] ──> "press" ──> [TempoEngine] ──> [StateMachine]
[DEMO_MODE Auto-Simulator] ─┘
```

Any preview limitations discovered during MCP inspection and slice verification will be recorded here honestly without faking sensor support.
