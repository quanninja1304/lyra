import React from "react";
import { Composition, Folder } from "remotion";
import { LAYOUT } from "../config/theme";
import {
  FPS,
  getSceneDurationFrames,
  getTotalFullVideoFrames,
  getTotalWithOpeningFrames,
  SHOW_SUBTITLES,
} from "../config/timeline";
import { FullVideo } from "./FullVideo";
import { WithOpeningVideo } from "./WithOpeningVideo";
import { Scene01_MacroStats } from "./scenes/Scene01_MacroStats";
import { Scene02_GradPressure } from "./scenes/Scene02_GradPressure";
import { Scene03_FragmentedApps } from "./scenes/Scene03_FragmentedApps";
import { Scene04_Split42AndGap } from "./scenes/Scene04_Split42AndGap";
import { Scene05_LyraReveal } from "./scenes/Scene05_LyraReveal";
import { Scene06_FourCapabilities } from "./scenes/Scene06_FourCapabilities";
import { Scene07_ThreeBeneficiaries } from "./scenes/Scene07_ThreeBeneficiaries";
import { Scene08_Outro } from "./scenes/Scene08_Outro";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="FullVideo"
        component={FullVideo}
        durationInFrames={getTotalFullVideoFrames()}
        fps={FPS}
        width={LAYOUT.width}
        height={LAYOUT.height}
        defaultProps={{ showSubtitles: SHOW_SUBTITLES }}
      />

      <Composition
        id="WithOpeningVideo"
        component={WithOpeningVideo}
        durationInFrames={getTotalWithOpeningFrames()}
        fps={FPS}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />

      <Folder name="Scenes">
        <Composition
          id="Scene01"
          component={Scene01_MacroStats}
          durationInFrames={getSceneDurationFrames("Scene01")}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
          defaultProps={{ showSubtitles: SHOW_SUBTITLES }}
        />
        <Composition
          id="Scene02"
          component={Scene02_GradPressure}
          durationInFrames={getSceneDurationFrames("Scene02")}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
          defaultProps={{ showSubtitles: SHOW_SUBTITLES }}
        />
        <Composition
          id="Scene03"
          component={Scene03_FragmentedApps}
          durationInFrames={getSceneDurationFrames("Scene03")}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
          defaultProps={{ showSubtitles: SHOW_SUBTITLES }}
        />
        <Composition
          id="Scene04"
          component={Scene04_Split42AndGap}
          durationInFrames={getSceneDurationFrames("Scene04")}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
          defaultProps={{ showSubtitles: SHOW_SUBTITLES }}
        />
        <Composition
          id="Scene05"
          component={Scene05_LyraReveal}
          durationInFrames={getSceneDurationFrames("Scene05")}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
          defaultProps={{ showSubtitles: SHOW_SUBTITLES }}
        />
        <Composition
          id="Scene06"
          component={Scene06_FourCapabilities}
          durationInFrames={getSceneDurationFrames("Scene06")}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
          defaultProps={{ showSubtitles: SHOW_SUBTITLES }}
        />
        <Composition
          id="Scene07"
          component={Scene07_ThreeBeneficiaries}
          durationInFrames={getSceneDurationFrames("Scene07")}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
          defaultProps={{ showSubtitles: SHOW_SUBTITLES }}
        />
        <Composition
          id="Scene08"
          component={Scene08_Outro}
          durationInFrames={getSceneDurationFrames("Scene08")}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
          defaultProps={{ showSubtitles: SHOW_SUBTITLES }}
        />
      </Folder>
    </>
  );
};

