import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SCENE_LABELS } from "../../config/script";
import { COLORS, fontFamily, LAYOUT } from "../../config/theme";
import {
  AUDIO_CONFIG,
  SCENE_VO_DELAY_SEC,
  SCENE_VO_FILES,
  secToFrames,
  TRANSITION_SEC,
  type SceneId,
} from "../../config/timeline";
import { EASE_IN_OUT, EASE_OUT_QUINT, smoothStep } from "../utils/motion";
import { SubtitleBar } from "./SubtitleBar";

interface SceneShellProps {
  sceneId: SceneId;
  variant?: "light" | "dark";
  pureWhite?: boolean;
  bgColor?: string;
  showIndex?: boolean;
  showSubtitles?: boolean;
  indexText?: string;
  children: React.ReactNode;
}

const NIGHT_STARS = [
  { x: 7, y: 14, r: 0.14, o: 0.36 },
  { x: 16, y: 31, r: 0.11, o: 0.24 },
  { x: 24, y: 10, r: 0.16, o: 0.4 },
  { x: 34, y: 45, r: 0.12, o: 0.22 },
  { x: 43, y: 15, r: 0.13, o: 0.3 },
  { x: 54, y: 8, r: 0.11, o: 0.22 },
  { x: 64, y: 21, r: 0.16, o: 0.42 },
  { x: 75, y: 11, r: 0.12, o: 0.32 },
  { x: 86, y: 25, r: 0.14, o: 0.36 },
  { x: 92, y: 16, r: 0.11, o: 0.28 },
  { x: 10, y: 64, r: 0.12, o: 0.22 },
  { x: 19, y: 79, r: 0.15, o: 0.32 },
  { x: 30, y: 87, r: 0.1, o: 0.2 },
  { x: 49, y: 84, r: 0.12, o: 0.18 },
  { x: 69, y: 78, r: 0.14, o: 0.28 },
  { x: 82, y: 71, r: 0.15, o: 0.35 },
  { x: 93, y: 63, r: 0.12, o: 0.28 },
  { x: 88, y: 89, r: 0.13, o: 0.22 },
  { x: 13, y: 48, r: 0.1, o: 0.2 },
  { x: 78, y: 46, r: 0.11, o: 0.22 },
];

export const SceneShell: React.FC<SceneShellProps> = ({
  sceneId,
  variant = "light",
  pureWhite = false,
  bgColor,
  showIndex = true,
  showSubtitles = true,
  indexText,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const isDark = variant === "dark";

  const transitionFrames = secToFrames(TRANSITION_SEC);
  const outEndOffset = Math.floor(transitionFrames * 0.48);
  const inStartFrame = Math.ceil(transitionFrames * 0.52);

  const labelIn =
    sceneId === "Scene01"
      ? smoothStep(frame, 0, Math.round(fps * 0.35), EASE_OUT_QUINT)
      : smoothStep(frame, inStartFrame, transitionFrames, EASE_OUT_QUINT);

  const outStart = durationInFrames - transitionFrames;
  const labelOut = smoothStep(
    frame,
    outStart,
    outStart + outEndOffset,
    EASE_IN_OUT
  );

  const labelOpacity = labelIn * (1 - labelOut);
  const labelTranslateY = (1 - labelIn) * 105 - labelOut * 105;

  const driftX = interpolate(frame, [0, durationInFrames], [0, 14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_IN_OUT,
  });

  const gentleScale = interpolate(frame, [0, durationInFrames], [1.0, 1.015], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_IN_OUT,
  });

  const rawLabel = indexText ?? SCENE_LABELS[sceneId].replace(" · ", " / ").toUpperCase();

  const resolvedBg =
    bgColor ??
    (isDark ? COLORS.nightTop : pureWhite ? COLORS.bgPure : COLORS.bgPaper);

  return (
    <AbsoluteFill
      style={{
        fontFamily,
        backgroundColor: resolvedBg,
        backgroundImage: isDark
          ? `radial-gradient(ellipse 75% 65% at 72% 20%, rgba(30, 58, 242, 0.34) 0%, transparent 65%),
             linear-gradient(160deg, ${COLORS.nightTop} 0%, ${COLORS.nightMid} 56%, ${COLORS.nightBottom} 100%)`
          : "none",
        overflow: "hidden",
        color: isDark ? COLORS.white : COLORS.ink,
      }}
    >
      {AUDIO_CONFIG.voiceoverEnabled && (
        <Sequence from={secToFrames(SCENE_VO_DELAY_SEC[sceneId])}>
          <Audio src={staticFile(SCENE_VO_FILES[sceneId])} />
        </Sequence>
      )}

      {/* Barely-drifting pinpoint stars for dark night-sky scenes */}
      {isDark && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            transform: `translate3d(${-driftX}px, 0, 0)`,
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
            {NIGHT_STARS.map((star, idx) => (
              <circle
                key={idx}
                cx={star.x}
                cy={star.y}
                r={star.r}
                fill="#FFFFFF"
                opacity={star.o}
              />
            ))}
          </svg>
        </AbsoluteFill>
      )}

      {/* Editorial top hairline & plain uppercase index */}
      {showIndex && (
        <>
          <div
            style={{
              position: "absolute",
              top: 32,
              left: LAYOUT.safeX,
              right: LAYOUT.safeX,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: isDark ? "rgba(224, 231, 255, 0.65)" : COLORS.inkMuted,
              textTransform: "uppercase",
              zIndex: 10,
            }}
          >
            <div style={{ overflow: "hidden", lineHeight: 1.35 }}>
              <span
                style={{
                  display: "inline-block",
                  opacity: labelOpacity,
                  transform: `translate3d(0, ${labelTranslateY}%, 0)`,
                }}
              >
                {rawLabel}
              </span>
            </div>
            <span style={{ opacity: 0.72 }}>LYRA</span>
          </div>
          <div
            style={{
              position: "absolute",
              top: 58,
              left: LAYOUT.safeX,
              right: LAYOUT.safeX,
              height: 1,
              backgroundColor: isDark ? "rgba(255, 255, 255, 0.14)" : COLORS.rule,
              zIndex: 10,
            }}
          />
        </>
      )}

      {/* Main editorial safe area with subtle living motion */}
      <AbsoluteFill
        style={{
          paddingTop: LAYOUT.safeTop,
          paddingBottom: LAYOUT.safeBottom,
          paddingLeft: LAYOUT.safeX,
          paddingRight: LAYOUT.safeX,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          transform: `scale(${gentleScale})`,
          transformOrigin: "center center",
        }}
      >
        {children}
      </AbsoluteFill>

      {showSubtitles && <SubtitleBar sceneId={sceneId} variant={variant} />}
    </AbsoluteFill>
  );
};
