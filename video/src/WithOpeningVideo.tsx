import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { COLORS, fontFamily } from "../config/theme";
import {
  getTotalFullVideoFrames,
  OPENING_CLIP_CONFIG,
  secToFrames,
  TRANSITION_SEC,
} from "../config/timeline";
import { FullVideo } from "./FullVideo";

export const WithOpeningVideo: React.FC = () => {
  const transitionFrames = secToFrames(TRANSITION_SEC);

  if (!OPENING_CLIP_CONFIG.enabled) {
    return (
      <AbsoluteFill
        style={{
          fontFamily,
          backgroundColor: COLORS.nightTop,
          color: COLORS.white,
          alignItems: "center",
          justifyContent: "center",
          padding: 96,
          textAlign: "center",
        }}
      >
        <div
          style={{
            maxWidth: 980,
            padding: "48px 56px",
            borderRadius: 32,
            border: "2px dashed rgba(199,210,254,0.45)",
            backgroundColor: "rgba(255,255,255,0.06)",
          }}
        >
          <div style={{ fontSize: 36, fontWeight: 800, marginBottom: 16 }}>
            Vị trí chờ cho video người đóng mở đầu (Kiểu 1)
          </div>
          <div style={{ fontSize: 22, color: "#CBD5E1", lineHeight: 1.6 }}>
            Khi có file quay, đặt vào{" "}
            <strong style={{ color: COLORS.vegaGold }}>
              public/{OPENING_CLIP_CONFIG.file}
            </strong>{" "}
            và bật{" "}
            <strong style={{ color: COLORS.vegaGold }}>
              OPENING_CLIP_CONFIG.enabled = true
            </strong>{" "}
            trong <code>config/timeline.ts</code>.
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <TransitionSeries>
      <TransitionSeries.Sequence
        durationInFrames={secToFrames(OPENING_CLIP_CONFIG.durationSec)}
      >
        <OffthreadVideo
          src={staticFile(OPENING_CLIP_CONFIG.file)}
          muted={OPENING_CLIP_CONFIG.muted}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={springTiming({
          config: { damping: 200 },
          durationInFrames: transitionFrames,
        })}
      />
      <TransitionSeries.Sequence durationInFrames={getTotalFullVideoFrames()}>
        <FullVideo />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
