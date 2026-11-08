import { CUES, DEFAULT_AUDIO, MUSIC, type AudioCue, type AudioPreferences, type MusicMood } from "./audio-config";

type MusicSlot = { audio: HTMLAudioElement; gain: GainNode; source: MediaElementAudioSourceNode; file: string; stopTimer?: ReturnType<typeof setTimeout> };

/** Streaming music keeps memory bounded on phones; short cues use decoded buffers. */
export class GameAudioEngine {
  private context: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private effectGain: GainNode | null = null;
  private slots: MusicSlot[] = [];
  private activeSlot = -1;
  private generation = 0;
  private buffers = new Map<AudioCue, Promise<AudioBuffer>>();
  private voices = new Set<AudioBufferSourceNode>();
  private effectGeneration = 0;
  private abort = new AbortController();
  private lastCue = new Map<AudioCue, number>();
  private duckTimer?: ReturnType<typeof setTimeout>;
  private prefs = DEFAULT_AUDIO;
  private mood: MusicMood = "peace";
  private disposed = false;
  private unlocked = false;
  private hidden = false;
  constructor(private reportError: () => void) {}

  async unlock() {
    if (this.disposed) return;
    if (!this.context) {
      this.context = new AudioContext();
      this.musicGain = this.context.createGain();
      this.effectGain = this.context.createGain();
      const limiter = this.context.createDynamicsCompressor();
      limiter.threshold.value = -6;
      limiter.ratio.value = 8;
      this.musicGain.connect(limiter);
      this.effectGain.connect(limiter);
      limiter.connect(this.context.destination);
      for (let i = 0; i < 2; i++) {
        const audio = new Audio();
        audio.loop = true;
        audio.preload = "none";
        const source = this.context.createMediaElementSource(audio);
        const gain = this.context.createGain();
        gain.gain.value = 0;
        source.connect(gain).connect(this.musicGain);
        this.slots.push({ audio, source, gain, file: "" });
      }
    }
    // Must run synchronously from the user's click before awaiting media loads.
    await this.context.resume();
    if (this.disposed) return;
    this.unlocked = true;
    this.applyVolumes();
    void this.switchMusic();
    // Small WAV effects only. Never fetch the six music files at once.
    if (this.prefs.effects) for (const cue of CUES) void this.buffer(cue).catch(() => {});
  }

  configure(prefs: AudioPreferences) {
    this.prefs = prefs;
    this.applyVolumes();
    if (!prefs.enabled || !prefs.effects) this.stopVoices();
    if (!prefs.enabled || !prefs.music) this.stopMusic();
    else void this.switchMusic();
  }

  setMood(mood: MusicMood) {
    if (this.mood === mood) return;
    this.mood = mood;
    void this.switchMusic();
  }

  private applyVolumes(duck = false) {
    if (!this.context) return;
    const time = this.context.currentTime;
    this.musicGain?.gain.setTargetAtTime(this.prefs.enabled && this.prefs.music ? this.prefs.volume * (duck ? 0.14 : 0.65) : 0, time, 0.12);
    this.effectGain?.gain.setTargetAtTime(this.prefs.enabled && this.prefs.effects ? this.prefs.volume * 0.75 : 0, time, 0.025);
  }

