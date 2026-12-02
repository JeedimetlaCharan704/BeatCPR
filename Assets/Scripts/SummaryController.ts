// Displays session metrics only in SUMMARY; hidden in all active states.
declare const require: (path: string) => any;
const Config = require("./Config");

@component
export class SummaryController extends BaseScriptComponent {
  @input cardRoot: SceneObject;
  @input summaryTextObject: SceneObject;
  @input cameraObject: SceneObject;

  public setView(snap: any, targetPos: vec3) {
    const visible = !!(snap && snap.state === "SUMMARY");
    if (this.cardRoot) this.cardRoot.enabled = visible;
    if (this.summaryTextObject) this.summaryTextObject.enabled = visible;
    if (!visible) return;

    const r = snap.summary || {};
    const avg = r.averageBpm ? Math.round(r.averageBpm) : 0;
    const acc = Math.round(r.accuracyPercent || 0);
    const body =
      "Session Summary\n" +
      "Total Compressions: " + (r.totalCompressions || 0) + "\n" +
      "Average BPM: " + avg + "\n" +
      "Tempo Accuracy: " + acc + "%\n" +
      "Best Streak: " + (r.bestStreak || 0) + "\n" +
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
