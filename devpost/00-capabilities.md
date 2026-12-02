# Lens Studio & Preview Capabilities Audit: BeatCPR

**Target Platform:** Spectacles / Snap SPECS (`targetPlatform: Spectacles`)  
**Authoring Tool:** Lens Studio `5.25.1` (`Public`, coreVersion `387`, clientVersion `14.31`)  
**Template:** `Base Template` (`Lens Studio 5.25.1.26112106`)  
**Testing Environment:** Lens Studio Interactive Preview  
**Audit Date:** December 2, 2026  

---

## 1. Setup & Tooling Status (Verified)

- **Lens Studio Installation & Sign-In:** Verified `Lens Studio 5.25.1` installed (`C:\Program Files\Snap Inc\Lens Studio\Lens Studio.exe`) and signed in.
- **SPECS Project Created:** `C:\Users\sudha\OneDrive\Documents\BeatCPR\my hackathon project\my hackathon project.esproj` verified with `targetPlatform: Spectacles` and `lensClientCompatibilities: [Spectacles]`.
- **Included Packages:** `InteractionKit.lspkg`, `UIKit.lspkg`, `Icons.lspkg`, `Motion.lspkg`.
- **Devpost Learn Skill Pack (`plan-lens`):** Installed (`~\AppData\Local\Programs\antigravity\.agents\skills\plan-lens`).
- **CLAD Plugin (`ls-clad@ls-extensions` v1.1.0):** Installed and enabled in Claude Code (`claude plugin list`) and installed in Codex (`C:\Users\sudha\.codex\plugins\cache\ls-extensions\ls-clad\1.1.0`).
- **`lens-studio` MCP Server:** Configured by Lens Studio in `.mcp.json` and `.codex/config.toml` on `http://localhost:50041/mcp`. `claude mcp list` detects it (`Pending approval — run claude to approve` interactively).

---

## 2. Capabilities to Verify via `lens-studio` MCP (in Claude Code / Codex)

> Note: Phase 2/3 execution runs in Claude Code or Codex with `lens-studio` MCP and `ls-clad`. No Lens runtime APIs are assumed before MCP inspection in that session.

| Capability | Status | Planned Verification / Fallback Strategy |
| :--- | :---: | :--- |
| **Surface / World Placement** | Pending MCP check in CLAD | Verify World/Surface placement and gaze reticle raycasting in Interactive Preview. |
| **Hand Tracking / SIK Pinch** | Pending MCP check in CLAD | Verify `InteractionKit.lspkg` (SIK) mouse-pinch simulation in Interactive Preview. |
| **Press / Compression Input** | Preview Fallback Planned | Physical two-handed compression depth/force cannot be sensed via mouse in preview. `InputProvider` abstraction: (a) hand/press if reliably supported, (b) SIK pinch/tap, (c) preview click/key fallback + deterministic `DEMO_MODE`. |
| **Audio Playback** | Pending MCP check in CLAD | Verify `AudioComponent` playback for 110 BPM click and breath/cycle chimes. |
| **Text / UI & Materials** | Pending MCP check in CLAD | Verify world-space Text components and additive materials (black = transparent). |

---

## 3. Input Abstraction Plan (Preview Honesty)

Because Interactive Preview drives interactions via mouse/keyboard rather than physical two-handed chest compressions, `BeatCPR` decouples press input from tempo logic:

```text
[SIK Pinch / Hand Event] ───┐
[Preview Click / Key] ──────┼──> [InputProvider] ──> "press" ──> [TempoEngine] ──> [StateMachine]
[DEMO_MODE Auto-Simulator] ─┘
```

Any preview limitations discovered during MCP inspection and vertical-slice verification will be recorded here honestly without faking sensor support.
