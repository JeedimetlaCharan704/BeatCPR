// Displays session metrics only in SUMMARY; hidden in all active states.
declare const require: (path: string) => any;
const Config = require("./Config");

@component
export class SummaryController extends BaseScriptComponent {
  @input cardRoot: SceneObject;
  @input summaryTextObject: SceneObject;
  @input cameraObject: SceneObject;
  @input backdropMaterial: Material;

  private backdropObject: SceneObject = null;
  private borderObject: SceneObject = null;

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => this.buildBackdrop());
  }

  private buildBackdrop() {
    if (!this.cardRoot || !this.backdropMaterial || this.backdropObject) return;
    const obj = global.scene.createSceneObject("SummaryBackdrop");
    obj.setParent(this.cardRoot);
    // Keep the backdrop behind SummaryText (whose authored local Z is -2.5 cm).
    obj.getTransform().setLocalPosition(new vec3(0, 0, -4.0));

    const builder = new MeshBuilder([
      { name: "position", components: 3 },
      { name: "color", components: 4 }
    ]);
    builder.topology = MeshTopology.Triangles;
    builder.indexType = MeshIndexType.UInt16;

    const hw = 18.0;
    const hh = 12.5;
    const c = Config.COLORS.SUMMARY_BACKDROP || [0.05, 0.08, 0.13, 0.92];
    const verts = [
      -hw, -hh, 0, c[0], c[1], c[2], c[3],
       hw, -hh, 0, c[0], c[1], c[2], c[3],
       hw,  hh, 0, c[0], c[1], c[2], c[3],
      -hw,  hh, 0, c[0], c[1], c[2], c[3]
    ];
    builder.appendVerticesInterleaved(verts);
    builder.appendIndices([0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]);
    builder.updateMesh();

    const rmv = obj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
    rmv.mesh = builder.getMesh();
    rmv.mainMaterial = this.backdropMaterial;
    obj.enabled = false;
    this.backdropObject = obj;

    // Bright additive-friendly outline frame so SummaryCard pops on transparent optics too.
    const border = global.scene.createSceneObject("SummaryBorder");
    border.setParent(this.cardRoot);
    border.getTransform().setLocalPosition(new vec3(0, 0, -3.5));

    const bb = new MeshBuilder([
      { name: "position", components: 3 },
      { name: "color", components: 4 }
    ]);
    bb.topology = MeshTopology.Triangles;
    bb.indexType = MeshIndexType.UInt16;

    const t = 0.55;
    const bc = Config.COLORS.ON_TEMPO_CYAN || [0, 0.898, 1, 1];
    const bPos = [
      -hw, -hh,       hw, -hh,       hw, -hh + t,  -hw, -hh + t,
      -hw,  hh - t,   hw,  hh - t,   hw,  hh,      -hw,  hh,
      -hw, -hh + t,  -hw + t, -hh + t, -hw + t, hh - t, -hw, hh - t,
       hw - t, -hh + t, hw, -hh + t, hw, hh - t,   hw - t, hh - t
    ];
    const bVerts: number[] = [];
    for (let i = 0; i < bPos.length; i += 2) {
      bVerts.push(bPos[i], bPos[i + 1], 0, bc[0], bc[1], bc[2], bc[3]);
    }
    bb.appendVerticesInterleaved(bVerts);
    bb.appendIndices([
      0, 1, 2, 0, 2, 3,   0, 2, 1, 0, 3, 2,
      4, 5, 6, 4, 6, 7,   4, 6, 5, 4, 7, 6,
      8, 9, 10, 8, 10, 11, 8, 10, 9, 8, 11, 10,
      12, 13, 14, 12, 14, 15, 12, 14, 13, 12, 15, 14
    ]);
    bb.updateMesh();

    const bRmv = border.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
    bRmv.mesh = bb.getMesh();
    bRmv.mainMaterial = this.backdropMaterial;
    border.enabled = false;
    this.borderObject = border;
  }

  public setView(snap: any, targetPos: vec3) {
    const visible = !!(snap && snap.state === "SUMMARY");
    if (this.cardRoot) this.cardRoot.enabled = visible;
    if (this.summaryTextObject) this.summaryTextObject.enabled = visible;
    if (this.backdropObject) this.backdropObject.enabled = visible;
    if (this.borderObject) this.borderObject.enabled = visible;
    if (!visible) return;

    const r = snap.summary || {};
    const avg = r.averageBpm ? Math.round(r.averageBpm) : 0;
    const acc = Math.round(r.accuracyPercent || 0);
    const phasePct = Math.round(r.phaseLockPercent || 0);
    const cyclesLine =
      r.cycleBpms && r.cycleBpms.length > 1
        ? "Cycles: " + r.cycleBpms.join(" / ") + " BPM (" + r.driftNote + ")\n"
        : "";
    const body =
      "Session Summary\n" +
      "Total Compressions: " + (r.totalCompressions || 0) + "\n" +
      "Average BPM: " + avg + "  |  Beat Sync: " + phasePct + "%\n" +
      "Tempo Accuracy: " + acc + "%  |  Best Streak: " + (r.bestStreak || 0) + "\n" +
      cyclesLine +
      (r.practiceTip || "Keep practicing at a steady rhythm.") + "\n" +
      "Pinch to practice again";

    if (this.summaryTextObject) {
      const comp = (this.summaryTextObject.getComponent("Component.Text3D") ||
        this.summaryTextObject.getComponent("Component.Text")) as any;
      if (comp) comp.text = body;
    }

    if (this.cameraObject && this.cardRoot) {
      const camTr = this.cameraObject.getTransform();
      const camPos = camTr.getWorldPosition();
      const pos = targetPos
        ? targetPos.add(new vec3(0, Config.SUMMARY_ANCHOR_UP_CM, 0))
        : camPos
            .add(camTr.back.uniformScale(Config.DEFAULT_PLACEMENT_DISTANCE_CM))
            .add(new vec3(0, -Config.UI_WELCOME_DROP_CM, 0));
      const tr = this.cardRoot.getTransform();
      tr.setWorldPosition(pos);
      const lookDir = camPos.sub(pos);
      if (lookDir.length > 0.01) {
        tr.setWorldRotation(quat.lookAt(lookDir.normalize(), vec3.up()));
      }
    }
  }
}
