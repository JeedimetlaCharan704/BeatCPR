// Presents glanceable world-space guidance and max-3 compression readouts.
@component
export class UIController extends BaseScriptComponent {
  @input welcomeTextObject: SceneObject;
  @input statusTextObject: SceneObject;
  @input counterTextObject: SceneObject;
  @input bpmTextObject: SceneObject;
  @input cameraObject: SceneObject;

  public setView(snap: any, config: any, targetPos: vec3) {
    if (!snap || !config) return;
    const state = snap.state;

    const welcomeMsg = state === "WELCOME"
      ? "BeatCPR\n" + config.DISCLAIMER_TEXT + "\nLook at a flat surface or practice dummy chest. Pinch to place."
      : "";
    this.setText(this.welcomeTextObject, welcomeMsg);

    let statusMsg = "";
    if (state === "PLACE") statusMsg = "Look at a flat surface\nPinch to place";
    else if (state === "READY") statusMsg = "Hands on target. Press to begin.";
    else if (state === "COMPRESS") statusMsg = (snap.tempo && snap.tempo.guidance) || "ON TEMPO";
    else if (state === "BREATHS") {
      const secs = Math.max(1, Math.ceil((snap.breathsRemainingMs || 0) / 1000));
      statusMsg = "Cycle " + snap.cycle + "/" + config.TOTAL_CYCLES + " done\nGive 2 breaths — " + secs + "s";
    }
    this.setText(this.statusTextObject, statusMsg);

    const counterMsg = state === "COMPRESS"
      ? snap.cyclePresses + "/" + config.COMPRESSIONS_PER_CYCLE
      : "";
    this.setText(this.counterTextObject, counterMsg);

    const rolling = snap.tempo ? snap.tempo.rollingBpm : 0;
    const bpmMsg = state === "COMPRESS"
      ? Math.round(rolling > 0 ? rolling : config.TARGET_BPM) + " BPM"
      : "";
    this.setText(this.bpmTextObject, bpmMsg);

    this.layoutObjects(state, config, targetPos);
  }

  private layoutObjects(state: string, config: any, targetPos: vec3) {
    if (!this.cameraObject) return;
    const camTr = this.cameraObject.getTransform();
    const camPos = camTr.getWorldPosition();

    let anchor: vec3;
    if (targetPos && state !== "WELCOME" && state !== "PLACE") {
      const away = targetPos.sub(camPos);
      away.y = 0;
      const dir = away.length > 0.01 ? away.normalize() : camTr.back;
      anchor = targetPos
        .add(new vec3(0, config.UI_ANCHOR_UP_CM, 0))
        .add(dir.uniformScale(config.UI_ANCHOR_BACK_CM));
    } else {
      anchor = camPos
        .add(camTr.back.uniformScale(config.DEFAULT_PLACEMENT_DISTANCE_CM))
        .add(new vec3(0, -config.UI_WELCOME_DROP_CM, 0));
    }

    const active = [
      this.welcomeTextObject,
      this.statusTextObject,
      this.counterTextObject,
      this.bpmTextObject
    ];

    let row = 0;
    for (let i = 0; i < active.length; i++) {
      const obj = active[i];
      if (!obj || !obj.enabled) continue;
      const pos = anchor.add(new vec3(0, (1 - row) * config.UI_LINE_STEP_CM, 0));
      const tr = obj.getTransform();
      tr.setWorldPosition(pos);
      const lookDir = camPos.sub(pos);
      if (lookDir.length > 0.01) {
        tr.setWorldRotation(quat.lookAt(lookDir.normalize(), vec3.up()));
      }
      row += 1;
    }
  }

  private setText(obj: SceneObject, value: string) {
    if (!obj) return;
    const comp = (obj.getComponent("Component.Text3D") || obj.getComponent("Component.Text")) as any;
    if (comp) comp.text = value;
    obj.enabled = !!value;
  }
}
