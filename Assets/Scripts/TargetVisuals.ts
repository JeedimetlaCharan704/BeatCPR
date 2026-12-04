// Builds centimeter-scale horizontal target geometry with time-locked easing.
declare const require: (path: string) => any;
const Config = require("./Config");

interface MeshEntry {
  object: SceneObject;
  builder: MeshBuilder;
  positions: number[];
  indices: number[];
  vertexCount: number;
  color: number[];
}

@component
export class TargetVisuals extends BaseScriptComponent {
  @input reticleRoot: SceneObject;
  @input targetRoot: SceneObject;
  @input material: Material;
  @input showPracticePad: boolean = true;

  private outerRing: MeshEntry;
  private crossMarker: MeshEntry;
  private heartMarker: MeshEntry;
  private pulseRing: MeshEntry;
  private breathRing: MeshEntry;
  private reticleRing: MeshEntry;
  private impactDisc: MeshEntry;
  private torsoPad: MeshEntry;
  private torsoTrim: MeshEntry;
  private chestCushion: MeshEntry;

  private currentColor: number[] = Config.COLORS.ON_TEMPO.slice();
  private fromColor: number[] = Config.COLORS.ON_TEMPO.slice();
  private goalColor: number[] = Config.COLORS.ON_TEMPO.slice();
  private colorStartSec: number = 0;
  private pressFlashStartSec: number = -10;
  private pressFlashColor: number[] = Config.COLORS.ON_TEMPO.slice();
  private lastBreathRatio: number = 1;
  private placed: boolean = false;

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => this.build());
  }

  private build() {
    if (!this.reticleRoot || !this.targetRoot) return;
    this.reticleRoot.getTransform().setLocalScale(vec3.one());
    this.targetRoot.getTransform().setLocalScale(vec3.one());

    const radius = Config.TARGET_DIAMETER_CM / 2;
    this.torsoPad = this.makeRect(
      this.targetRoot,
      "PracticeTorsoBase",
      Config.PAD_WIDTH_CM,
      Config.PAD_DEPTH_CM,
      -0.65,
      Config.COLORS.PAD_BASE
    );
    this.torsoTrim = this.makeRectOutline(
      this.targetRoot,
      "PracticePadOutline",
      Config.PAD_WIDTH_CM + 0.6,
      Config.PAD_DEPTH_CM + 0.6,
      0.55,
      -0.55,
      Config.COLORS.PAD_TRIM
    );
    this.chestCushion = this.makeRect(
      this.targetRoot,
      "PracticeChestCushion",
      Config.PAD_CHEST_SIZE_CM,
      Config.PAD_CHEST_SIZE_CM,
      -0.35,
      Config.COLORS.PAD_CHEST
    );
    this.outerRing = this.makeRing(
      this.targetRoot,
      "TargetOuterRing",
      radius,
      Config.TARGET_RING_THICKNESS_CM,
      Config.RING_SEGMENTS,
      Config.COLORS.NEUTRAL
    );
    this.crossMarker = this.makeCross();
    this.heartMarker = this.makeDisc(
      this.targetRoot,
      "TargetHeart",
      Config.HEART_RADIUS_CM,
      Config.HEART_SEGMENTS,
      Config.COLORS.TARGET_HEART
    );
    this.impactDisc = this.makeDisc(
      this.targetRoot,
      "TargetPressFlash",
      Config.HEART_RADIUS_CM * 2.1,
      Config.HEART_SEGMENTS,
      Config.COLORS.ON_TEMPO
    );
    this.pulseRing = this.makeRing(
      this.targetRoot,
      "MetronomeRing",
      radius,
      Config.PULSE_RING_THICKNESS_CM,
      Config.RING_SEGMENTS,
      Config.COLORS.ON_TEMPO
    );
    this.breathRing = this.makeRing(
      this.targetRoot,
      "BreathCountdownRing",
      Config.BREATH_RING_RADIUS_CM,
      Config.TARGET_RING_THICKNESS_CM,
      Config.BREATH_RING_SEGMENTS,
      Config.COLORS.ON_TEMPO_CYAN
    );
    this.reticleRing = this.makeRing(
      this.reticleRoot,
      "ReticleRing",
      radius,
      Config.RETICLE_THICKNESS_CM,
      Config.RING_SEGMENTS,
      Config.COLORS.ON_TEMPO_CYAN
    );

    this.setState("WELCOME", null);
  }

  private createMeshEntry(
    parent: SceneObject,
    name: string,
    positions: number[],
    indices: number[],
    color: number[]
  ): MeshEntry {
    const obj = global.scene.createSceneObject(name);
    obj.setParent(parent);

    const builder = new MeshBuilder([
      { name: "position", components: 3 },
      { name: "color", components: 4 }
    ]);
    builder.topology = MeshTopology.Triangles;
    builder.indexType = MeshIndexType.UInt16;

    const interleaved: number[] = [];
    for (let i = 0; i < positions.length; i += 3) {
      interleaved.push(
        positions[i],
        positions[i + 1],
        positions[i + 2],
        color[0],
        color[1],
        color[2],
        color[3]
      );
    }
    builder.appendVerticesInterleaved(interleaved);
    builder.appendIndices(indices);
    builder.updateMesh();

    const rmv = obj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
    rmv.mesh = builder.getMesh();
    if (this.material) rmv.mainMaterial = this.material;

    return {
      object: obj,
      builder,
      positions,
      indices,
      vertexCount: positions.length / 3,
      color: color.slice()
    };
  }

  // Horizontal XZ ring with CCW winding viewed from +Y.
  private makeRing(
    parent: SceneObject,
    name: string,
    radius: number,
    thickness: number,
    segments: number,
    color: number[]
  ): MeshEntry {
    const pos: number[] = [];
    const idx: number[] = [];
    const inner = Math.max(0.2, radius - thickness);

    for (let i = 0; i < segments; i++) {
      const a = (i * Math.PI * 2) / segments;
      const c = Math.cos(a);
      const s = Math.sin(a);
      pos.push(c * radius, 0, s * radius);
      pos.push(c * inner, 0, s * inner);

      const cur = i * 2;
      const next = ((i + 1) % segments) * 2;
      idx.push(cur, cur + 1, next);
      idx.push(cur + 1, next + 1, next);
    }
    return this.createMeshEntry(parent, name, pos, idx, color);
  }

  private makeDisc(
    parent: SceneObject,
    name: string,
    radius: number,
    segments: number,
    color: number[]
  ): MeshEntry {
    const pos: number[] = [0, 0.05, 0];
    const idx: number[] = [];
    for (let i = 0; i < segments; i++) {
      const a = (i * Math.PI * 2) / segments;
      pos.push(Math.cos(a) * radius, 0.05, Math.sin(a) * radius);
      const next = ((i + 1) % segments) + 1;
      idx.push(0, next, i + 1);
    }
    return this.createMeshEntry(parent, name, pos, idx, color);
  }

  private makeCross(): MeshEntry {
    const l = Config.CROSS_LENGTH_CM / 2;
    const t = Config.CROSS_THICKNESS_CM / 2;
    const y = 0.02;
    const pos = [
      -t, y, -l,  t, y, -l,  t, y, l,  -t, y, l,
      -l, y, -t,  l, y, -t,  l, y, t,  -l, y, t
    ];
    const idx = [0, 2, 1, 0, 3, 2, 4, 6, 5, 4, 7, 6];
    return this.createMeshEntry(this.targetRoot, "TargetCross", pos, idx, Config.COLORS.NEUTRAL);
  }

  private makeRect(
    parent: SceneObject,
    name: string,
    width: number,
    depth: number,
    y: number,
    color: number[]
  ): MeshEntry {
    const hw = width / 2;
    const hd = depth / 2;
    const pos = [-hw, y, -hd, hw, y, -hd, hw, y, hd, -hw, y, hd];
    const idx = [0, 2, 1, 0, 3, 2];
    return this.createMeshEntry(parent, name, pos, idx, color);
  }

  private makeRectOutline(
    parent: SceneObject,
    name: string,
    width: number,
    depth: number,
    thickness: number,
    y: number,
    color: number[]
  ): MeshEntry {
    const hw = width / 2;
    const hd = depth / 2;
    const t = thickness;
    const pos = [
      -hw, y, -hd,          hw, y, -hd,          hw, y, -hd + t,      -hw, y, -hd + t,
      -hw, y, hd - t,       hw, y, hd - t,       hw, y, hd,           -hw, y, hd,
      -hw, y, -hd + t,     -hw + t, y, -hd + t, -hw + t, y, hd - t,   -hw, y, hd - t,
       hw - t, y, -hd + t,  hw, y, -hd + t,      hw, y, hd - t,        hw - t, y, hd - t
    ];
    const idx = [
      0, 2, 1, 0, 3, 2,
      4, 6, 5, 4, 7, 6,
      8, 10, 9, 8, 11, 10,
      12, 14, 13, 12, 15, 14
    ];
    return this.createMeshEntry(parent, name, pos, idx, color);
  }

  private recolor(entry: MeshEntry, color: number[]) {
    if (!entry) return;
    if (
      Math.abs(entry.color[0] - color[0]) < 0.01 &&
      Math.abs(entry.color[1] - color[1]) < 0.01 &&
      Math.abs(entry.color[2] - color[2]) < 0.01 &&
      Math.abs(entry.color[3] - color[3]) < 0.01
    ) {
      return;
    }
    for (let i = 0; i < entry.vertexCount; i++) {
      const p = i * 3;
      entry.builder.setVertexInterleaved(i, [
        entry.positions[p],
        entry.positions[p + 1],
        entry.positions[p + 2],
        color[0],
        color[1],
        color[2],
        color[3]
      ]);
    }
    entry.builder.updateMesh();
    entry.color = color.slice();
  }

  private targetColorForSnap(snap: any): number[] {
    if (!snap || !snap.tempo) return Config.COLORS.ON_TEMPO;
    const t = snap.tempo.tempoState;
    if (t === "TOO_FAST") return Config.COLORS.TOO_FAST;
    if (t === "TOO_SLOW") return Config.COLORS.TOO_SLOW;
    if (t === "IDLE") return Config.COLORS.ON_TEMPO_CYAN;
    return Config.COLORS.ON_TEMPO;
  }

  private sameColor(a: number[], b: number[]): boolean {
    return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  }

  private easeInOut(t: number): number {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  public setState(state: string, snap: any) {
    if (!this.outerRing) return;
    const inTargetFlow = state === "READY" || state === "COMPRESS" || state === "BREATHS";
    const showPad = !!this.showPracticePad && inTargetFlow;

    this.reticleRoot.enabled = state === "PLACE";
    this.targetRoot.enabled = inTargetFlow;

    if (this.torsoPad) this.torsoPad.object.enabled = showPad;
    if (this.torsoTrim) this.torsoTrim.object.enabled = showPad;
    if (this.chestCushion) this.chestCushion.object.enabled = showPad;

    this.heartMarker.object.enabled = state === "READY";
    if (this.impactDisc && state !== "COMPRESS") this.impactDisc.object.enabled = false;
    this.outerRing.object.enabled = inTargetFlow;
    this.crossMarker.object.enabled = state === "READY" || state === "COMPRESS";
    this.pulseRing.object.enabled = state === "COMPRESS";
    this.breathRing.object.enabled = state === "BREATHS";

    if (state === "BREATHS") {
      const d = Config.BREATH_DIM_FACTOR;
      const c = Config.COLORS.NEUTRAL;
      this.recolor(this.outerRing, [c[0] * d, c[1] * d, c[2] * d, c[3]]);
    } else if (inTargetFlow) {
      this.recolor(this.outerRing, Config.COLORS.NEUTRAL);
    }

    const desired = this.targetColorForSnap(snap);
    if (!this.sameColor(desired, this.goalColor)) {
      this.fromColor = this.currentColor.slice();
      this.goalColor = desired.slice();
      this.colorStartSec = getTime();
    }
  }

  private gazePosition(cameraObject: SceneObject): vec3 {
    const t = cameraObject.getTransform();
    const origin = t.getWorldPosition();
    const cam = cameraObject.getComponent("Component.Camera") as Camera;
    if (cam) {
      try {
        const hits = WorldRaycast.hitTestPlanes(new vec2(0.5, 0.5), cam);
        if (hits && hits.length > 0) return hits[0].position;
      } catch (e) { /* Empty preview rooms may not provide tracked planes. */ }
    }
    const pos = origin.add(t.back.uniformScale(Config.DEFAULT_PLACEMENT_DISTANCE_CM));
    pos.y = origin.y - Config.DEFAULT_PLACEMENT_DROP_CM;
    return pos;
  }

  public updateReticle(cameraObject: SceneObject) {
    if (!cameraObject || !this.reticleRoot) return;
    this.reticleRoot.getTransform().setWorldPosition(this.gazePosition(cameraObject));
  }

  public placeAtGaze(cameraObject: SceneObject) {
    if (!cameraObject || !this.targetRoot) return;
    this.targetRoot.getTransform().setWorldPosition(this.gazePosition(cameraObject));
    this.placed = true;
  }

  public getTargetWorldPosition(): vec3 {
    if (this.placed && this.targetRoot) {
      return this.targetRoot.getTransform().getWorldPosition();
    }
    return null;
  }

  public onPress(snap: any) {
    this.pressFlashStartSec = getTime();
    this.pressFlashColor = this.targetColorForSnap(snap).slice();
  }

  public updateBeat(nowSec: number, snap: any) {
    if (!snap || !this.pulseRing) return;

    const durSec = Math.max(0.05, Config.TRANSITION_DURATION_MS / 1000);
    const t = Math.min(1, Math.max(0, (nowSec - this.colorStartSec) / durSec));
    const e = this.easeInOut(t);
    for (let i = 0; i < 4; i++) {
      this.currentColor[i] = this.fromColor[i] + (this.goalColor[i] - this.fromColor[i]) * e;
    }

    const flashDur = Math.max(0.05, Config.PRESS_FLASH_DURATION_SEC || 0.14);
    const pressAge = nowSec - this.pressFlashStartSec;
    const flashActive = snap.state === "COMPRESS" && pressAge >= 0 && pressAge <= flashDur;
    const rebound = flashActive ? Math.sin((pressAge / flashDur) * Math.PI) : 0;

    if (this.crossMarker) {
      const yOffset = -Config.PRESS_REBOUND_DROP_CM * rebound;
      this.crossMarker.object.getTransform().setLocalPosition(new vec3(0, yOffset, 0));
    }
    if (this.chestCushion) {
      const yOffset = -Config.PRESS_REBOUND_DROP_CM * 0.7 * rebound;
      this.chestCushion.object.getTransform().setLocalPosition(new vec3(0, yOffset, 0));
    }
    if (this.impactDisc) {
      this.impactDisc.object.enabled = flashActive;
      if (flashActive) {
        const p = pressAge / flashDur;
        const s = 0.7 + 0.55 * p;
        const fade = 1 - p;
        this.impactDisc.object.getTransform().setLocalScale(new vec3(s, 1, s));
        this.recolor(this.impactDisc, [
          this.pressFlashColor[0] * fade,
          this.pressFlashColor[1] * fade,
          this.pressFlashColor[2] * fade,
          fade
        ]);
      }
    }

    if (snap.state === "COMPRESS") {
      const isIdle = snap.tempo && snap.tempo.tempoState === "IDLE";
      if (isIdle) {
        const phase = (nowSec % Config.IDLE_PULSE_PERIOD_SEC) / Config.IDLE_PULSE_PERIOD_SEC;
        const glow = 0.45 + 0.55 * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2));
        this.recolor(this.pulseRing, [
          this.currentColor[0] * glow,
          this.currentColor[1] * glow,
          this.currentColor[2] * glow,
          1
        ]);
        const s = 0.86 + 0.1 * Math.sin(phase * Math.PI * 2);
        this.pulseRing.object.getTransform().setLocalScale(new vec3(s, 1, s));
      } else {
        this.recolor(this.pulseRing, this.currentColor);
        const period = 60 / Config.TARGET_BPM;
        const phase = (nowSec % period) / period;
        const span = Config.PULSE_MAX_SCALE - Config.PULSE_MIN_SCALE;
        const scale = Config.PULSE_MAX_SCALE - span * (1 - Math.abs(2 * phase - 1));
        this.pulseRing.object.getTransform().setLocalScale(new vec3(scale, 1, scale));
      }
    } else if (snap.state === "BREATHS" && this.breathRing) {
      const totalMs = Config.BREATHS_DURATION_SEC * 1000;
      const ratio = totalMs > 0 ? Math.max(0.02, Math.min(1, snap.breathsRemainingMs / totalMs)) : 0;
      if (Math.abs(ratio - this.lastBreathRatio) >= 0.015) {
        this.lastBreathRatio = ratio;
        const activeSegs = Math.max(1, Math.round(Config.BREATH_RING_SEGMENTS * ratio));
        this.breathRing.builder.eraseIndices(0, this.breathRing.builder.getIndicesCount());
        this.breathRing.builder.appendIndices(this.breathRing.indices.slice(0, activeSegs * 6));
        this.breathRing.builder.updateMesh();
      }
    }
  }
}
