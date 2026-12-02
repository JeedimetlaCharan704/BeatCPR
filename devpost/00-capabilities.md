# BeatCPR Lens Studio Capabilities Audit

**Phase:** 0 capability verification only; no app/game scripts added.  
**Project:** Base Template, Lens Studio 5.25.1, SPECS target.  
**Audit date:** December 2, 2026.

## Direct observations

- The edit scene has roots `ThemeManager` (ScriptComponent), `Camera Object` (Camera + DeviceTracking), `Lighting` (two LightSource children), and `InteractionKit` (`[REQUIRED] Core` and `[OPTIONAL] Visuals` children). Camera Object has zero local position/rotation and unit scale.
- `ListInstalledPackagesTool` reports four installed packages: InteractionKit, UIKit, Icons, Motion. Their returned package readmes state UIKit depends on InteractionKit and its documented responsibilities include visual controls, panels, text entry, layout, scrolling, and dialogs. Icons are PNG textures; Motion is a tween engine.
- The visible preview was listed as device `SPECS 27`, `Preview 1`, but its input state was `Preview is Paused`. Runtime behavior could not be demonstrated during this audit.
- `leaf_status` reports `pluginInstalled: false` and recommends Leaf package 4.0.0+. `list_leaf_scenarios(onDevice:false)` fails because the LEAF plugin is not installed. Therefore no scenarios or preview execution path could be observed. The MCP tool description says ordinary preview scenarios reset the lens and run in preview, but this is tool documentation, not a project test.
- `QueryLensStudioKnowledgeBase` failed because Lens Studio is not logged in. No claims below rely on that query.
- `.virtual-scene.json` contains a versioned scene snapshot with scene objects, transforms, and components and is used by the scene MCP documentation as its read snapshot. It is ignored as generated MCP/editor state.

## API and preview capability evidence

| Area | Verified evidence | Interactive Preview conclusion |
|---|---|---|
| Placement and raycasting | `Support/StudioLib.d.ts` declares `DeviceTracking`, deprecated `DeviceTracking.raycastWorldMesh`, and `WorldRaycast.raycastWorldMesh`, `raycastPlanes` (including screen-position variants); it declares `WorldQueryModule`. | API declarations establish available APIs, not successful surface hits in this paused preview. Placement/raycasting remains unverified here; retain a deterministic placement/demo fallback until exercised. |
| Hands and pinch | StudioLib declares pinch gesture event types. Installed InteractionKit readme describes interactors, targeting and manipulation, and requires its scene infrastructure for hover/trigger events. | No hand tracking or pinch was exercised. `SIK HandInputData`, `Pinch`, `Interactable`, and `Interactor` support in this specific preview is not confirmed by an observed run. Mouse-pinch simulation remains unverified. |
| Mouse/key fallback | MCP exposes `InjectPreviewGesture` for tap/touch/key/text input into a named preview. | This proves the preview control tool can inject input, not that Lens runtime receives a particular mouse/key event. Runtime fallback remains planned, not verified. |
| Audio | `Support/editor.d.ts` declares `AudioTrackAsset` and `AudioComponent` editor asset/component types. | No audio asset or playback was present/tested; playback in preview is unverified. |
| Text, UI, meshes, materials | `Support/StudioLib.d.ts` declares runtime `Text`, `Text3D`, and material/visual types. `Support/editor.d.ts` declares `Text`, `RenderMeshVisual`, and additive `BlendMode.Add`. Installed UIKit readme documents world-space spatial UI and text entry. | Declarations/package docs establish authoring surfaces only. No generated text, primitive mesh, or black-transparent additive material was rendered in the paused preview. |
| LEAF | `leaf_status` and scenario-list result above. | LEAF is unavailable until its plugin/package is installed; scenario discovery and execution could not be verified. |

## Input abstraction plan (practice aid)

BeatCPR is a CPR practice aid. Keep timing/state logic independent of the physical input source:

```text
[Hand / SIK event] ───────┐
[Preview click / key] ────┼──> InputProvider ──> press ──> TempoEngine ──> StateMachine
[DEMO_MODE simulator] ───┘
```

Physical two-handed compression depth/force sensing is not demonstrated by this audit. Select a provider only after its target behavior is exercised; preview limitations should remain explicit, with deterministic `DEMO_MODE` as a development fallback.
