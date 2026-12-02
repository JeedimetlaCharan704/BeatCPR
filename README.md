# BeatCPR

A hands-free CPR cadence practice coach for **Snap SPECS** AR glasses, built with **Lens Studio** and **CLAD** for the *Learn AR with SPECS* hackathon.

> **Disclaimer:** Practice aid only. Not a medical device. Does not detect cardiac arrest, measure compression depth, or replace certified training courses.

## Why Smart Glasses

1. **Shares your view:** Anchors a practice target to the dummy or flat surface you are looking at.
2. **Draws in the world:** Renders a real-scale (~15 cm) target and rhythm ring directly on the practice surface.
3. **Leaves hands and eyes free:** Both hands remain on the practice surface while your eyes stay on the target — zero menus, zero floating dashboards.

## Repository Structure

```text
.
├── Assets/                 # Lens Studio scene and assets
├── Packages/               # SPECS packages (InteractionKit, UIKit, Icons, Motion)
├── devpost/                # Hackathon planning & verification docs
│   ├── 00-capabilities.md  # Setup & Lens Studio preview capability audit
│   ├── 01-design-brief.md  # Detailed design & state-machine specification
│   └── design-brief.md     # Approved brief generated with plan-lens
├── my hackathon project.esproj
├── AGENTS.md
├── CLAUDE.md
└── LICENSE
```

## Prerequisites & Setup

- **Lens Studio:** `5.25.1` (Public, Spectacles/SPECS target platform)
- **AI Build Tooling:** Claude Code or Codex with `ls-clad` (`lens-studio-devs/ls-extensions`) and the `lens-studio` MCP server running inside Lens Studio.

### Running the Project

1. Open `my hackathon project.esproj` in **Lens Studio 5.25.1+**.
2. Verify the MCP server is running via **AI Assistant → AI Model Context Protocol (MCP) → Configure Server**.
3. Open a terminal in this project folder and start **Claude Code** (`claude`) or **Codex** (`codex`), approving the `lens-studio` MCP server when prompted.
4. Build and test from [devpost/design-brief.md](devpost/design-brief.md) and [devpost/01-design-brief.md](devpost/01-design-brief.md) using CLAD.
5. Preview in Lens Studio **Interactive Preview** (`WASD` / `Q`/`E` to move, right-drag to look, click to simulate pinch).
