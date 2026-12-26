import React from "react";
import { AbsoluteFill } from "remotion";
import { springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import {
  ACT1_COMPLETE_DURATION_FRAMES,
  ACT2_DURATION_FRAMES,
  ACT2_SHOW_SUBTITLES,
  getTotalFullVideoFrames,
  MASTER_TRANSITIONS_SEC,
  secToFrames,
  SHOW_SUBTITLES,
} from "../config/timeline";
import { Act1_Complete } from "./act1/Act1_Complete";
import { Act2_Interview } from "./act2/Act2_Interview";
import { FullVideo } from "./FullVideo";

export interface MasterVideoProps {
  showAct2Subtitles?: boolean;
  showAct3Subtitles?: boolean;
}

export const MasterVideo: React.FC<MasterVideoProps> = ({
  showAct2Subtitles = ACT2_SHOW_SUBTITLES,
  showAct3Subtitles = SHOW_SUBTITLES,
}) => {
  const t12 = secToFrames(MASTER_TRANSITIONS_SEC.act1ToAct2);
  const t23 = secToFrames(MASTER_TRANSITIONS_SEC.act2ToAct3);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={ACT1_COMPLETE_DURATION_FRAMES}>
          <Act1_Complete />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={springTiming({
            config: { damping: 200 },
            durationInFrames: t12,
          })}
        />

        <TransitionSeries.Sequence durationInFrames={ACT2_DURATION_FRAMES}>
          <Act2_Interview showSubtitles={showAct2Subtitles} />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={springTiming({
            config: { damping: 200 },
            durationInFrames: t23,
          })}
        />

        <TransitionSeries.Sequence durationInFrames={getTotalFullVideoFrames()}>
          <FullVideo showSubtitles={showAct3Subtitles} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};

