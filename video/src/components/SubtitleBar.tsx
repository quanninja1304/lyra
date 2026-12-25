import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SUBTITLES } from "../../config/script";
import { COLORS, fontFamily, LAYOUT } from "../../config/theme";
import type { SceneId } from "../../config/timeline";
import { EASE_IN_OUT, EASE_OUT_QUINT } from "../utils/motion";

interface SubtitleBarProps {
  sceneId: SceneId;
  variant: "light" | "dark";
}

export const SubtitleBar: React.FC<SubtitleBarProps> = ({ sceneId, variant }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Never duplicate the closing slogan on Scene08
  if (sceneId === "Scene08") return null;

  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames)));
  const cues = SUBTITLES[sceneId];

  const activeCue =
    cues.find((c) => progress >= c.startRatio && progress < c.endRatio) ??
    cues[cues.length - 1];

  if (!activeCue) return null;

  const cueDuration = Math.max(0.01, activeCue.endRatio - activeCue.startRatio);
  const localProgress = (progress - activeCue.startRatio) / cueDuration;

  const enterOpacity = interpolate(localProgress, [0, 0.09], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT_QUINT,
  });
  const exitOpacity = interpolate(localProgress, [0.91, 1], [1, 0.72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_IN_OUT,
  });
  const opacity = Math.min(enterOpacity, exitOpacity);

  const translateY = interpolate(localProgress, [0, 0.09], [8, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT_QUINT,
  });

  const isDark = variant === "dark";

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 28,
        paddingLeft: LAYOUT.safeX,
        paddingRight: LAYOUT.safeX,
      }}
    >
      <div
        style={{
          fontFamily,
          maxWidth: 1480,
          padding: isDark ? "4px 12px" : "8px 22px",
          borderRadius: isDark ? 0 : 4,
          backgroundColor: isDark ? "transparent" : "rgba(245, 246, 248, 0.92)",
          borderTop: isDark ? "none" : `1px solid ${COLORS.rule}`,
          color: isDark ? "rgba(255, 255, 255, 0.92)" : COLORS.ink,
          fontSize: 25,
          fontWeight: isDark ? 500 : 600,
          lineHeight: 1.4,
          textAlign: "center",
          textShadow: isDark ? "0 2px 16px rgba(4, 8, 24, 0.9)" : "none",
          opacity,
          transform: `translate3d(0, ${translateY}px, 0)`,
          letterSpacing: "-0.01em",
        }}
      >
        {activeCue.text}
      </div>
    </AbsoluteFill>
  );
};
