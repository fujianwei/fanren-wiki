import sceneAudio from "@/content/game/scene-audio.json";

export const MUSIC = {
  peace: { file: "peace", label: "山居 · 静修" },
  wander: { file: "wander", label: "远行 · 山海" },
  mystery: { file: "mystery", label: "秘境 · 暗流" },
  beast: { file: "beast-battle", label: "兽战 · 奔雷" },
  rival: { file: "rival-battle", label: "斗法 · 危局" },
  farewell: { file: "farewell", label: "浮生 · 别离" },
} as const;
export type MusicMood = keyof typeof MUSIC;
export const CUES = ["select", "confirm", "page", "transition", "good", "beast", "hit", "sword", "swing", "magic", "breakthrough", "fail", "trade", "heal", "danger"] as const;
export type AudioCue = typeof CUES[number];
export type Soundscape = { mood: MusicMood; cue: AudioCue; label?: string };
export type AudioPreferences = { enabled: boolean; music: boolean; effects: boolean; volume: number };
export const DEFAULT_AUDIO: AudioPreferences = { enabled: false, music: true, effects: true, volume: 0.45 };
export const AUDIO_STORAGE_KEY = "fanren-wiki:audio:v1";

export function parseAudioPreferences(value: unknown): AudioPreferences {
  const saved = value && typeof value === "object" ? value as Partial<AudioPreferences> : {};
  return {
    enabled: saved.enabled === true,
    music: typeof saved.music === "boolean" ? saved.music : true,
    effects: typeof saved.effects === "boolean" ? saved.effects : true,
    volume: typeof saved.volume === "number" && Number.isFinite(saved.volume) ? Math.min(1, Math.max(0, saved.volume)) : DEFAULT_AUDIO.volume,
  };
}

export function soundForScene(src: string): Soundscape {
  return (sceneAudio as Record<string, Soundscape>)[src] ?? { mood: "wander", cue: "transition" };
}

export function cueForAction(action: string): AudioCue {
  const sounds: Record<string, AudioCue> = { fight: "swing", heal: "heal", cultivate: "magic", trade: "trade", bond: "good", travel: "transition", risk: "danger", observe: "page", refuse: "page", talk: "select" };
  return sounds[action] ?? "select";
}

export function isBeastEncounter(name: string) {
  return /妖兽|灵兽|兽群|兽潮|巨兽|妖狼|妖虎|妖蛇|蛟|巨蟒/.test(name);
}
