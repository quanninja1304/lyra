import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_OUT_EXPO, EASE_OUT_QUINT } from "../utils/motion";

interface AnimatedNumberProps {
  from?: number;
  to: number;
  startFrame?: number;
  durationSec?: number;
  durationFrames?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  style?: React.CSSProperties;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  from = 0,
  to,
  startFrame = 0,
  durationSec = 1.25,
  durationFrames,
  decimals = 0,
  prefix = "",
  suffix = "",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = durationFrames ?? Math.round(fps * durationSec);

  const progress = interpolate(frame, [startFrame, startFrame + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT_EXPO,
  });

  const value = from + (to - from) * progress;
  const formatted = value.toFixed(decimals).replace(".", ",");

  const settleProgress = interpolate(
    frame,
    [startFrame, startFrame + Math.round(fps * 0.28)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASE_OUT_QUINT,
    }
  );

  return (
    <span
      style={{
        display: "inline-block",
        fontVariantNumeric: "tabular-nums",
        opacity: settleProgress,
        transform: `translate3d(0, ${(1 - settleProgress) * 6}px, 0) scale(${
          0.97 + 0.03 * settleProgress
        })`,
        transformOrigin: "left bottom",
        ...style,
      }}
    >
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
