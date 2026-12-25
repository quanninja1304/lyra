import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../../config/theme";
import { AnimatedNumber } from "../components/AnimatedNumber";
import { SceneShell } from "../components/SceneShell";
import {
  EASE_IN_OUT,
  EASE_OUT_EXPO,
  EASE_OUT_QUINT,
  sceneExitStyle,
  smoothStep,
  SPRING,
} from "../utils/motion";

interface SceneProps {
  showSubtitles?: boolean;
}

export const Scene01_MacroStats: React.FC<SceneProps> = ({ showSubtitles = true }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const splitStart = Math.round(durationInFrames * 0.42);
  const exit = sceneExitStyle(frame, durationInFrames, fps);

  const leftEnter = spring({
    frame,
    fps,
    config: SPRING.editorial,
  });

  const ruleDraw = smoothStep(
    frame,
    Math.round(fps * 0.2),
    Math.round(fps * 1.05),
    EASE_OUT_QUINT
  );

  // Smooth 0.85s glide from centered stage to left column
  const split = smoothStep(
    frame,
    splitStart,
    splitStart + Math.round(fps * 0.85),
    EASE_IN_OUT
  );

  const dividerDraw = smoothStep(
    frame,
    splitStart + Math.round(fps * 0.18),
    splitStart + Math.round(fps * 0.92),
    EASE_OUT_QUINT
  );

  const rightEnter = smoothStep(
    frame,
    splitStart + Math.round(fps * 0.22),
    splitStart + Math.round(fps * 0.87),
    EASE_OUT_QUINT
  );

  const bar1ScaleX = smoothStep(
    frame,
    splitStart + Math.round(fps * 0.34),
    splitStart + Math.round(fps * 1.29),
    EASE_OUT_EXPO
  );

  const bar2ScaleX = smoothStep(
    frame,
    splitStart + Math.round(fps * 0.52),
    splitStart + Math.round(fps * 1.47),
    EASE_OUT_EXPO
  );

  const noteOpacity = smoothStep(
    frame,
    splitStart + Math.round(fps * 0.72),
    splitStart + Math.round(fps * 1.22),
    EASE_OUT_QUINT
  );

  const leftX = interpolate(split, [0, 1], [430, 0]);
  const leftScale = interpolate(split, [0, 1], [1.06, 0.92]);

  return (
    <SceneShell sceneId="Scene01" variant="light" showSubtitles={showSubtitles}>
      <div
        style={{
          flex: 1,
          position: "relative",
          display: "flex",
          alignItems: "center",
          opacity: exit.opacity,
          transform: `translate3d(0, ${exit.translateY}px, 0)`,
        }}
      >
        {/* Phase 1 hero block: 2,5+ triệu — glides smoothly left at Phase 2 */}
        <div
          style={{
            position: "absolute",
            left: 0,
            width: 780,
            transform: `translate3d(${leftX}px, ${(1 - leftEnter) * 18}px, 0) scale(${leftScale})`,
            transformOrigin: "left center",
            opacity: leftEnter,
          }}
        >
          <div
            style={{
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: COLORS.inkMuted,
              textTransform: "uppercase",
              marginBottom: 18,
            }}
          >
            QUY MÔ GIÁO DỤC ĐẠI HỌC VIỆT NAM
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 18,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <AnimatedNumber
              from={0}
              to={2.5}
              decimals={1}
              startFrame={Math.round(fps * 0.12)}
              durationSec={1.35}
              suffix="+"
              style={{
                fontSize: 210,
                fontWeight: 800,
                color: COLORS.ink,
                letterSpacing: "-0.055em",
                lineHeight: 0.9,
              }}
            />
            <span
              style={{
                fontSize: 64,
                fontWeight: 700,
                color: COLORS.lyraBlue,
                letterSpacing: "-0.03em",
              }}
            >
              triệu
            </span>
          </div>

          {/* Crisp 2px horizontal rule drawn via GPU scaleX */}
          <div
            style={{
              height: 2,
              backgroundColor: COLORS.ink,
              width: 620,
              transform: `scaleX(${ruleDraw})`,
              transformOrigin: "left center",
              marginTop: 28,
              marginBottom: 24,
            }}
          />

          <div
            style={{
              fontSize: 28,
              fontWeight: 600,
              color: COLORS.inkSecondary,
              lineHeight: 1.4,
              maxWidth: 620,
            }}
          >
            Sinh viên đại học trên cả nước
            <div
              style={{
                fontSize: 20,
                fontWeight: 500,
                color: COLORS.inkMuted,
                marginTop: 6,
              }}
            >
              Số liệu thống kê năm học 2025–2026
            </div>
          </div>
        </div>

        {/* Center vertical 1px architectural divider via GPU scaleY */}
        <div
          style={{
            position: "absolute",
            left: "45.5%",
            top: 90,
            width: 1,
            height: 540,
            backgroundColor: COLORS.rule,
            transform: `scaleY(${dividerDraw})`,
            transformOrigin: "top center",
          }}
        />

        {/* Phase 2 right column: 1 : 30,1 lecturer ratio */}
        <div
          style={{
            position: "absolute",
            left: "49.5%",
            right: 0,
            opacity: rightEnter,
            transform: `translate3d(${(1 - rightEnter) * 36}px, 0, 0)`,
          }}
        >
          <div
            style={{
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: COLORS.inkMuted,
              textTransform: "uppercase",
              marginBottom: 16,
            }}
          >
            TỶ LỆ SINH VIÊN / 1 GIẢNG VIÊN CƠ HỮU
          </div>

          <div
            style={{
              fontSize: 148,
              fontWeight: 800,
              color: COLORS.terracotta,
              letterSpacing: "-0.045em",
              lineHeight: 0.96,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            1 :{" "}
            <AnimatedNumber
              from={24.3}
              to={30.1}
              decimals={1}
              startFrame={splitStart + Math.round(fps * 0.28)}
              durationSec={1.25}
            />
          </div>

          <div
            style={{
              marginTop: 40,
              display: "flex",
              flexDirection: "column",
              gap: 24,
              maxWidth: 760,
            }}
          >
            {/* Row 1: Previous year (GPU scaleX bar) */}
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <span
                style={{
                  width: 140,
                  fontSize: 18,
                  fontWeight: 600,
                  color: COLORS.inkMuted,
                }}
              >
                Năm trước
              </span>
              <div
                style={{
                  flex: 1,
                  height: 36,
                  backgroundColor: COLORS.surfaceSubtle,
                  borderRadius: 2,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: "68%",
                    backgroundColor: COLORS.inkFaint,
                    borderRadius: 2,
                    transform: `scaleX(${bar1ScaleX})`,
                    transformOrigin: "left center",
                  }}
                />
              </div>
              <span
                style={{
                  width: 78,
                  fontSize: 26,
                  fontWeight: 700,
                  color: COLORS.inkSecondary,
                  textAlign: "right",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                24,3
              </span>
            </div>

            {/* Row 2: Current year (GPU scaleX bar) */}
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <span
                style={{
                  width: 140,
                  fontSize: 18,
                  fontWeight: 700,
                  color: COLORS.ink,
                }}
              >
                Hiện tại
              </span>
              <div
                style={{
                  flex: 1,
                  height: 36,
                  backgroundColor: COLORS.surfaceSubtle,
                  borderRadius: 2,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: "85%",
                    backgroundColor: COLORS.terracotta,
                    borderRadius: 2,
                    transform: `scaleX(${bar2ScaleX})`,
                    transformOrigin: "left center",
                  }}
                />
              </div>
              <span
                style={{
                  width: 78,
                  fontSize: 26,
                  fontWeight: 800,
                  color: COLORS.terracotta,
                  textAlign: "right",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                30,1
              </span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                paddingTop: 18,
                borderTop: `1px solid ${COLORS.rule}`,
                opacity: noteOpacity,
                transform: `translate3d(0, ${(1 - noteOpacity) * 8}px, 0)`,
              }}
            >
              <span
                style={{
                  fontSize: 19,
                  color: COLORS.inkSecondary,
                  fontWeight: 500,
                }}
              >
                Giảng viên ngày càng khó theo sát từng sinh viên
              </span>
              <span
                style={{
                  fontSize: 16,
                  fontWeight: 800,
                  color: COLORS.terracotta,
                  letterSpacing: "0.04em",
                }}
              >
                +24% SAU 1 NĂM
              </span>
            </div>
          </div>
        </div>

        {/* Bottom footnote */}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 18,
            fontSize: 14,
            fontWeight: 500,
            color: COLORS.inkMuted,
          }}
        >
          Nguồn: Số liệu giáo dục đại học năm học 2025–2026 (Giáo dục Việt Nam)
        </div>
      </div>
    </SceneShell>
  );
};
