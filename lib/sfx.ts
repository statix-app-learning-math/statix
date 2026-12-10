export const SFX_KEY = "statix:sfx";
export const VOLUME_KEY = "statix:volume";

type AudioSettings = {
  music: number;
  sfx: number;
  musicOn: boolean;
};

const DEFAULT_SETTINGS: AudioSettings = {
  music: 0.4,
  sfx: 0.6,
  musicOn: true,
};

let audioContext: AudioContext | null = null;
let lastNonZeroSfx = 0.6;

function hasWindow(): boolean {
  return typeof window !== "undefined";
}

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function readSettings(): AudioSettings {
  if (!hasWindow()) return { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(VOLUME_KEY);
    if (!raw) {
      // legacy fallback
      const legacy = window.localStorage.getItem(SFX_KEY);
      const sfx = legacy === "off" ? 0 : DEFAULT_SETTINGS.sfx;
      return { ...DEFAULT_SETTINGS, sfx };
    }
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      music: clamp01(typeof parsed.music === "number" ? parsed.music : DEFAULT_SETTINGS.music),
      sfx: clamp01(typeof parsed.sfx === "number" ? parsed.sfx : DEFAULT_SETTINGS.sfx),
      musicOn:
        typeof parsed.musicOn === "boolean" ? parsed.musicOn : DEFAULT_SETTINGS.musicOn,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function writeSettings(settings: AudioSettings): void {
  if (!hasWindow()) return;
  window.localStorage.setItem(VOLUME_KEY, JSON.stringify(settings));
  window.localStorage.setItem(SFX_KEY, settings.sfx > 0 ? "on" : "off");
  window.dispatchEvent(new Event("statix:volume-change"));
  window.dispatchEvent(new Event("statix:sfx-change"));
}

function getAudioContext(): AudioContext | null {
  if (!hasWindow()) return null;
  if (!audioContext) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioContext = new AudioContextCtor();
  }
  if (audioContext.state === "suspended") {
    void audioContext.resume();
  }
  return audioContext;
}

export function getSfxVolume(): number {
  return readSettings().sfx;
}

export function getSfxEnabled(): boolean {
  return getSfxVolume() > 0;
}

export function setSfxEnabled(enabled: boolean): void {
  if (!hasWindow()) return;
  const settings = readSettings();
  if (enabled) {
    const restore = settings.sfx > 0 ? settings.sfx : lastNonZeroSfx || 0.6;
    settings.sfx = clamp01(restore);
  } else {
    if (settings.sfx > 0) lastNonZeroSfx = settings.sfx;
    settings.sfx = 0;
  }
  writeSettings(settings);
}

function playTone(
  frequency: number,
  durationMs: number,
  startDelayMs = 0,
  gainValue = 0.08,
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const startAt = ctx.currentTime + startDelayMs / 1000;
  const endAt = startAt + durationMs / 1000;

  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, startAt);

  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(gainValue, startAt + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, endAt);

  oscillator.connect(gain);
  gain.connect(ctx.destination);

  oscillator.start(startAt);
  oscillator.stop(endAt);
}

function effectiveSfxGain(base: number): number {
  const volume = getSfxVolume();
  if (volume <= 0) return 0;
  // use volume as multiplier, scaled to keep prior feel around default 0.6
  return base * (volume / 0.6);
}

export function playClick(): void {
  const gain = effectiveSfxGain(0.08);
  if (gain <= 0) return;
  playTone(880, 60, 0, gain);
}

export function playCorrect(): void {
  const gain = effectiveSfxGain(0.08);
  if (gain <= 0) return;
  playTone(660, 90, 0, gain);
  playTone(990, 120, 100, gain);
}

export function playWrong(): void {
  const gain = effectiveSfxGain(0.08);
  if (gain <= 0) return;
  playTone(220, 150, 0, gain);
}
