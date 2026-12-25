import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import {
  AUDIO_CONFIG,
  getSceneDurationFrames,
  SCENE_ORDER,
  secToFrames,
  SHOW_SUBTITLES,
  TRANSITION_SEC,
  type SceneId,
} from "../config/timeline";
import { Scene01_MacroStats } from "./scenes/Scene01_MacroStats";
import { Scene02_GradPressure } from "./scenes/Scene02_GradPressure";
import { Scene03_FragmentedApps } from "./scenes/Scene03_FragmentedApps";
import { Scene04_Split42AndGap } from "./scenes/Scene04_Split42AndGap";
import { Scene05_LyraReveal } from "./scenes/Scene05_LyraReveal";
import { Scene06_FourCapabilities } from "./scenes/Scene06_FourCapabilities";
import { Scene07_ThreeBeneficiaries } from "./scenes/Scene07_ThreeBeneficiaries";
import { Scene08_Outro } from "./scenes/Scene08_Outro";

const SCENE_COMPONENTS: Record<SceneId, React.FC<{ showSubtitles?: boolean }>> = {
  Scene01: Scene01_MacroStats,
  Scene02: Scene02_GradPressure,
  Scene03: Scene03_FragmentedApps,
  Scene04: Scene04_Split42AndGap,
  Scene05: Scene05_LyraReveal,
  Scene06: Scene06_FourCapabilities,
  Scene07: Scene07_ThreeBeneficiaries,
  Scene08: Scene08_Outro,
};

interface FullVideoProps {
  showSubtitles?: boolean;
}

export const FullVideo: React.FC<FullVideoProps> = ({
  showSubtitles = SHOW_SUBTITLES,
}) => {
  const transitionFrames = secToFrames(TRANSITION_SEC);

  return (
    <AbsoluteFill>
      <TransitionSeries>
        {SCENE_ORDER.map((sceneId, index) => {
          const Component = SCENE_COMPONENTS[sceneId];
          const durationInFrames = getSceneDurationFrames(sceneId);

          return (
            <React.Fragment key={sceneId}>
              <TransitionSeries.Sequence durationInFrames={durationInFrames}>
                <Component showSubtitles={showSubtitles} />
              </TransitionSeries.Sequence>
              {index < SCENE_ORDER.length - 1 && (
                <TransitionSeries.Transition
                  presentation={fade()}
                  timing={springTiming({
                    config: { damping: 200 },
                    durationInFrames: transitionFrames,
                  })}
                />
              )}
            </React.Fragment>
          );
        })}
      </TransitionSeries>

      {/* Disabled-by-default audio hooks: enable in config/timeline.ts after adding files to public/audio/ */}
      {AUDIO_CONFIG.enabled && AUDIO_CONFIG.voiceoverFile && (
        <Audio src={staticFile(`audio/${AUDIO_CONFIG.voiceoverFile}`)} />
      )}
      {AUDIO_CONFIG.enabled && AUDIO_CONFIG.bgmFile && (
        <Audio
          src={staticFile(`audio/${AUDIO_CONFIG.bgmFile}`)}
          volume={AUDIO_CONFIG.bgmVolume}
          loop
        />
      )}
    </AbsoluteFill>
  );
};
