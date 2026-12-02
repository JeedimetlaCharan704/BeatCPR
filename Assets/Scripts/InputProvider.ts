// Routes SIK hand/target events, preview fallbacks, and deterministic DEMO_MODE.
import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { HandInputData } from "InteractionKit.lspkg/Providers/HandInputData/HandInputData";
declare const require: (path: string) => any;
const Config = require("./Config");

@component
export class InputProvider extends BaseScriptComponent {
  @input controller: any;
  @input target: SceneObject;

  public onAction: (action: string) => void;
  private demo: boolean = false;
  private started: boolean = false;
  private nextDemoMs: number = 0;
  private demoIndex: number = 0;
  private demoPlaceAtMs: number = 0;
  private demoPressStarted: boolean = false;
  private lastDispatchMs: number = -1000;
  private cooldownUntilMs: number = 0;

  onAwake() {
    this.createEvent("TouchStartEvent").bind(() => this.dispatch());
    this.createEvent("KeyPressEvent").bind((e: KeyPressEvent) => {
      if (e.key === Keys.R) {
        this.emit("reset");
      } else if (e.key === Keys.E) {
        this.emit("end");
      } else if (e.key === Keys.Space) {
        this.dispatch();
      }
    });

    this.createEvent("OnStartEvent").bind(() => {
      this.started = true;
      if (this.target) {
        const collider = (this.target.getComponent("Physics.ColliderComponent") ||
          this.target.createComponent("Physics.ColliderComponent")) as ColliderComponent;
        const box = Shape.createBoxShape();
        box.size = new vec3(
          Config.TARGET_DIAMETER_CM,
          Config.COLLIDER_HEIGHT_CM,
          Config.TARGET_DIAMETER_CM
        );
        collider.shape = box;

        const interactable = (this.target.getComponent(Interactable.getTypeName()) ||
          this.target.createComponent(Interactable.getTypeName())) as Interactable;
        interactable.onTriggerStart.add(() => this.dispatch());
      }

      const hands = HandInputData.getInstance();
      (["left", "right"] as ("left" | "right")[]).forEach((side) => {
        hands.getHand(side).onPinchDown.add(() => this.dispatch());
      });

      this.createEvent("UpdateEvent").bind(() => this.tickDemo());
    });
  }

  public start(demoEnabled: boolean) {
    this.demo = demoEnabled;
    this.resetDemo();
  }

  public resetDemo() {
    this.demoIndex = 0;
    this.demoPressStarted = false;
    this.demoPlaceAtMs = getTime() * 1000 + Config.DEMO_PLACE_DELAY_MS;
    this.nextDemoMs = 0;
  }

  private dispatch() {
    if (!this.started || !this.controller) return;
    const nowMs = getTime() * 1000;
    if (nowMs < this.cooldownUntilMs) return;
    if (nowMs - this.lastDispatchMs < Config.MIN_PRESS_DEBOUNCE_MS) return;
    this.lastDispatchMs = nowMs;

    const snap = this.controller.getState();
    const state = snap && snap.state;
    if (state === "PLACE") {
      this.cooldownUntilMs = nowMs + Config.STATE_TRANSITION_COOLDOWN_MS;
      this.emit("place");
    } else if (state === "READY" || state === "COMPRESS") {
      this.emit("press");
    } else if (state === "SUMMARY") {
      this.cooldownUntilMs = nowMs + Config.STATE_TRANSITION_COOLDOWN_MS;
      this.emit("restart");
    }
  }

  private emit(action: string) {
    if (this.onAction) this.onAction(action);
  }

  private tickDemo() {
    if (!this.demo || !this.started || !this.controller) return;
    const snap = this.controller.getState();
    if (!snap) return;

    const state = snap.state;
    const nowMs = getTime() * 1000;
    const seq = Config.DEMO_SCRIPT_INTERVALS_MS;

    if (state === "WELCOME") {
      this.demoPlaceAtMs = nowMs + Config.DEMO_PLACE_DELAY_MS;
      return;
    }
    if (state === "PLACE" && nowMs >= this.demoPlaceAtMs) {
      this.emit("place");
      return;
    }
    if (state === "READY" && !this.demoPressStarted) {
      this.demoPressStarted = true;
      this.emit("press");
      this.nextDemoMs = nowMs + seq[this.demoIndex++ % seq.length];
      return;
    }
    if (state === "COMPRESS") {
      if (this.nextDemoMs === 0 || nowMs >= this.nextDemoMs) {
        this.emit("press");
        this.nextDemoMs = nowMs + seq[this.demoIndex++ % seq.length];
      }
      return;
    }
    if (state === "BREATHS") {
      // Wait for breath countdown to finish before next cycle's first press.
      this.nextDemoMs = 0;
      return;
    }
    if (state === "SUMMARY") {
      this.demo = false;
    }
  }
}
