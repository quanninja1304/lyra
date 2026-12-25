export const FPS = 60;
export const TRANSITION_SEC = 0.65;
export const SHOW_SUBTITLES = true;

export const AUDIO_CONFIG = {
  enabled: false,
  voiceoverFile: "",
  bgmFile: "",
  bgmVolume: 0.14,
};

export const OPENING_CLIP_CONFIG = {
  enabled: false,
  file: "footage/opening.mp4",
  durationSec: 10,
  muted: false,
};

export const SCENE_DURATIONS_SEC = {
  Scene01: 11,
  Scene02: 17,
  Scene03: 16,
  Scene04: 17,
  Scene05: 14,
  Scene06: 25,
  Scene07: 18,
  Scene08: 8,
} as const;

export type SceneId = keyof typeof SCENE_DURATIONS_SEC;

export const SCENE_ORDER: SceneId[] = [
  "Scene01",
  "Scene02",
  "Scene03",
  "Scene04",
  "Scene05",
  "Scene06",
  "Scene07",
  "Scene08",
];

export const secToFrames = (sec: number): number => Math.round(sec * FPS);

export const sec = (seconds: number, fps: number = FPS): number =>
  Math.round(seconds * fps);

export const getSceneDurationFrames = (id: SceneId): number =>
  secToFrames(SCENE_DURATIONS_SEC[id]);

export const getTotalFullVideoFrames = (): number => {
  const sum = SCENE_ORDER.reduce((acc, id) => acc + getSceneDurationFrames(id), 0);
  const overlap = (SCENE_ORDER.length - 1) * secToFrames(TRANSITION_SEC);
  return sum - overlap;
};

export const getTotalWithOpeningFrames = (): number => {
  const openingFrames = OPENING_CLIP_CONFIG.enabled
    ? secToFrames(OPENING_CLIP_CONFIG.durationSec) - secToFrames(TRANSITION_SEC)
    : 0;
  return openingFrames + getTotalFullVideoFrames();
};
