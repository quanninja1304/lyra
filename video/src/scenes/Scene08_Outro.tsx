import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PROJECT_META } from "../../config/script";
import { COLORS } from "../../config/theme";
import { LyraConstellation } from "../components/LyraConstellation";
import { SceneShell } from "../components/SceneShell";
import { EASE_OUT_EXPO, EASE_OUT_QUINT, smoothStep, SPRING } from "../utils/motion";

interface SceneProps {
  showSubtitles?: boolean;
}

export const Scene08_Outro: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const phase2Start = Math.round(durationInFrames * 0.38);

  const quoteSpring = spring({
    frame: frame - Math.round(fps * 0.2),
    fps,
    config: SPRING.editorial,
  });

  const brandSpring = spring({
    frame: frame - phase2Start,
    fps,
    config: SPRING.heavy,
  });

  const taglineProgress = smoothStep(
    frame,
    phase2Start + Math.round(fps * 0.28),
    phase2Start + Math.round(fps * 0.95),
    EASE_OUT_QUINT
  );

  const ruleScaleX = smoothStep(
    frame,
    phase2Start + Math.round(fps * 0.45),
    phase2Start + Math.round(fps * 1.25),
    EASE_OUT_EXPO
  );

  const footerOpacity = smoothStep(
    frame,
    phase2Start + Math.round(fps * 0.6),
    phase2Start + Math.round(fps * 1.35),
    EASE_OUT_QUINT
  );

  return (
    <SceneShell
      sceneId="Scene08"
      variant="dark"
      showIndex={false}
      showSubtitles={false}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: 30,
        }}
      >
        <LyraConstellation
          size={176}
          startFrame={0}
          drawDuration={Math.round(fps * 1.15)}
        />

        <div
          style={{
            fontSize: 34,
            fontWeight: 500,
            color: "#DBEAFE",
            maxWidth: 1140,
            lineHeight: 1.4,
            letterSpacing: "-0.015em",
            opacity: quoteSpring,
            transform: `translate3d(0, ${(1 - quoteSpring) * 18}px, 0)`,
          }}
        >
          “Quy định là của chung, nhưng câu trả lời là của riêng bạn.”
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div
            style={{
              fontSize: 132,
              fontWeight: 800,
              letterSpacing: "-0.045em",
              lineHeight: 0.94,
              color: COLORS.white,
              opacity: brandSpring,
              transform: `translate3d(0, ${(1 - brandSpring) * 20}px, 0) scale(${interpolate(
                brandSpring,
                [0, 1],
                [0.96, 1.0]
              )})`,
            }}
          >
            {PROJECT_META.projectName}
          </div>
          <div
            style={{
              fontSize: 30,
              fontWeight: 600,
              color: COLORS.vegaGold,
              letterSpacing: "-0.01em",
              opacity: taglineProgress,
              transform: `translate3d(0, ${(1 - taglineProgress) * 12}px, 0)`,
            }}
          >
            {PROJECT_META.tagline}.
          </div>
        </div>

        {/* Hairline drawn outward from center + spaced editorial metadata */}
        <div
          style={{
            marginTop: 22,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
          }}
        >
          <div
            style={{
              width: 480,
              height: 1,
              backgroundColor: "rgba(255, 255, 255, 0.24)",
              transform: `scaleX(${ruleScaleX})`,
              transformOrigin: "center center",
            }}
          />
          <div
            style={{
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: "0.16em",
              color: "#CBD5E1",
              textTransform: "uppercase",
              opacity: footerOpacity,
              transform: `translate3d(0, ${(1 - footerOpacity) * 8}px, 0)`,
            }}
          >
            <span style={{ color: COLORS.vegaGold, fontWeight: 800 }}>
              ĐỘI {PROJECT_META.teamName.toUpperCase()}
            </span>
            <span style={{ margin: "0 18px", opacity: 0.45 }}>·</span>
            <span>{PROJECT_META.competition.toUpperCase()}</span>
            <span style={{ margin: "0 18px", opacity: 0.45 }}>·</span>
            <span>TRACK THE DREAMER</span>
          </div>
        </div>
      </div>
    </SceneShell>
  );
};
