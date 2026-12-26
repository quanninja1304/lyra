import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../config/theme";
import { EASE_IN_OUT, EASE_OUT_EXPO, EASE_OUT_QUINT, smoothStep, SPRING } from "../utils/motion";
import type { OverlayMode } from "./Act1_02_LaptopOverlay";

export const ACT1_03_DURATION_FRAMES = 288; // 4.8s @ 60fps (covers 0:06–0:10.8)

interface Act1RedLinesProps {
  mode?: OverlayMode;
  hudLabel?: string;
  withAudio?: boolean;
}

const RED_LINES = [
  { text: "Điểm Đoàn: chưa đạt yêu cầu", startSec: 0.15 },
  { text: "Đã lỡ: SHCD cuối khóa", startSec: 0.82 },
  { text: "Hoãn xét tốt nghiệp", startSec: 1.48 },
] as const;

// Exact HUD resting coordinates for the 22x22 red dot beside "REC"
const DOT_START_X = 960;
const DOT_START_Y = 540;
const DOT_END_X = 107; // left: 96 + half of 22px
const DOT_END_Y = 76; // top: 64 + half of 24px row height

export const Act1_03_RedLinesToRec: React.FC<Act1RedLinesProps> = ({
  mode = "preview",
  hudLabel = "4K · 60FPS · STUDENT INTERVIEW",
  withAudio = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  // 2.2s -> 2.45s: Lines 1 & 2 vanish cleanly
  const topLinesFadeOut = smoothStep(timeSec, 2.2, 2.46, EASE_IN_OUT);

  // 2.35s -> 2.74s: Line 3 contracts into the central red dot
  const line3Morph = smoothStep(timeSec, 2.35, 2.74, EASE_IN_OUT);
  const dotAppear = smoothStep(timeSec, 2.55, 2.76, EASE_OUT_QUINT);

  // 2.74s -> 3.42s: Red dot glides cleanly to top-left REC viewfinder slot
  const dotTravel = smoothStep(timeSec, 2.74, 3.42, EASE_OUT_EXPO);
  const dotX = interpolate(dotTravel, [0, 1], [DOT_START_X, DOT_END_X]);
  const dotY = interpolate(dotTravel, [0, 1], [DOT_START_Y, DOT_END_Y]);

  // 3.42s -> 4.02s: Black silence backdrop opens to reveal daytime campus footage / chroma / alpha
  const blackFadeOut = smoothStep(timeSec, 3.42, 4.02, EASE_IN_OUT);
  const blackOpacity = 1 - blackFadeOut;

  // 3.35s -> 3.85s: Minimalist camera viewfinder HUD fades in
  const hudOpacity = smoothStep(timeSec, 3.35, 3.85, EASE_OUT_QUINT);

  // Crisp blinking REC dot after docking (stays vibrant red even at low point)
  const recBlink =
    timeSec > 3.5 ? 0.68 + 0.32 * Math.sin((timeSec - 3.5) * 6.5) : 1;

  // Simple camera timecode counter starting once REC docks
  const recSecElapsed = Math.max(0, timeSec - 3.42);
  const tcSec = Math.floor(recSecElapsed).toString().padStart(2, "0");
  const tcFrames = Math.floor((recSecElapsed % 1) * 60)
    .toString()
    .padStart(2, "0");

  const underlyingBg =
    mode === "green" ? "#00B140" : mode === "preview" ? "#DCE6EE" : "transparent";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: underlyingBg,
        fontFamily,
        overflow: "hidden",
      }}
    >
      {withAudio && <Audio src={staticFile("audio/act1_03_redlines_drums.wav")} />}
      {/* Preview-only warm daylight placeholder representing Act 2 campus interview */}
      {mode === "preview" && (
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(155deg, #E2ECF5 0%, #CBD9E6 55%, #B8C7D6 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            color: "#1E293B",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "0.16em",
              color: "#475569",
              textTransform: "uppercase",
            }}
          >
            PHÂN CẢNH 2 · MỞ SÁNG SÂN TRƯỜNG BAN NGÀY
          </div>
          <div style={{ fontSize: 36, fontWeight: 800, color: "#0F172A" }}>
            “Lần gần nhất bạn lỡ một thông báo quan trọng là khi nào?”
          </div>
          <div style={{ fontSize: 19, color: "#475569" }}>
            (Khi dựng, đặt clip phỏng vấn sinh viên ở track dưới; bản _Alpha/_Green
            sẽ tự để lộ cảnh thật.)
          </div>
        </AbsoluteFill>
      )}

      {/* Black silence backdrop fading away cleanly to reveal interview */}
      {blackOpacity > 0.004 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#000000",
            opacity: mode === "green" && blackOpacity < 0.04 ? 0 : blackOpacity,
          }}
        />
      )}

      {/* 0:06–0:08.4 Three stark crimson lines slamming onto black screen */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 30,
          }}
        >
          {RED_LINES.map((line, idx) => {
            const startFrame = Math.round(line.startSec * fps);
            const impact = spring({
              frame: frame - startFrame,
              fps,
              config: SPRING.micro,
            });
            const enterOpacity = smoothStep(
              frame,
              startFrame,
              startFrame + Math.round(fps * 0.08),
              EASE_OUT_QUINT
            );

            const isThird = idx === 2;
            const opacity = isThird
              ? enterOpacity * (1 - line3Morph)
              : enterOpacity * (1 - topLinesFadeOut);
            const scaleX = isThird ? interpolate(line3Morph, [0, 1], [1, 0.08]) : 1;
            const scale = interpolate(impact, [0, 1], [1.08, 1.0]);
            const driftY = isThird
              ? 0
              : (idx === 0 ? -1 : 1) * topLinesFadeOut * 18;

            if (opacity <= 0.004) return null;

            return (
              <div
                key={line.text}
                style={{
                  fontSize: 66,
                  fontWeight: 800,
                  color: "#EF4444",
                  letterSpacing: "-0.025em",
                  lineHeight: 1.15,
                  textAlign: "center",
                  opacity,
                  transform: `translate3d(0, ${driftY}px, 0) scale(${scale}) scaleX(${scaleX})`,
                  textShadow: "0 0 36px rgba(239, 68, 68, 0.25)",
                }}
              >
                {line.text}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* Camera viewfinder HUD (high-contrast on bright daylight footage) */}
      {hudOpacity > 0.004 && (
        <AbsoluteFill style={{ opacity: hudOpacity, pointerEvents: "none" }}>
          {/* 4 corner viewfinder brackets with subtle dark contrast edge */}
          {[
            { top: 44, left: 48, borderTop: "3px solid #FFFFFF", borderLeft: "3px solid #FFFFFF" },
            { top: 44, right: 48, borderTop: "3px solid #FFFFFF", borderRight: "3px solid #FFFFFF" },
            { bottom: 44, left: 48, borderBottom: "3px solid #FFFFFF", borderLeft: "3px solid #FFFFFF" },
            { bottom: 44, right: 48, borderBottom: "3px solid #FFFFFF", borderRight: "3px solid #FFFFFF" },
          ].map((pos, idx) => (
            <div
              key={idx}
              style={{
                position: "absolute",
                width: 48,
                height: 48,
                opacity: 0.95,
                filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.45))",
                ...pos,
              }}
            />
          ))}

          {/* Top-left subtle dark HUD pill behind red dot + REC + timecode */}
          <div
            style={{
              position: "absolute",
              top: 56,
              left: 84,
              height: 40,
              paddingLeft: 46,
              paddingRight: 18,
              borderRadius: 6,
              backgroundColor: "rgba(15, 23, 42, 0.55)",
              display: "flex",
              alignItems: "center",
              gap: 16,
              color: "#FFFFFF",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <span
              style={{
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: "0.14em",
              }}
            >
              REC
            </span>
            <span
              style={{
                fontSize: 17,
                fontWeight: 600,
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                opacity: 0.92,
              }}
            >
              00:00:{tcSec}:{tcFrames}
            </span>
          </div>

          {/* Top-right technical HUD with crisp dark pill backing */}
          <div
            style={{
              position: "absolute",
              top: 56,
              right: 84,
              height: 40,
              padding: "0 18px",
              borderRadius: 6,
              backgroundColor: "rgba(15, 23, 42, 0.55)",
              display: "flex",
              alignItems: "center",
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: "#FFFFFF",
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            }}
          >
            {hudLabel}
          </div>

          {/* Subtle center focus crosshair (hidden only in preview mode with placeholder text) */}
          {mode !== "preview" && (
            <>
              <div
                style={{
                  position: "absolute",
                  left: 948,
                  top: 539,
                  width: 24,
                  height: 2,
                  backgroundColor: "rgba(255,255,255,0.65)",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.5)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 959,
                  top: 528,
                  width: 2,
                  height: 24,
                  backgroundColor: "rgba(255,255,255,0.65)",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.5)",
                }}
              />
            </>
          )}
        </AbsoluteFill>
      )}

      {/* Morphing crimson red dot gliding smoothly from center (960,540) to REC slot (107,76) */}
      {dotAppear > 0.004 && (
        <div
          style={{
            position: "absolute",
            left: dotX - 11,
            top: dotY - 11,
            width: 22,
            height: 22,
            borderRadius: 99,
            backgroundColor: "#EF4444",
            boxShadow:
              mode === "green"
                ? "none"
                : "0 0 22px rgba(239, 68, 68, 0.85)",
            opacity: dotAppear * recBlink,
            zIndex: 50,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
