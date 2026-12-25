import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../../config/theme";
import { LyraConstellation } from "../components/LyraConstellation";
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

const PROFILE_ROWS = [
  { k: "Tiến độ tín chỉ", v: "60 / 130 tín chỉ (GPA 3,05)" },
  { k: "Chứng chỉ ngoại ngữ", v: "IELTS 6.0 · chưa nộp" },
  { k: "Lịch cá nhân", v: "Đã nối Google Calendar" },
  { k: "Quyền truy cập", v: "Tự chọn từng nguồn" },
] as const;

export const Scene05_LyraReveal: React.FC<SceneProps> = ({ showSubtitles = true }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const exit = sceneExitStyle(frame, durationInFrames, fps);

  const phase2Start = Math.round(durationInFrames * 0.36);

  const logoReveal = spring({
    frame: frame - Math.round(fps * 0.12),
    fps,
    config: SPRING.editorial,
  });

  const shiftUp = smoothStep(
    frame,
    phase2Start - Math.round(fps * 0.12),
    phase2Start + Math.round(fps * 0.78),
    EASE_IN_OUT
  );

  const dockSlide = smoothStep(
    frame,
    phase2Start + Math.round(fps * 0.22),
    phase2Start + Math.round(fps * 1.07),
    EASE_OUT_EXPO
  );

  // Seam sweeps top-to-bottom right as the panels dock together
  const seamSweep = smoothStep(
    frame,
    phase2Start + Math.round(fps * 0.72),
    phase2Start + Math.round(fps * 1.24),
    EASE_OUT_QUINT
  );

  // Animated filtering inside Left Panel: irrelevant K68 rule starts visible then dims back
  const filterProgress = smoothStep(
    frame,
    phase2Start + Math.round(fps * 1.15),
    phase2Start + Math.round(fps * 1.68),
    EASE_IN_OUT
  );

  const irrelevantOpacity = interpolate(filterProgress, [0, 1], [0.85, 0.28]);
  const irrelevantScale = interpolate(filterProgress, [0, 1], [1.0, 0.97]);
  const activeBgAlpha = interpolate(filterProgress, [0, 1], [0.06, 0.24]);
  const activeBorderAlpha = interpolate(filterProgress, [0, 1], [0.35, 1.0]);
  const activeShiftX = interpolate(filterProgress, [0, 1], [10, 0]);

  const quoteOpacity = smoothStep(
    frame,
    phase2Start + Math.round(fps * 1.85),
    phase2Start + Math.round(fps * 2.42),
    EASE_OUT_QUINT
  );

  const leftPanelX = interpolate(dockSlide, [0, 1], [-110, 0]);
  const rightPanelX = interpolate(dockSlide, [0, 1], [110, 0]);

  return (
    <SceneShell sceneId="Scene05" variant="dark" showSubtitles={showSubtitles}>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          opacity: exit.opacity,
          transform: `translate3d(0, ${exit.translateY}px, 0)`,
        }}
      >
        {/* Lyra wordmark + constellation lockup */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 40,
            opacity: logoReveal,
            transform: `translate3d(0, ${interpolate(shiftUp, [0, 1], [24, -310])}px, 0) scale(${interpolate(
              shiftUp,
              [0, 1],
              [1.06, 0.52]
            )})`,
            willChange: "transform, opacity",
          }}
        >
          <LyraConstellation
            size={186}
            startFrame={0}
            drawDuration={Math.round(fps * 1.1)}
          />
          <div>
            <div
              style={{
                fontSize: 128,
                fontWeight: 800,
                letterSpacing: "-0.045em",
                lineHeight: 0.94,
                color: COLORS.white,
              }}
            >
              Lyra
            </div>
            <div
              style={{
                fontSize: 30,
                fontWeight: 500,
                color: "#CBD5E1",
                marginTop: 12,
                letterSpacing: "-0.01em",
              }}
            >
              Trợ lý đời sống sinh viên
            </div>
          </div>
        </div>

        {/* Phase 2: Two architectural panels docking flush along vertical seam */}
        {dockSlide > 0.004 && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 230,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 36,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "stretch",
                justifyContent: "center",
                width: "100%",
                maxWidth: 1260,
              }}
            >
              {/* Left Panel: Filtered school regulations */}
              <div
                style={{
                  flex: 1,
                  backgroundColor: "rgba(11, 18, 46, 0.84)",
                  border: "1px solid rgba(199, 210, 254, 0.28)",
                  borderRight: "none",
                  borderRadius: "8px 0 0 8px",
                  padding: "36px 40px",
                  opacity: dockSlide,
                  transform: `translate3d(${leftPanelX}px, 0, 0)`,
                  willChange: "transform, opacity",
                }}
              >
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: "0.14em",
                    color: "#93C5FD",
                    textTransform: "uppercase",
                    marginBottom: 22,
                  }}
                >
                  01 / QUY ĐỊNH & THỦ TỤC NHÀ TRƯỜNG
                </div>

                {/* Irrelevant K68 regulation — actively dims down & recedes */}
                <div
                  style={{
                    padding: "14px 18px",
                    borderLeft: "2px solid rgba(148, 163, 184, 0.3)",
                    marginBottom: 16,
                    opacity: irrelevantOpacity,
                    transform: `scale(${irrelevantScale})`,
                    transformOrigin: "left center",
                  }}
                >
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 600,
                      color: "#CBD5E1",
                      textDecoration: filterProgress > 0.65 ? "line-through" : "none",
                      textDecorationColor: "rgba(148, 163, 184, 0.55)",
                    }}
                  >
                    Quy chế đào tạo mới (177 trang) · Áp dụng Khoá 68
                  </div>
                  <div style={{ fontSize: 14.5, color: "#94A3B8", marginTop: 4 }}>
                    Đã loại bỏ vì không đúng khoá của bạn
                  </div>
                </div>

                {/* Highlighted active regulation matching K66 */}
                <div
                  style={{
                    padding: "20px 22px",
                    backgroundColor: `rgba(30, 58, 242, ${activeBgAlpha.toFixed(3)})`,
                    borderLeft: `3px solid rgba(96, 165, 250, ${activeBorderAlpha.toFixed(3)})`,
                    borderRadius: "0 6px 6px 0",
                    transform: `translate3d(${activeShiftX}px, 0, 0)`,
                    boxShadow: `0 0 ${Math.round(filterProgress * 26)}px rgba(30, 58, 242, ${(
                      filterProgress * 0.25
                    ).toFixed(3)})`,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      marginBottom: 12,
                    }}
                  >
                    <span style={{ fontSize: 22, fontWeight: 800, color: COLORS.white }}>
                      Quyết định 712/QĐ-ĐHKTQD
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        letterSpacing: "0.08em",
                        color: "#93C5FD",
                        opacity: 0.4 + 0.6 * filterProgress,
                      }}
                    >
                      ĐÚNG KHOÁ 66
                    </span>
                  </div>
                  <div style={{ fontSize: 17.5, color: "#E2E8F0", lineHeight: 1.65 }}>
                    <div>Chuẩn qua môn: từ 4,5 điểm</div>
                    <div>Chuẩn ngoại ngữ: IELTS 5.5</div>
                    <div>Nơi làm thủ tục: Một cửa, tầng G nhà A1</div>
                  </div>
                </div>
              </div>

              {/* Central vertical docking seam sweeping top-to-bottom */}
              <div
                style={{
                  width: 3,
                  background: `linear-gradient(180deg, ${COLORS.vegaGold} 0%, #60A5FA 100%)`,
                  boxShadow: `0 0 28px rgba(246, 201, 69, ${(0.75 * seamSweep).toFixed(3)})`,
                  transform: `scaleY(${seamSweep})`,
                  transformOrigin: "top center",
                  flexShrink: 0,
                  zIndex: 4,
                }}
              />

              {/* Right Panel: Opt-in personal profile */}
              <div
                style={{
                  flex: 1,
                  backgroundColor: "rgba(11, 18, 46, 0.84)",
                  border: "1px solid rgba(246, 201, 69, 0.34)",
                  borderLeft: "none",
                  borderRadius: "0 8px 8px 0",
                  padding: "36px 40px",
                  opacity: dockSlide,
                  transform: `translate3d(${rightPanelX}px, 0, 0)`,
                  willChange: "transform, opacity",
                }}
              >
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: "0.14em",
                    color: COLORS.vegaGold,
                    textTransform: "uppercase",
                    marginBottom: 22,
                  }}
                >
                  02 / HỒ SƠ CÁ NHÂN (BẠN CHO PHÉP)
                </div>

                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 800,
                    color: COLORS.white,
                    marginBottom: 20,
                  }}
                >
                  Khoá 66 · Chương trình chuẩn
                </div>

                <div style={{ display: "flex", flexDirection: "column" }}>
                  {PROFILE_ROWS.map((row, idx) => {
                    const rowP = smoothStep(
                      frame,
                      phase2Start + Math.round(fps * (0.95 + idx * 0.14)),
                      phase2Start + Math.round(fps * (1.35 + idx * 0.14)),
                      EASE_OUT_QUINT
                    );
                    return (
                      <div
                        key={row.k}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          padding: "14px 0",
                          borderBottom:
                            idx < 3 ? "1px solid rgba(255, 255, 255, 0.12)" : "none",
                          fontSize: 17.5,
                          opacity: rowP,
                          transform: `translate3d(0, ${(1 - rowP) * 10}px, 0)`,
                        }}
                      >
                        <span style={{ color: "#94A3B8", fontWeight: 500 }}>{row.k}</span>
                        <span style={{ color: COLORS.white, fontWeight: 700 }}>
                          {row.v}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Unified bottom payoff line */}
            <div
              style={{
                fontSize: 28,
                fontWeight: 600,
                color: COLORS.white,
                letterSpacing: "-0.015em",
                opacity: quoteOpacity,
                transform: `translate3d(0, ${(1 - quoteOpacity) * 12}px, 0)`,
              }}
            >
              “Quy định thì chung. Câu trả lời là của riêng bạn.”
            </div>
          </div>
        )}
      </div>
    </SceneShell>
  );
};
