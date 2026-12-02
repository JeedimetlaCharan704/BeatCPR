// Owns 110 BPM metronome click and cycle/breath transition cues.
declare const require: (path: string) => any;
const Config = require("./Config");

@component
export class AudioController extends BaseScriptComponent {
  @input metronomeTrack: AudioTrackAsset;
  @input cycleChimeTrack: AudioTrackAsset;
  @input breathCueTrack: AudioTrackAsset;
  @input audioMuted: boolean = false;

  private clicks: AudioComponent = null;
  private chime: AudioComponent = null;
  private breath: AudioComponent = null;
  private lastBeat: number = -1;
  private compressStartSec: number = 0;
  private pendingBreathCueAtSec: number = -1;

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => {
      this.clicks = this.createAudio("BeatCPRMetronomeAudio", this.metronomeTrack);
      this.chime = this.createAudio("BeatCPRChimeAudio", this.cycleChimeTrack);
      this.breath = this.createAudio("BeatCPRBreathAudio", this.breathCueTrack);
    });
  }

  private createAudio(name: string, asset: AudioTrackAsset): AudioComponent {
    if (!asset) return null;
    const obj = global.scene.createSceneObject(name);
    const comp = obj.createComponent("Component.AudioComponent") as AudioComponent;
    comp.audioTrack = asset;
    comp.volume = Config.AUDIO_VOLUME;
    return comp;
  }

  public onTransition(before: string, after: string) {
    if (after === "COMPRESS" && before !== "COMPRESS") {
      this.compressStartSec = getTime();
      this.lastBeat = -1;
    }
    if (after !== "COMPRESS") {
      this.lastBeat = -1;
    }
    if (after !== "BREATHS") {
      this.pendingBreathCueAtSec = -1;
    }
    if (this.muted()) return;
    if (before !== "BREATHS" && after === "BREATHS") {
      if (this.chime) this.chime.play(1);
      this.pendingBreathCueAtSec = getTime() + Config.BREATH_CUE_DELAY_SEC;
    }
  }

  public update(snap: any) {
    if (this.muted() || !snap) return;
    const now = getTime();
    if (snap.state === "BREATHS" && this.pendingBreathCueAtSec > 0 && now >= this.pendingBreathCueAtSec) {
      this.pendingBreathCueAtSec = -1;
      if (this.breath) this.breath.play(1);
      return;
    }
    if (snap.state === "COMPRESS" && this.clicks) {
      const elapsed = Math.max(0, now - this.compressStartSec);
      const beat = Math.floor((elapsed * Config.TARGET_BPM) / 60);
      if (beat !== this.lastBeat) {
        this.lastBeat = beat;
        this.clicks.play(1);
      }
    }
  }

  private muted(): boolean {
    return !!Config.AUDIO_MUTED || !!this.audioMuted;
  }
}
