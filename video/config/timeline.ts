export const FPS = 60;
export const TRANSITION_SEC = 0.65;
export const SHOW_SUBTITLES = true;
export const ACT2_SHOW_SUBTITLES = true;

export const ACT2_INTERVIEW_TRIM = {
  startSec: 0.0,
  endSec: 50.55,
} as const;

export const ACT1_COMPLETE_SEGMENTS = {
  stormFrames: 240,
  laptopFrames: 138,
  redLinesFrames: 210,
} as const;

export const ACT1_COMPLETE_DURATION_FRAMES =
  ACT1_COMPLETE_SEGMENTS.stormFrames +
  ACT1_COMPLETE_SEGMENTS.laptopFrames +
  ACT1_COMPLETE_SEGMENTS.redLinesFrames; // 588 (9.80s @ 60fps)

export const ACT2_DURATION_FRAMES = Math.round(
  (ACT2_INTERVIEW_TRIM.endSec - ACT2_INTERVIEW_TRIM.startSec) * FPS
); // 3033 (50.55s @ 60fps)

export const MASTER_TRANSITIONS_SEC = {
  act1ToAct2: 0.55,
  act2ToAct3: 0.75,
} as const;

export const AUDIO_CONFIG = {
  enabled: false,
  voiceoverEnabled: true,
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
  Scene01: 9.5,
  Scene02: 22.6,
  Scene03: 16.2,
  Scene04: 21.5,
  Scene05: 14.1,
  Scene06: 37.6,
  Scene07: 26.9,
  Scene08: 8.2,
} as const;

export type SceneId = keyof typeof SCENE_DURATIONS_SEC;

export const SCENE_VO_FILES: Record<SceneId, string> = {
  Scene01: "audio/vo/vo_scene01.m4a",
  Scene02: "audio/vo/vo_scene02.m4a",
  Scene03: "audio/vo/vo_scene03.m4a",
  Scene04: "audio/vo/vo_scene04.m4a",
  Scene05: "audio/vo/vo_scene05.m4a",
  Scene06: "audio/vo/vo_scene06.m4a",
  Scene07: "audio/vo/vo_scene07.m4a",
  Scene08: "audio/vo/vo_scene08.m4a",
};

export const SCENE_VO_DELAY_SEC: Record<SceneId, number> = {
  Scene01: 0.25,
  Scene02: 0.35,
  Scene03: 0.35,
  Scene04: 0.35,
  Scene05: 0.35,
  Scene06: 0.35,
  Scene07: 0.35,
  Scene08: 0.35,
};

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

export const getTotalMasterVideoFrames = (): number => {
  const act1 = ACT1_COMPLETE_DURATION_FRAMES;
  const act2 = ACT2_DURATION_FRAMES;
  const act3 = getTotalFullVideoFrames();
  const overlap =
    secToFrames(MASTER_TRANSITIONS_SEC.act1ToAct2) +
    secToFrames(MASTER_TRANSITIONS_SEC.act2ToAct3);
  return act1 + act2 + act3 - overlap;
};
