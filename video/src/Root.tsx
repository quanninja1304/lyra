import React from "react";
import { Composition, Folder } from "remotion";
import { LAYOUT } from "../config/theme";
import {
  ACT1_COMPLETE_DURATION_FRAMES,
  ACT2_DURATION_FRAMES,
  ACT2_SHOW_SUBTITLES,
  FPS,
  getSceneDurationFrames,
  getTotalFullVideoFrames,
  getTotalMasterVideoFrames,
  getTotalWithOpeningFrames,
  SHOW_SUBTITLES,
} from "../config/timeline";
import { Act1_Complete } from "./act1/Act1_Complete";
import { Act2_Interview } from "./act2/Act2_Interview";
import { MasterVideo } from "./MasterVideo";
import {
  ACT1_01_DURATION_FRAMES,
  Act1_01_NotiStorm,
} from "./act1/Act1_01_NotiStorm";
import {
  ACT1_02_DURATION_FRAMES,
  Act1_02_LaptopOverlay,
} from "./act1/Act1_02_LaptopOverlay";
import {
  ACT1_03_DURATION_FRAMES,
  Act1_03_RedLinesToRec,
} from "./act1/Act1_03_RedLinesToRec";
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
        id="MasterVideo"
        component={MasterVideo}
        durationInFrames={getTotalMasterVideoFrames()}
        fps={FPS}
        width={LAYOUT.width}
        height={LAYOUT.height}
        defaultProps={{
          showAct2Subtitles: ACT2_SHOW_SUBTITLES,
          showAct3Subtitles: SHOW_SUBTITLES,
        }}
      />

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

      <Folder name="Act1-Opening">
        <Composition
          id="Act1-Complete"
          component={Act1_Complete}
          durationInFrames={ACT1_COMPLETE_DURATION_FRAMES}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
        />
        <Composition
          id="Act1-01-NotiStorm"
          component={Act1_01_NotiStorm}
          durationInFrames={ACT1_01_DURATION_FRAMES}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
        />
        <Composition
          id="Act1-02-LaptopOverlay-Preview"
          component={Act1_02_LaptopOverlay}
          durationInFrames={ACT1_02_DURATION_FRAMES}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
          defaultProps={{ mode: "preview" as const }}
        />
        <Composition
          id="Act1-02-LaptopOverlay-Green"
          component={Act1_02_LaptopOverlay}
          durationInFrames={ACT1_02_DURATION_FRAMES}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
          defaultProps={{ mode: "green" as const }}
        />
        <Composition
          id="Act1-02-LaptopOverlay-Alpha"
          component={Act1_02_LaptopOverlay}
          durationInFrames={ACT1_02_DURATION_FRAMES}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
          defaultProps={{ mode: "alpha" as const }}
        />
        <Composition
          id="Act1-03-RedLinesToRec-Preview"
          component={Act1_03_RedLinesToRec}
          durationInFrames={ACT1_03_DURATION_FRAMES}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
          defaultProps={{ mode: "preview" as const }}
        />
        <Composition
          id="Act1-03-RedLinesToRec-Green"
          component={Act1_03_RedLinesToRec}
          durationInFrames={ACT1_03_DURATION_FRAMES}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
          defaultProps={{ mode: "green" as const }}
        />
        <Composition
          id="Act1-03-RedLinesToRec-Alpha"
          component={Act1_03_RedLinesToRec}
          durationInFrames={ACT1_03_DURATION_FRAMES}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
          defaultProps={{ mode: "alpha" as const }}
        />
      </Folder>

      <Folder name="Act2-Interview">
        <Composition
          id="Act2-Interview"
          component={Act2_Interview}
          durationInFrames={ACT2_DURATION_FRAMES}
          fps={FPS}
          width={LAYOUT.width}
          height={LAYOUT.height}
          defaultProps={{ showSubtitles: ACT2_SHOW_SUBTITLES }}
        />
      </Folder>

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