  private async switchMusic() {
    if (!this.context || !this.unlocked || this.disposed || this.hidden || !this.prefs.enabled || !this.prefs.music) return;
    const file = MUSIC[this.mood].file;
    const generation = ++this.generation;
    if (this.activeSlot >= 0 && this.slots[this.activeSlot].file === file) {
      const slot = this.slots[this.activeSlot];
      clearTimeout(slot.stopTimer);
      slot.gain.gain.cancelScheduledValues(this.context.currentTime);
      slot.gain.gain.setTargetAtTime(1, this.context.currentTime, 0.2);
      this.slots.forEach(other=>{if(other!==slot){clearTimeout(other.stopTimer);other.audio.pause();}});
      if (slot.audio.paused) {
        try { await slot.audio.play(); } catch { if (!this.disposed && !this.hidden) this.reportError(); }
      }
      return;
    }
    const old = this.activeSlot >= 0 ? this.slots[this.activeSlot] : null;
    const index = this.activeSlot === 0 ? 1 : 0;
    const next = this.slots[index];
    clearTimeout(next.stopTimer);
    next.audio.pause();
    next.gain.gain.cancelScheduledValues(this.context.currentTime);
    next.gain.gain.value = 0;
    next.file = file;
    next.audio.src = `/audio/${file}.mp3`;
    try {
      await next.audio.play();
      if (generation !== this.generation || this.disposed) return;
      this.activeSlot = index;
      const time = this.context.currentTime;
      next.gain.gain.setValueAtTime(0, time);
      next.gain.gain.linearRampToValueAtTime(1, time + 1.2);
      if (old && old !== next) {
        old.gain.gain.cancelScheduledValues(time);
        old.gain.gain.setValueAtTime(old.gain.gain.value, time);
        old.gain.gain.linearRampToValueAtTime(0, time + 1.2);
        old.stopTimer = setTimeout(() => old.audio.pause(), 1250);
      }
    } catch {
      if (generation === this.generation && !this.disposed && !this.hidden) this.reportError();
    }
  }

  private buffer(cue: AudioCue) {
    let pending = this.buffers.get(cue);
    if (!pending) {
      pending = fetch(`/audio/${cue}.wav`, { signal: this.abort.signal }).then(response => {
        if (!response.ok) throw new Error("Audio unavailable");
        return response.arrayBuffer();
      }).then(data => this.context!.decodeAudioData(data));
      this.buffers.set(cue, pending);
      void pending.catch(() => this.buffers.delete(cue));
    }
    return pending;
  }

  async play(cue: AudioCue) {
    if (!this.context || !this.unlocked || !this.prefs.enabled || !this.prefs.effects || this.hidden || this.disposed) return;
    const requested = performance.now();
    const epoch = this.effectGeneration;
    if (requested - (this.lastCue.get(cue) ?? -1000) < 120) return;
    this.lastCue.set(cue, requested);
    try {
      const buffer = await this.buffer(cue);
      if (this.disposed || this.hidden || epoch !== this.effectGeneration || !this.prefs.enabled || !this.prefs.effects || performance.now() - requested > 2000) return;
      if (this.voices.size >= 4) this.voices.values().next().value?.stop();
      const voice = this.context.createBufferSource();
      voice.buffer = buffer;
      voice.connect(this.effectGain!);
      this.voices.add(voice);
      voice.onended = () => { this.voices.delete(voice); voice.disconnect(); };
      voice.start();
      if (!["select", "page", "transition"].includes(cue)) {
        clearTimeout(this.duckTimer);
        this.applyVolumes(true);
        this.duckTimer = setTimeout(() => this.applyVolumes(), Math.min(2500, buffer.duration * 1000 + 250));
      }
    } catch { /* Missing effects must never interrupt game choices. */ }
  }

  private stopVoices() {
    this.effectGeneration++;
    for (const voice of this.voices) { try { voice.stop(); } catch {} }
    this.voices.clear();
  }
  private stopMusic() {
    ++this.generation;
    this.slots.forEach((slot,index) => {
      clearTimeout(slot.stopTimer); slot.audio.pause();
      if(this.context){slot.gain.gain.cancelScheduledValues(this.context.currentTime);slot.gain.gain.value=index===this.activeSlot?1:0;}
    });
  }
  async visibility(hidden: boolean) {
    this.hidden = hidden;
    if (hidden) {
      this.stopVoices(); this.stopMusic();
      await this.context?.suspend().catch(() => {});
    } else if (this.unlocked && this.prefs.enabled) {
      try { await this.context?.resume(); void this.switchMusic(); } catch { this.reportError(); }
    }
  }
  dispose() {
    this.disposed = true;
    this.abort.abort();
    clearTimeout(this.duckTimer);
    this.stopVoices(); this.stopMusic();
    this.slots.forEach(slot => { slot.audio.removeAttribute("src"); slot.audio.load(); slot.source.disconnect(); slot.gain.disconnect(); });
    this.buffers.clear();
    void this.context?.close().catch(() => {});
  }
}
