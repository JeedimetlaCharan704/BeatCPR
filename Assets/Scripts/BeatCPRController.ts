// Orchestrates BeatCPR state flow; sibling calls begin after OnStartEvent.
declare const require: (path: string) => any;
const Config = require("./Config");
const StateMachine = require("./StateMachine");

@component
export class BeatCPRController extends BaseScriptComponent {
  @input inputProvider: any;
  @input targetVisuals: any;
  @input uiController: any;
  @input summaryController: any;
  @input audioController: any;
  @input cameraObject: SceneObject;
  @input demoMode: boolean = false;

  private machine: any;
  private started: boolean = false;
  private lastNowMs: number = 0;
  private lastState: string = "WELCOME";

  onAwake() {
    print("BeatCPRController awake");
    this.machine = new StateMachine(Config);
    this.lastNowMs = getTime() * 1000;
    this.lastState = this.machine.getSnapshot().state;

    this.createEvent("OnStartEvent").bind(() => {
      this.started = true;
      if (this.inputProvider) {
        this.inputProvider.onAction = (action: string) => this.handleAction(action);
        this.inputProvider.start(!!this.demoMode || !!Config.DEMO_MODE);
      }
      this.createEvent("UpdateEvent").bind(() => this.onUpdate());
      this.paint(this.machine.getSnapshot());
      print("BeatCPRController start");
    });
  }

  public getState(): any {
    return this.machine ? this.machine.getSnapshot() : null;
  }

  private handleAction(action: string) {
    if (!this.started) return;
    const before = this.lastState;
    if (action === "place") {
      if (this.targetVisuals) this.targetVisuals.placeAtGaze(this.cameraObject);
      this.machine.onPlaced();
    } else if (action === "press") {
      const next = this.machine.onPress(getTime() * 1000);
      if (this.targetVisuals) this.targetVisuals.onPress(next);
    } else if (action === "restart") {
      this.machine.onRestart();
    } else if (action === "reset") {
      this.machine.onReset();
    } else if (action === "end") {
      this.machine.onEndEarly();
    }
    const snap = this.machine.getSnapshot();
    this.notifyTransition(before, snap.state);
    this.paint(snap);
  }

  private onUpdate() {
    const nowMs = getTime() * 1000;
    const dtMs = Math.max(0, nowMs - this.lastNowMs);
    this.lastNowMs = nowMs;

    const before = this.lastState;
    const snap = this.machine.update(dtMs, nowMs);
    this.notifyTransition(before, snap.state);

    if (snap.state === "PLACE" && this.targetVisuals) {
      this.targetVisuals.updateReticle(this.cameraObject);
    }
    if (this.targetVisuals) {
      this.targetVisuals.updateBeat(getTime(), snap);
    }
    if (this.audioController) {
      this.audioController.update(snap);
    }
    this.paint(snap);
  }

  private notifyTransition(before: string, after: string) {
    if (before === after) return;
    this.lastState = after;
    if (this.audioController) {
      this.audioController.onTransition(before, after);
    }
    if (this.inputProvider && after === "WELCOME") {
      this.inputProvider.resetDemo();
    }
  }

  private paint(snap: any) {
    const targetPos = this.targetVisuals ? this.targetVisuals.getTargetWorldPosition() : null;
    if (this.targetVisuals) this.targetVisuals.setState(snap.state, snap);
    if (this.uiController) this.uiController.setView(snap, Config, targetPos);
    if (this.summaryController) this.summaryController.setView(snap, targetPos);
  }
}
