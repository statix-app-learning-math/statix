export type MusicTrack = "login" | "menu" | "belajar" | "about";

export type AudioSettings = {
  music: number;
  sfx: number;
  musicOn: boolean;
};

export const VOLUME_KEY = "statix:volume";

const DEFAULT_SETTINGS: AudioSettings = {
  music: 0.4,
  sfx: 0.6,
  musicOn: true,
};

const TRACK_SRC: Record<MusicTrack, string> = {
  login: "/music/music-login.mp3",
  menu: "/music/music-menu.mp3",
  belajar: "/music/music-belajar.mp3",
  about: "/music/music-about.mp3",
};

let currentTrack: MusicTrack | null = null;
let queuedTrack: MusicTrack | null = null;
let audio: HTMLAudioElement | null = null;
let fadingAudio: HTMLAudioElement | null = null;
let fadeTimer: number | null = null;
let started = false;
let listenersBound = false;

function hasWindow(): boolean {
  return typeof window !== "undefined";
}

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function getSettings(): AudioSettings {
  if (!hasWindow()) return { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(VOLUME_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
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

function saveSettings(settings: AudioSettings): void {
  if (!hasWindow()) return;
  window.localStorage.setItem(VOLUME_KEY, JSON.stringify(settings));
  window.dispatchEvent(new Event("statix:volume-change"));
}

export function setMusicVolume(volume: number): void {
  const settings = getSettings();
  settings.music = clamp01(volume);
  saveSettings(settings);
  applyMusicVolume();
}

export function setSfxVolume(volume: number): void {
  const settings = getSettings();
  settings.sfx = clamp01(volume);
  if (settings.sfx > 0) window.localStorage.setItem("statix:sfx-last", String(settings.sfx));
  // keep legacy key in sync for older code paths
  window.localStorage.setItem("statix:sfx", settings.sfx > 0 ? "on" : "off");
  saveSettings(settings);
  window.dispatchEvent(new Event("statix:sfx-change"));
}

export function setMusicEnabled(enabled: boolean): void {
  const settings = getSettings();
  settings.musicOn = enabled;
  if (enabled && settings.music <= 0) {
    const last = Number(window.localStorage.getItem("statix:music-last") || "0.4");
    settings.music = clamp01(last > 0 ? last : 0.4);
  }
  if (!enabled && settings.music > 0) {
    window.localStorage.setItem("statix:music-last", String(settings.music));
  }
  saveSettings(settings);
  if (!enabled) {
    stopMusic(true);
  } else if (started && queuedTrack) {
    const track = queuedTrack;
    // force restart of desired track
    currentTrack = null;
    playTrack(track);
  }
}

function fadeInMusic(durationMs = 600): void {
  if (!queuedTrack) return;
  // The button press that enables sound is itself the user gesture.
  started = true;
  const settings = getSettings();
  const target = settings.musicOn ? settings.music : 0;
  if (target <= 0) return;
  clearFade();
  const el = ensureAudio();
  const src = TRACK_SRC[queuedTrack];
  if (currentTrack !== queuedTrack || !el.src.endsWith(src)) {
    el.src = src;
    currentTrack = queuedTrack;
  }
  el.volume = 0;
  void el.play().catch(() => {});
  const steps = 12;
  const stepMs = durationMs / steps;
  let step = 0;
  fadeTimer = window.setInterval(() => {
    step += 1;
    const t = Math.min(1, step / steps);
    el.volume = Math.max(0, target * t);
    if (t >= 1) {
      if (fadeTimer !== null) {
        window.clearInterval(fadeTimer);
        fadeTimer = null;
      }
      el.volume = target;
    }
  }, stepMs);
}

function fadeOutMusic(durationMs = 300): void {
  if (!audio || audio.paused) {
    stopMusic(true);
    return;
  }
  clearFade();
  const el = audio;
  const fromVol = el.volume;
  const steps = 6;
  const stepMs = durationMs / steps;
  let step = 0;
  fadeTimer = window.setInterval(() => {
    step += 1;
    const t = Math.min(1, step / steps);
    el.volume = Math.max(0, fromVol * (1 - t));
    if (t >= 1) {
      if (fadeTimer !== null) {
        window.clearInterval(fadeTimer);
        fadeTimer = null;
      }
      el.pause();
      el.volume = 0;
    }
  }, stepMs);
}

export function setMasterSound(enabled: boolean): void {
  const settings = getSettings();
  if (enabled) {
    const lastMusic = Number(window.localStorage.getItem("statix:music-last") || "0.4");
    const lastSfx = Number(window.localStorage.getItem("statix:sfx-last") || "0.6");
    settings.musicOn = true;
    settings.music = settings.music > 0 ? settings.music : clamp01(lastMusic > 0 ? lastMusic : 0.4);
    settings.sfx = settings.sfx > 0 ? settings.sfx : clamp01(lastSfx > 0 ? lastSfx : 0.6);
    window.localStorage.setItem("statix:sfx", "on");
    saveSettings(settings);
    window.dispatchEvent(new Event("statix:sfx-change"));
    window.dispatchEvent(new Event("statix:volume-change"));
    // Start the current page's music right away (press = user gesture).
    fadeInMusic(600);
    return;
  }
  if (settings.music > 0) window.localStorage.setItem("statix:music-last", String(settings.music));
  if (settings.sfx > 0) window.localStorage.setItem("statix:sfx-last", String(settings.sfx));
  settings.musicOn = false;
  settings.sfx = 0;
  window.localStorage.setItem("statix:sfx", "off");
  saveSettings(settings);
  window.dispatchEvent(new Event("statix:sfx-change"));
  window.dispatchEvent(new Event("statix:volume-change"));
  fadeOutMusic(300);
}

export function isMasterSoundOn(): boolean {
  const s = getSettings();
  return s.musicOn || s.sfx > 0;
}

function applyMusicVolume(): void {
  const settings = getSettings();
  const target = settings.musicOn ? settings.music : 0;
  if (audio) {
    // if a fade is running, let fade control; but still update base intent by adjusting when no fade
    if (fadeTimer === null) {
      audio.volume = target;
    }
  }
}

function clearFade(): void {
  if (fadeTimer !== null) {
    window.clearInterval(fadeTimer);
    fadeTimer = null;
  }
  if (fadingAudio) {
    fadingAudio.pause();
    fadingAudio.src = "";
    fadingAudio = null;
  }
}

function ensureAudio(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio();
    audio.loop = true;
    audio.preload = "auto";
  }
  return audio;
}

function bindStartListeners(): void {
  if (!hasWindow() || listenersBound) return;
  listenersBound = true;
  const start = () => {
    if (started) return;
    started = true;
    window.removeEventListener("pointerdown", start);
    window.removeEventListener("keydown", start);
    if (queuedTrack) {
      const track = queuedTrack;
      // play queued track now that we have a gesture
      const shouldPlay = getSettings().musicOn;
      if (shouldPlay) {
        startTrack(track, false);
      }
    }
  };
  window.addEventListener("pointerdown", start, { passive: true });
  window.addEventListener("keydown", start);
}

function startTrack(track: MusicTrack, fade: boolean): void {
  const settings = getSettings();
  const targetVolume = settings.musicOn ? settings.music : 0;
  const next = ensureAudio();
  const nextSrc = TRACK_SRC[track];

  if (currentTrack === track && next.src.endsWith(nextSrc)) {
    next.volume = targetVolume;
    if (settings.musicOn && next.paused) void next.play().catch(() => {});
    return;
  }

  if (fade && audio && !audio.paused && settings.musicOn) {
    // crossfade: fade out current into a temp, fade in new
    clearFade();
    fadingAudio = audio;
    audio = new Audio();
    audio.loop = true;
    audio.preload = "auto";
    audio.src = nextSrc;
    audio.volume = 0;
    const newAudio = audio;
    const oldAudio = fadingAudio;
    const fromVol = oldAudio.volume;
    const toVol = targetVolume;
    const steps = 12;
    const stepMs = 600 / steps;
    let step = 0;
    void newAudio.play().catch(() => {});
    fadeTimer = window.setInterval(() => {
      step += 1;
      const t = Math.min(1, step / steps);
      if (oldAudio) oldAudio.volume = Math.max(0, fromVol * (1 - t));
      newAudio.volume = Math.max(0, toVol * t);
      if (t >= 1) {
        clearFade();
        newAudio.volume = toVol;
      }
    }, stepMs);
  } else {
    clearFade();
    next.src = nextSrc;
    next.volume = targetVolume;
    if (settings.musicOn && targetVolume > 0) {
      void next.play().catch(() => {});
    } else {
      next.load();
      // do not autoplay; src is set but we won't play when off/0
      next.pause();
      next.volume = targetVolume;
    }
  }

  currentTrack = track;
}

export function playTrack(name: MusicTrack): void {
  if (!hasWindow()) return;
  bindStartListeners();
  const previous = queuedTrack;
  queuedTrack = name;

  const settings = getSettings();
  if (!started) {
    // queue only; do not load audio source before first gesture
    currentTrack = null;
    return;
  }

  if (!settings.musicOn) {
    // remember desired track but do not play
    currentTrack = name;
    return;
  }

  const shouldFade = previous !== null && previous !== name && audio !== null && !audio.paused;
  startTrack(name, shouldFade);
}

export function stopMusic(pauseOnly = false): void {
  clearFade();
  if (audio) {
    audio.pause();
    if (!pauseOnly) {
      audio.src = "";
      currentTrack = null;
    }
  }
  if (!pauseOnly) {
    queuedTrack = null;
  }
}

export function primeMusicForGesture(): void {
  if (!hasWindow()) return;
  bindStartListeners();
}
