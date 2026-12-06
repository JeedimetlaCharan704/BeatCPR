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
  private rippleRing: MeshEntry;
  private phaseMarker: MeshEntry;
  private breathRing: MeshEntry;
  private reticleRing: MeshEntry;
  private impactDisc: MeshEntry;
  private torsoPad: MeshEntry;
  private torsoTrim: MeshEntry;
  private chestCushion: MeshEntry;
  private manikinParts: MeshEntry[] = [];

  private currentColor: number[] = Config.COLORS.ON_TEMPO.slice();
  private fromColor: number[] = Config.COLORS.ON_TEMPO.slice();
  private goalColor: number[] = Config.COLORS.ON_TEMPO.slice();
  private colorStartSec: number = 0;
  private pressFlashStartSec: number = -10;
  private pressFlashColor: number[] = Config.COLORS.ON_TEMPO.slice();
  private phaseAngleRad: number = 0;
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
    this.buildManikinStandIn();
    this.outerRing = this.makeRing(
      this.targetRoot,
      "TargetOuterRing",
      radius,
      Config.TARGET_RING_THICKNESS_CM,
      Config.RING_SEGMENTS,
      Config.COLORS.NEUTRAL,
      0.08
    );
    this.crossMarker = this.makeCross();
    this.heartMarker = this.makeDisc(
      this.targetRoot,
      "TargetHeart",
      Config.HEART_RADIUS_CM,
      Config.HEART_SEGMENTS,
      Config.COLORS.TARGET_HEART,
      0.12
    );
    this.impactDisc = this.makeDisc(
      this.targetRoot,
      "TargetPressFlash",
      Config.HEART_RADIUS_CM * 2.1,
      Config.HEART_SEGMENTS,
      Config.COLORS.ON_TEMPO,
      0.1
    );
    this.pulseRing = this.makeRing(
      this.targetRoot,
      "MetronomeRing",
      radius,
      Config.PULSE_RING_THICKNESS_CM,
      Config.RING_SEGMENTS,
      Config.COLORS.ON_TEMPO,
      0.09
    );
    this.rippleRing = this.makeRing(
      this.targetRoot,
      "BeatRippleRing",
      radius,
      0.38,
      Config.RING_SEGMENTS,
      Config.COLORS.ON_TEMPO_CYAN,
      0.06
    );
    this.phaseMarker = this.makeDisc(
      this.targetRoot,
      "PhaseSyncDot",
      0.85,
      16,
      Config.COLORS.ON_TEMPO,
      0.16
    );
    this.breathRing = this.makeRing(
      this.targetRoot,
      "BreathCountdownRing",
      Config.BREATH_RING_RADIUS_CM,
      Config.TARGET_RING_THICKNESS_CM,
      Config.BREATH_RING_SEGMENTS,
      Config.COLORS.ON_TEMPO_CYAN,
      0.1
    );
    this.reticleRing = this.makeRing(
      this.reticleRoot,
      "ReticleRing",
      radius,
      Config.RETICLE_THICKNESS_CM,
      Config.RING_SEGMENTS,
      Config.COLORS.ON_TEMPO_CYAN,
      0.05
    );

    this.setState("WELCOME", null);
  }

  private buildManikinStandIn() {
    this.manikinParts = [];
    // Training mat base resting on the table/floor underneath the contoured torso and head.
    const matBot = this.rectPoly(0, -6, 44, 68);
    const matTop = this.rectPoly(0, -6, 43.2, 67.2);
    const mat = this.makeBeveledPrism(
      this.targetRoot,
      "ManikinTrainingMat",
      matBot,
      matTop,
      -7.1,
      -6.5,
      Config.COLORS.MANIKIN_MAT_TOP,
      Config.COLORS.MANIKIN_MAT_SIDE
    );
    this.manikinParts.push(mat);

    this.torsoTrim = this.makeRectOutline(
      this.targetRoot,
      "PracticePadOutline",
      43.6,
      67.6,
      0.55,
      -6.48,
      Config.COLORS.PAD_TRIM
    );

    // Anatomical 3D contoured CPR manikin torso (wide shoulders at -Z, narrower waist at +Z).
    const torsoBot = [
      [-12.5, 19.0],
      [12.5, 19.0],
      [15.8, 5.0],
      [17.5, -10.5],
      [11.5, -16.8],
      [-11.5, -16.8],
      [-17.5, -10.5],
      [-15.8, 5.0]
    ];
    const torsoMid = this.insetPoly(torsoBot, 0.88);
    const torsoTop = this.insetPoly(torsoBot, 0.78);

    this.torsoPad = this.makeBeveledPrism(
      this.targetRoot,
      "PracticeTorsoBase",
      torsoBot,
      torsoMid,
      -6.5,
      -1.2,
      Config.COLORS.MANIKIN_BEVEL,
      Config.COLORS.MANIKIN_SIDE
    );
    const torsoCrown = this.makeBeveledPrism(
      this.targetRoot,
      "ManikinTorsoCrown",
      torsoMid,
      torsoTop,
      -1.2,
      -0.35,
      Config.COLORS.MANIKIN_TOP,
      Config.COLORS.MANIKIN_BEVEL
    );
    this.manikinParts.push(torsoCrown);

    // Manikin neck & sculpted oval head positioned cleanly above the shoulders (-Z).
    const neckBot = this.ovalPoly(0, -18.8, 4.6, 3.6, 12);
    const neckTop = this.ovalPoly(0, -18.8, 4.1, 3.2, 12);
    const neck = this.makeBeveledPrism(
      this.targetRoot,
      "ManikinNeck",
      neckBot,
      neckTop,
      -6.5,
      -1.8,
      Config.COLORS.MANIKIN_BEVEL,
      Config.COLORS.MANIKIN_SIDE
    );
    this.manikinParts.push(neck);

    const headBot = this.ovalPoly(0, -28.0, 7.8, 9.4, 16);
    const headMid = this.ovalPoly(0, -28.0, 7.2, 8.7, 16);
    const headTop = this.ovalPoly(0, -28.0, 5.6, 7.0, 16);
    const headLower = this.makeBeveledPrism(
      this.targetRoot,
      "ManikinHeadLower",
      headBot,
      headMid,
      -6.5,
      -1.4,
      Config.COLORS.MANIKIN_HEAD_SIDE,
      Config.COLORS.MANIKIN_SIDE
    );
    const headCrown = this.makeBeveledPrism(
      this.targetRoot,
      "ManikinHeadCrown",
      headMid,
      headTop,
      -1.4,
      0.1,
      Config.COLORS.MANIKIN_HEAD_TOP,
      Config.COLORS.MANIKIN_HEAD_SIDE
    );
    this.manikinParts.push(headLower, headCrown);

    // Raised compressible sternum pad + subtle collarbone landmark V-guides.
    const padBot = this.rectPoly(0, 0, Config.PAD_CHEST_SIZE_CM + 1.2, Config.PAD_CHEST_SIZE_CM + 1.2);
    const padTop = this.rectPoly(0, 0, Config.PAD_CHEST_SIZE_CM, Config.PAD_CHEST_SIZE_CM);
    this.chestCushion = this.makeBeveledPrism(
      this.targetRoot,
      "PracticeChestCushion",
      padBot,
      padTop,
      -0.35,
      0.01,
      Config.COLORS.PAD_CHEST,
      Config.COLORS.MANIKIN_BEVEL
    );

    const leftCollar = this.makeBeveledPrism(
      this.targetRoot,
      "ManikinCollarLeft",
      [[-11.5, -12.0], [-2.0, -9.8], [-2.0, -10.8], [-11.5, -13.0]],
      [[-11.3, -12.1], [-2.2, -10.0], [-2.2, -10.7], [-11.3, -12.8]],
      -0.35,
      -0.18,
      Config.COLORS.MANIKIN_LANDMARK,
      Config.COLORS.MANIKIN_BEVEL
    );
    const rightCollar = this.makeBeveledPrism(
      this.targetRoot,
      "ManikinCollarRight",
      [[2.0, -9.8], [11.5, -12.0], [11.5, -13.0], [2.0, -10.8]],
      [[2.2, -10.0], [11.3, -12.1], [11.3, -12.8], [2.2, -10.7]],
      -0.35,
      -0.18,
      Config.COLORS.MANIKIN_LANDMARK,
      Config.COLORS.MANIKIN_BEVEL
    );
    this.manikinParts.push(leftCollar, rightCollar);
  }

  private rectPoly(cx: number, cz: number, w: number, d: number): number[][] {
    const hw = w / 2;
    const hd = d / 2;
    return [
      [cx - hw, cz + hd],
      [cx + hw, cz + hd],
      [cx + hw, cz - hd],
      [cx - hw, cz - hd]
    ];
  }

  private insetPoly(pts: number[][], scale: number): number[][] {
    let cx = 0;
    let cz = 0;
    for (let i = 0; i < pts.length; i++) {
      cx += pts[i][0];
      cz += pts[i][1];
    }
    cx /= pts.length;
    cz /= pts.length;
    return pts.map((p) => [cx + (p[0] - cx) * scale, cz + (p[1] - cz) * scale]);
  }

  private ovalPoly(cx: number, cz: number, rx: number, rz: number, segs: number): number[][] {
    const pts: number[][] = [];
    for (let i = 0; i < segs; i++) {
      // +angle sweep in (x, z) yields CCW winding viewed from +Y.
      const a = (i * Math.PI * 2) / segs;
      pts.push([cx + Math.cos(a) * rx, cz - Math.sin(a) * rz]);
    }
    return pts;
  }

  private makeBeveledPrism(
    parent: SceneObject,
    name: string,
    botPts: number[][],
    topPts: number[][],
    yBot: number,
    yTop: number,
    topColor: number[],
    sideColor: number[]
  ): MeshEntry {
    const obj = global.scene.createSceneObject(name);
    obj.setParent(parent);

    const n = topPts.length;
    let cx = 0;
    let cz = 0;
    for (let i = 0; i < n; i++) {
      cx += topPts[i][0];
      cz += topPts[i][1];
    }
    cx /= n;
    cz /= n;

    const interleaved: number[] = [];
    const positions: number[] = [];
    const indices: number[] = [];

    const pushVert = (x: number, y: number, z: number, c: number[]): number => {
      const idx = positions.length / 3;
      positions.push(x, y, z);
      interleaved.push(x, y, z, c[0], c[1], c[2], c[3]);
      return idx;
    };

    // Top fan (CCW viewed from +Y).
    const centerIdx = pushVert(cx, yTop, cz, topColor);
    const topStart = positions.length / 3;
    for (let i = 0; i < n; i++) {
      pushVert(topPts[i][0], yTop, topPts[i][1], topColor);
    }
    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      indices.push(centerIdx, topStart + i, topStart + next);
    }

    // Side quads with outward-facing normals and crisp per-face shading.
    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      const t0 = pushVert(topPts[i][0], yTop, topPts[i][1], sideColor);
      const t1 = pushVert(topPts[next][0], yTop, topPts[next][1], sideColor);
      const b1 = pushVert(botPts[next][0], yBot, botPts[next][1], sideColor);
      const b0 = pushVert(botPts[i][0], yBot, botPts[i][1], sideColor);
      indices.push(t0, b0, b1, t0, b1, t1);
    }

    const builder = new MeshBuilder([
      { name: "position", components: 3 },
      { name: "color", components: 4 }
    ]);
    builder.topology = MeshTopology.Triangles;
    builder.indexType = MeshIndexType.UInt16;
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
      color: topColor.slice()
    };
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
    color: number[],
    yPos: number = 0
  ): MeshEntry {
    const pos: number[] = [];
    const idx: number[] = [];
    const inner = Math.max(0.2, radius - thickness);

    for (let i = 0; i < segments; i++) {
      const a = (i * Math.PI * 2) / segments;
      const c = Math.cos(a);
      const s = Math.sin(a);
      pos.push(c * radius, yPos, s * radius);
      pos.push(c * inner, yPos, s * inner);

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
    color: number[],
    yPos: number = 0.05
  ): MeshEntry {
    const pos: number[] = [0, yPos, 0];
    const idx: number[] = [];
    for (let i = 0; i < segments; i++) {
      const a = (i * Math.PI * 2) / segments;
      pos.push(Math.cos(a) * radius, yPos, Math.sin(a) * radius);
      const next = ((i + 1) % segments) + 1;
      idx.push(0, next, i + 1);
    }
    return this.createMeshEntry(parent, name, pos, idx, color);
  }

  private makeCross(): MeshEntry {
    const l = Config.CROSS_LENGTH_CM / 2;
    const t = Config.CROSS_THICKNESS_CM / 2;
    const y = 0.11;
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
    for (let i = 0; i < this.manikinParts.length; i++) {
      this.manikinParts[i].object.enabled = showPad;
    }

    this.heartMarker.object.enabled = state === "READY";
    if (this.impactDisc && state !== "COMPRESS") this.impactDisc.object.enabled = false;
    if (this.rippleRing) this.rippleRing.object.enabled = state === "COMPRESS";
    if (this.phaseMarker) {
      const hasPhase = state === "COMPRESS" && snap && snap.tempo && snap.tempo.scoredPresses > 0;
      this.phaseMarker.object.enabled = !!hasPhase;
    }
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
    const deltaMs = snap && snap.tempo ? snap.tempo.lastPhaseDeltaMs || 0 : 0;
    const clamped = Math.max(-180, Math.min(180, deltaMs));
    // 0 rad = dead ahead (-Z, locked to 110 BPM), - = early left, + = late right.
    this.phaseAngleRad = (clamped / 180) * (Math.PI / 3);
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
      const yOffset = -Config.PRESS_REBOUND_DROP_CM * 0.85 * rebound;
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
        if (this.rippleRing) this.rippleRing.object.enabled = false;
      } else {
        this.recolor(this.pulseRing, this.currentColor);
        const period = 60 / Config.TARGET_BPM;
        const phase = (nowSec % period) / period;
        const span = Config.PULSE_MAX_SCALE - Config.PULSE_MIN_SCALE;
        const scale = Config.PULSE_MAX_SCALE - span * (1 - Math.abs(2 * phase - 1));
        this.pulseRing.object.getTransform().setLocalScale(new vec3(scale, 1, scale));

        if (this.rippleRing) {
          const rippleActive = phase < 0.72;
          this.rippleRing.object.enabled = rippleActive;
          if (rippleActive) {
            const rp = phase / 0.72;
            const rs = 1.0 + ((Config.RIPPLE_MAX_SCALE || 1.42) - 1.0) * rp;
            const rim = Config.COLORS.PAD_TRIM || [0.16, 0.66, 0.78, 1];
            const mix = 1 - rp;
            this.rippleRing.object.getTransform().setLocalScale(new vec3(rs, 1, rs));
            this.recolor(this.rippleRing, [
              rim[0] + (this.currentColor[0] - rim[0]) * mix,
              rim[1] + (this.currentColor[1] - rim[1]) * mix,
              rim[2] + (this.currentColor[2] - rim[2]) * mix,
              1
            ]);
          }
        }
      }

      if (this.phaseMarker && snap.tempo && snap.tempo.scoredPresses > 0) {
        this.phaseMarker.object.enabled = true;
        const orbitR = Config.TARGET_DIAMETER_CM / 2 + 1.45;
        const px = Math.sin(this.phaseAngleRad) * orbitR;
        const pz = -Math.cos(this.phaseAngleRad) * orbitR;
        this.phaseMarker.object.getTransform().setLocalPosition(new vec3(px, 0, pz));
        const pState = snap.tempo.phaseStatus;
        const pCol =
          pState === "LOCKED"
            ? Config.COLORS.ON_TEMPO
            : pState === "EARLY"
            ? Config.COLORS.TOO_SLOW
            : Config.COLORS.TOO_FAST;
        this.recolor(this.phaseMarker, pCol);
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
