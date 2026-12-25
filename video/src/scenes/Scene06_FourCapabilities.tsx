import React from "react";
import {
  AbsoluteFill,
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, SHADOWS } from "../../config/theme";
import { AnimatedNumber } from "../components/AnimatedNumber";
import { LyraConstellation } from "../components/LyraConstellation";
import { OdometerNumber } from "../components/OdometerNumber";
import { PhoneMockup } from "../components/PhoneMockup";
import { SceneShell } from "../components/SceneShell";
import {
  bandPresence,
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

const CAPABILITIES = [
  {
    num: "01",
    title: "Thủ tục đúng khoá, rõ nguồn",
    desc: "Chỉ đúng quyết định, phòng ban và giấy tờ cần mang theo từng khoá học.",
    start: 0.0,
    end: 0.24,
  },
  {
    num: "02",
    title: "Tính điểm mục tiêu GPA",
    desc: "Quy đổi từ mục tiêu toàn khoá ra điểm thi cuối kỳ tối thiểu của từng môn.",
    start: 0.24,
    end: 0.46,
  },
  {
    num: "03",
    title: "Nhắc sớm & lọc thông báo nhiễu",
    desc: "Đọc hộ hàng chục thông báo, chỉ nổi bật việc liên quan tới hạn của bạn.",
    start: 0.46,
    end: 0.74,
  },
  {
    num: "04",
    title: "Kiểm soát dữ liệu & bấm đồng ý",
    desc: "Mỗi nguồn bật riêng, mặc định tắt. Lịch chỉ thay đổi khi bạn xác nhận.",
    start: 0.74,
    end: 1.0,
  },
] as const;

const PRIVACY_SOURCES = [
  { name: "Google Calendar", shouldEnable: true },
  { name: "Notion ghi chú", shouldEnable: true },
  { name: "Ảnh bảng điểm", shouldEnable: true },
  { name: "Toàn bộ hộp thư", shouldEnable: false },
] as const;

const getLocal = (p: number, idx: number): number => {
  const cap = CAPABILITIES[idx];
  return Math.min(1, Math.max(0, (p - cap.start) / (cap.end - cap.start)));
};

const getScreenTransform = (
  p: number,
  idx: number,
  presence: number
): React.CSSProperties => {
  const cap = CAPABILITIES[idx];
  const mid = (cap.start + cap.end) / 2;
  const isExiting = p > mid;
  const dy = isExiting ? -(1 - presence) * 20 : (1 - presence) * 24;
  const sc = isExiting ? 0.96 + 0.04 * presence : 0.97 + 0.03 * presence;
  return {
    opacity: presence,
    transform: `translate3d(0, ${dy}px, 0) scale(${sc})`,
    pointerEvents: "none",
  };
};

export const Scene06_FourCapabilities: React.FC<SceneProps> = ({
  showSubtitles = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const p = frame / Math.max(1, durationInFrames);
  const exit = sceneExitStyle(frame, durationInFrames, fps);

  const phoneEnter = spring({
    frame,
    fps,
    config: SPRING.heavy,
  });

  // Smooth continuous presence curves across all 4 capability sub-scenes
  const accW = CAPABILITIES.map((cap) =>
    bandPresence(p, cap.start, cap.end, 0.032)
  );
  const screenW = CAPABILITIES.map((cap) =>
    bandPresence(p, cap.start, cap.end, 0.03)
  );

  // Per-phase local normalized progress [0..1]
  const l0 = getLocal(p, 0);
  const l1 = getLocal(p, 1);
  const l2 = getLocal(p, 2);
  const l3 = getLocal(p, 3);

  const s0Start = Math.round(CAPABILITIES[0].start * durationInFrames);
  const s1Start = Math.round(CAPABILITIES[1].start * durationInFrames);
  const s2Start = Math.round(CAPABILITIES[2].start * durationInFrames);
  const s3Start = Math.round(CAPABILITIES[3].start * durationInFrames);

  // Screen 1 micro-physics
  const s0Q1 = spring({ frame: frame - (s0Start + Math.round(fps * 0.16)), fps, config: SPRING.uiPop });
  const s0A1 = smoothStep(l0, 0.12, 0.28, EASE_OUT_QUINT);
  const s0Q2 = spring({ frame: frame - (s0Start + Math.round(fps * 1.95)), fps, config: SPRING.uiPop });
  const s0Pop = spring({ frame: frame - (s0Start + Math.round(fps * 2.55)), fps, config: SPRING.uiPop });
  const s0PopOpacity = smoothStep(l0, 0.42, 0.56, EASE_OUT_QUINT);
  const s0BgDim = interpolate(s0PopOpacity, [0, 1], [1, 0.72]);

  // Screen 2 micro-physics (GPA pop-out card with striped bar + AnimatedNumber/OdometerNumber)
  const s1Q1 = spring({ frame: frame - (s1Start + Math.round(fps * 0.12)), fps, config: SPRING.uiPop });
  const s1Pop = spring({ frame: frame - (s1Start + Math.round(fps * 0.34)), fps, config: SPRING.uiPop });
  const s1GpaFill = smoothStep(l1, 0.14, 0.72, EASE_OUT_EXPO);
  const s1SubjectP = smoothStep(l1, 0.34, 0.54, EASE_OUT_QUINT);

  // Screen 3 micro-physics (IELTS hero notification pop-out + background depth scale)
  const s2Pop = spring({ frame: frame - (s2Start + Math.round(fps * 0.35)), fps, config: SPRING.uiPop });
  const s2PopOpacity = smoothStep(l2, 0.05, 0.18, EASE_OUT_QUINT);
  const s2ClockScale = interpolate(s2PopOpacity, [0, 1], [1.0, 0.95]);
  const s2Secondary = smoothStep(l2, 0.28, 0.46, EASE_OUT_QUINT);
  const s2Summary = smoothStep(l2, 0.42, 0.6, EASE_OUT_QUINT);

  // Screen 4 micro-physics (opt-in toggles sliding ON + smooth consent morph)
  const btnPress =
    l3 >= 0.49 && l3 <= 0.61
      ? interpolate(l3, [0.49, 0.54, 0.61], [1, 0.93, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_IN_OUT,
        })
      : 1;
  const confirmMorph = smoothStep(l3, 0.56, 0.69, EASE_IN_OUT);
  const cardBg = interpolateColors(confirmMorph, [0, 1], [COLORS.white, COLORS.forestSoft]);
  const cardBorder = interpolateColors(
    confirmMorph,
    [0, 1],
    [COLORS.lyraBlue, COLORS.forest]
  );

  // Lock screen background cross-dissolve weight (Screen 3 = index 2)
  const lockBgAlpha = screenW[2];

  // Unclipped pop-out overlay layer (smoothly cross-faded alongside phone screens)
  const phoneOverlay = (
    <>
      {/* Pop-out 1: onegate.neu.edu.vn */}
      {screenW[0] > 0.005 && (
        <div
          style={{
            position: "absolute",
            left: -34,
            right: -34,
            bottom: 84,
            backgroundColor: COLORS.white,
            borderRadius: 22,
            border: `1px solid ${COLORS.rule}`,
            padding: "20px 22px",
            boxShadow: SHADOWS.popout,
            opacity: screenW[0] * s0PopOpacity,
            transform: `translate3d(0, ${(1 - s0Pop) * 26 - (p > 0.12 ? (1 - screenW[0]) * 18 : 0)}px, 0) scale(${interpolate(
              s0Pop,
              [0, 1],
              [0.9, 1.0]
            ) * (0.96 + 0.04 * screenW[0])})`,
            willChange: "transform, opacity",
          }}
        >
          <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.ink }}>
            onegate.neu.edu.vn
          </div>
          <div style={{ fontSize: 15.5, color: COLORS.inkSecondary, marginTop: 4 }}>
            Một cửa, tầng G nhà A1 · Máy lẻ 5000
          </div>
          <div style={{ fontSize: 13, color: COLORS.inkMuted, marginTop: 4 }}>
            Nguồn cập nhật tháng 10/2026
          </div>
          <div
            style={{
              marginTop: 14,
              backgroundColor: COLORS.lyraBlue,
              color: COLORS.white,
              borderRadius: 12,
              padding: "11px 14px",
              fontSize: 15.5,
              fontWeight: 700,
              textAlign: "center",
            }}
          >
            Mở trang nộp hồ sơ
          </div>
        </div>
      )}

      {/* Pop-out 2: GPA diagonal-striped progress bar card */}
      {screenW[1] > 0.005 && (
        <div
          style={{
            position: "absolute",
            left: -36,
            right: -36,
            top: 230,
            backgroundColor: COLORS.white,
            borderRadius: 24,
            border: `1px solid ${COLORS.rule}`,
            padding: "24px 26px",
            boxShadow: SHADOWS.popout,
            opacity: screenW[1] * Math.min(1, s1Pop * 1.15),
            transform: `translate3d(0, ${(1 - s1Pop) * 24 - (p > 0.35 ? (1 - screenW[1]) * 18 : 0)}px, 0) scale(${interpolate(
              s1Pop,
              [0, 1],
              [0.92, 1.0]
            ) * (0.96 + 0.04 * screenW[1])})`,
            willChange: "transform, opacity",
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.ink }}>
            Kịp.{" "}
            <span style={{ fontSize: 18, fontWeight: 500, color: COLORS.inkSecondary }}>
              Bằng Giỏi cần từ 3,20.
            </span>
          </div>

          <div
            style={{
              marginTop: 22,
              height: 24,
              borderRadius: 6,
              backgroundColor: "#E2E8F0",
              overflow: "hidden",
              display: "flex",
            }}
          >
            <div
              style={{
                width: "46%",
                backgroundColor: COLORS.ink,
                transform: `scaleX(${s1GpaFill})`,
                transformOrigin: "left center",
              }}
            />
            <div
              style={{
                width: "54%",
                backgroundImage: `repeating-linear-gradient(-45deg, ${COLORS.lyraBlue}, ${COLORS.lyraBlue} 7px, #4F67FF 7px, #4F67FF 14px)`,
                transform: `scaleX(${Math.max(0, Math.min(1, (s1GpaFill - 0.12) / 0.88))})`,
                transformOrigin: "left center",
              }}
            />
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 18,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <div>
              <AnimatedNumber
                from={0}
                to={3.05}
                decimals={2}
                startFrame={s1Start + Math.round(fps * 0.45)}
                durationSec={1.2}
                style={{ fontSize: 30, fontWeight: 800, color: COLORS.ink }}
              />
              <div style={{ fontSize: 14, color: COLORS.inkMuted, fontWeight: 500 }}>
                60 tín đã học
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <AnimatedNumber
                from={0}
                to={3.33}
                decimals={2}
                startFrame={s1Start + Math.round(fps * 0.65)}
                durationSec={1.2}
                style={{ fontSize: 30, fontWeight: 800, color: COLORS.lyraBlue }}
              />
              <div style={{ fontSize: 14, color: COLORS.inkMuted, fontWeight: 500 }}>
                70 tín còn lại
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pop-out 3: IELTS lock-screen hero notification */}
      {screenW[2] > 0.005 && (
        <div
          style={{
            position: "absolute",
            left: -48,
            right: -48,
            top: 238,
            backgroundColor: COLORS.white,
            borderRadius: 26,
            padding: "24px 26px",
            boxShadow: SHADOWS.popoutDark,
            opacity: screenW[2] * s2PopOpacity,
            transform: `translate3d(0, ${(1 - s2Pop) * 28 - (p > 0.6 ? (1 - screenW[2]) * 18 : 0)}px, 0) scale(${interpolate(
              s2Pop,
              [0, 1],
              [0.88, 1.0]
            ) * (0.96 + 0.04 * screenW[2])})`,
            willChange: "transform, opacity",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 14,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: `linear-gradient(135deg, ${COLORS.nightMid} 0%, ${COLORS.lyraBlue} 100%)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <LyraConstellation
                  size={24}
                  startFrame={0}
                  drawDuration={1}
                  glow={false}
                />
              </div>
              <span style={{ fontSize: 16, fontWeight: 700, color: COLORS.ink }}>
                Lyra
              </span>
            </div>
            <span style={{ fontSize: 14, color: COLORS.inkMuted }}>bây giờ</span>
          </div>

          <div
            style={{
              fontSize: 27,
              fontWeight: 800,
              color: COLORS.ink,
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
            }}
          >
            Còn 5 ngày để nộp IELTS
          </div>
          <div style={{ fontSize: 17, color: COLORS.inkSecondary, marginTop: 6 }}>
            Bạn đủ chuẩn, chỉ chưa nộp.
          </div>

          <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
            <div
              style={{
                flex: 1.15,
                backgroundColor: COLORS.lyraBlue,
                color: COLORS.white,
                textAlign: "center",
                padding: "12px 14px",
                borderRadius: 14,
                fontSize: 15,
                fontWeight: 700,
              }}
            >
              Xem giấy tờ cần có
            </div>
            <div
              style={{
                flex: 1,
                backgroundColor: COLORS.lyraBlueSoft,
                color: COLORS.lyraBlue,
                textAlign: "center",
                padding: "12px 14px",
                borderRadius: 14,
                fontSize: 15,
                fontWeight: 700,
              }}
            >
              Nhắc lại ngày mai
            </div>
          </div>
        </div>
      )}
    </>
  );

  return (
    <SceneShell sceneId="Scene06" variant="light" showSubtitles={showSubtitles}>
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 72,
          opacity: exit.opacity,
          transform: `translate3d(0, ${exit.translateY}px, 0)`,
        }}
      >
        {/* Left column (39%): Continuous smooth editorial accordion (ZERO layout jump) */}
        <div
          style={{
            width: "39%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              fontSize: 13.5,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: COLORS.lyraBlue,
              textTransform: "uppercase",
              marginBottom: 14,
            }}
          >
            NĂNG LỰC CỐT LÕI
          </div>
          <h1
            style={{
              margin: "0 0 36px 0",
              fontSize: 40,
              fontWeight: 800,
              color: COLORS.ink,
              letterSpacing: "-0.025em",
              lineHeight: 1.18,
            }}
          >
            Giải quyết trọn vẹn
            <br />
            4 việc sát sườn
          </h1>

          <div>
            {CAPABILITIES.map((cap, idx) => {
              const w = accW[idx];
              const isPast = p > cap.end;
              const inactiveColor = isPast ? COLORS.inkMuted : COLORS.inkFaint;
              const titleColor = interpolateColors(w, [0, 1], [inactiveColor, COLORS.ink]);
              const numColor = interpolateColors(
                w,
                [0, 1],
                [inactiveColor, COLORS.lyraBlue]
              );

              return (
                <div
                  key={cap.num}
                  style={{
                    position: "relative",
                    paddingTop: 18 + 6 * w,
                    paddingBottom: 18 + 6 * w,
                    borderTop: `1px solid ${COLORS.rule}`,
                    borderBottom:
                      idx === CAPABILITIES.length - 1
                        ? `1px solid ${COLORS.rule}`
                        : "none",
                  }}
                >
                  {/* Smooth GPU top active rule */}
                  <div
                    style={{
                      position: "absolute",
                      top: -1,
                      left: 0,
                      right: 0,
                      height: 2.5,
                      backgroundColor: COLORS.lyraBlue,
                      transform: `scaleX(${w})`,
                      transformOrigin: "left center",
                    }}
                  />

                  <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
                    <span
                      style={{
                        fontSize: 18,
                        fontWeight: 800,
                        color: numColor,
                        fontVariantNumeric: "tabular-nums",
                        width: 30,
                        flexShrink: 0,
                        transform: `scale(${0.86 + 0.14 * w})`,
                        transformOrigin: "left center",
                      }}
                    >
                      {cap.num}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontSize: 25,
                          fontWeight: 700 + (w > 0.5 ? 100 : 0),
                          color: titleColor,
                          letterSpacing: "-0.015em",
                          transform: `scale(${0.84 + 0.16 * w})`,
                          transformOrigin: "left center",
                        }}
                      >
                        {cap.title}
                      </div>
                      {/* Always-mounted smooth accordion description */}
                      <div
                        style={{
                          maxHeight: w * 86,
                          overflow: "hidden",
                          opacity: w,
                          transform: `translate3d(0, ${(1 - w) * -8}px, 0)`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: 18,
                            color: COLORS.inkSecondary,
                            lineHeight: 1.48,
                            paddingTop: 8,
                            fontWeight: 500,
                          }}
                        >
                          {cap.desc}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column (61%): Large PhoneMockup with smooth cross-faded screens */}
        <div
          style={{
            flex: 1,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            opacity: phoneEnter,
            transform: `translate3d(0, ${(1 - phoneEnter) * 26}px, 0)`,
            overflow: "visible",
          }}
        >
          <PhoneMockup
            width={464}
            height={790}
            timeText={lockBgAlpha > 0.5 ? "07:30" : "07:42"}
            darkStatusBar={lockBgAlpha > 0.5}
            screenBackground="#F7F8FA"
            screenBackdrop={
              lockBgAlpha > 0.005 ? (
                <AbsoluteFill
                  style={{
                    background: `linear-gradient(165deg, ${COLORS.nightTop} 0%, ${COLORS.nightMid} 56%, ${COLORS.nightBottom} 100%)`,
                    opacity: lockBgAlpha,
                    zIndex: 0,
                  }}
                />
              ) : null
            }
            overlay={phoneOverlay}
          >
            {/* Shared white app header (cross-fades out smoothly during Screen 3) */}
            <div
              style={{
                padding: "12px 24px 14px",
                borderBottom: `1px solid ${COLORS.rule}`,
                backgroundColor: COLORS.white,
                display: "flex",
                alignItems: "center",
                gap: 12,
                opacity: 1 - lockBgAlpha,
                zIndex: 2,
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: `linear-gradient(135deg, ${COLORS.nightMid} 0%, ${COLORS.lyraBlue} 100%)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <LyraConstellation
                  size={28}
                  startFrame={0}
                  drawDuration={1}
                  glow={false}
                />
              </div>
              <div>
                <div style={{ fontSize: 17, fontWeight: 800, color: COLORS.ink }}>
                  Lyra
                </div>
                <div
                  style={{
                    fontSize: 12.5,
                    color: COLORS.inkMuted,
                    fontWeight: 500,
                  }}
                >
                  Khoá 66, đã học 60/130 tín chỉ
                </div>
              </div>
            </div>

            {/* Layered Screen Container */}
            <div style={{ flex: 1, position: "relative", zIndex: 2 }}>
              {/* SCREEN 1: Procedure Q&A */}
              {screenW[0] > 0.005 && (
                <AbsoluteFill
                  style={{
                    padding: "26px 22px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 16,
                    ...getScreenTransform(p, 0, screenW[0]),
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 16,
                      opacity: s0BgDim,
                    }}
                  >
                    <div
                      style={{
                        alignSelf: "flex-end",
                        backgroundColor: COLORS.lyraBlue,
                        color: COLORS.white,
                        padding: "13px 18px",
                        borderRadius: "20px 20px 6px 20px",
                        fontSize: 17,
                        fontWeight: 600,
                        opacity: Math.min(1, s0Q1),
                        transform: `translate3d(0, ${(1 - s0Q1) * 14}px, 0) scale(${interpolate(
                          s0Q1,
                          [0, 1],
                          [0.88, 1]
                        )})`,
                        transformOrigin: "bottom right",
                      }}
                    >
                      4,2 môn Triết có qua không?
                    </div>

                    <div
                      style={{
                        alignSelf: "flex-start",
                        backgroundColor: COLORS.white,
                        border: `1px solid ${COLORS.rule}`,
                        padding: "16px 18px",
                        borderRadius: "20px 20px 20px 6px",
                        maxWidth: "88%",
                        opacity: s0A1,
                        transform: `translate3d(0, ${(1 - s0A1) * 12}px, 0)`,
                        transformOrigin: "bottom left",
                      }}
                    >
                      <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.ink }}>
                        Chưa qua.{" "}
                        <span style={{ fontWeight: 500 }}>Khoá 66 cần từ 4,5.</span>
                      </div>
                      <div
                        style={{
                          fontSize: 13.5,
                          fontWeight: 600,
                          color: COLORS.inkMuted,
                          marginTop: 8,
                        }}
                      >
                        Theo Quyết định 712
                      </div>
                    </div>

                    <div
                      style={{
                        alignSelf: "flex-end",
                        backgroundColor: COLORS.lyraBlue,
                        color: COLORS.white,
                        padding: "13px 18px",
                        borderRadius: "20px 20px 6px 20px",
                        fontSize: 17,
                        fontWeight: 600,
                        opacity: Math.min(1, s0Q2),
                        transform: `translate3d(0, ${(1 - s0Q2) * 14}px, 0) scale(${interpolate(
                          s0Q2,
                          [0, 1],
                          [0.88, 1]
                        )})`,
                        transformOrigin: "bottom right",
                      }}
                    >
                      Xin xác nhận vay vốn ở đâu?
                    </div>
                  </div>
                </AbsoluteFill>
              )}

              {/* SCREEN 2: GPA target calculator */}
              {screenW[1] > 0.005 && (
                <AbsoluteFill
                  style={{
                    padding: "24px 22px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    ...getScreenTransform(p, 1, screenW[1]),
                  }}
                >
                  <div
                    style={{
                      alignSelf: "flex-end",
                      backgroundColor: COLORS.lyraBlue,
                      color: COLORS.white,
                      padding: "13px 18px",
                      borderRadius: "20px 20px 6px 20px",
                      fontSize: 17,
                      fontWeight: 600,
                      opacity: Math.min(1, s1Q1),
                      transform: `translate3d(0, ${(1 - s1Q1) * 14}px, 0) scale(${interpolate(
                        s1Q1,
                        [0, 1],
                        [0.9, 1]
                      )})`,
                      transformOrigin: "bottom right",
                    }}
                  >
                    Còn kịp bằng Giỏi không?
                  </div>

                  <div
                    style={{
                      backgroundColor: COLORS.white,
                      border: `1px solid ${COLORS.rule}`,
                      borderRadius: 18,
                      padding: "20px 20px",
                      marginBottom: 14,
                      opacity: s1SubjectP,
                      transform: `translate3d(0, ${(1 - s1SubjectP) * 16}px, 0)`,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 12.5,
                        fontWeight: 700,
                        letterSpacing: "0.08em",
                        color: COLORS.inkMuted,
                        textTransform: "uppercase",
                        marginBottom: 6,
                      }}
                    >
                      TÍNH XUỐNG TỪNG MÔN · KINH TẾ VI MÔ
                    </div>
                    <div style={{ fontSize: 16, color: COLORS.inkSecondary }}>
                      Chuyên cần 9,0 · Quá trình 7,5
                    </div>
                    <div
                      style={{
                        marginTop: 14,
                        paddingTop: 12,
                        borderTop: `1px solid ${COLORS.rule}`,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.ink }}>
                          Cần thi cuối kỳ để đạt B+
                        </div>
                        <div
                          style={{ fontSize: 13.5, color: COLORS.inkMuted, marginTop: 2 }}
                        >
                          Thi 8,0 chỉ đạt 7,9 (điểm B)
                        </div>
                      </div>
                      <OdometerNumber
                        value="8,5"
                        startFrame={s1Start + Math.round(fps * 2.1)}
                        durationSec={1.0}
                        staggerSec={0.12}
                        style={{
                          fontSize: 36,
                          fontWeight: 800,
                          color: COLORS.lyraBlue,
                        }}
                      />
                    </div>
                  </div>
                </AbsoluteFill>
              )}

              {/* SCREEN 3: Lock screen matching Proposal Cover & Page 2 */}
              {screenW[2] > 0.005 && (
                <AbsoluteFill
                  style={{
                    padding: "0 20px 18px",
                    marginTop: -50,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    color: COLORS.white,
                    ...getScreenTransform(p, 2, screenW[2]),
                  }}
                >
                  <div
                    style={{
                      textAlign: "center",
                      marginTop: 4,
                      transform: `scale(${s2ClockScale})`,
                      transformOrigin: "center top",
                    }}
                  >
                    <div style={{ fontSize: 16, color: "#CBD5E1", fontWeight: 500 }}>
                      Thứ Sáu, 25 tháng 12
                    </div>
                    <div
                      style={{
                        fontSize: 74,
                        fontWeight: 700,
                        letterSpacing: "-0.03em",
                        lineHeight: 1.04,
                      }}
                    >
                      07:30
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <div
                      style={{
                        backgroundColor: "rgba(255,255,255,0.92)",
                        color: COLORS.ink,
                        borderRadius: 20,
                        padding: "16px 18px",
                        opacity: s2Secondary,
                        transform: `translate3d(0, ${(1 - s2Secondary) * 16}px, 0)`,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: 12.5,
                          fontWeight: 700,
                          color: COLORS.inkMuted,
                          marginBottom: 4,
                        }}
                      >
                        <span>Lyra</span>
                        <span>5 phút trước</span>
                      </div>
                      <div style={{ fontSize: 17.5, fontWeight: 800 }}>
                        Quy chế mới dài 177 trang
                      </div>
                      <div
                        style={{
                          fontSize: 14.5,
                          color: COLORS.inkSecondary,
                          marginTop: 3,
                        }}
                      >
                        Khoá 66 vẫn theo bản cũ, khỏi đọc nhé.
                      </div>
                    </div>

                    <div
                      style={{
                        backgroundColor: "rgba(255,255,255,0.16)",
                        border: "1px solid rgba(255,255,255,0.22)",
                        borderRadius: 16,
                        padding: "12px 16px",
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        opacity: s2Summary,
                        transform: `translate3d(0, ${(1 - s2Summary) * 12}px, 0)`,
                      }}
                    >
                      <div style={{ display: "flex", gap: 5 }}>
                        <span
                          style={{
                            width: 18,
                            height: 18,
                            borderRadius: 5,
                            backgroundColor: "#F59E0B",
                          }}
                        />
                        <span
                          style={{
                            width: 18,
                            height: 18,
                            borderRadius: 5,
                            backgroundColor: "#10B981",
                          }}
                        />
                        <span
                          style={{
                            width: 18,
                            height: 18,
                            borderRadius: 5,
                            backgroundColor: "#60A5FA",
                          }}
                        />
                      </div>
                      <span
                        style={{
                          fontSize: 15,
                          fontWeight: 600,
                          color: COLORS.white,
                        }}
                      >
                        Đã đọc hộ 23 thông báo
                      </span>
                    </div>
                  </div>
                </AbsoluteFill>
              )}

              {/* SCREEN 4: Sliding opt-in toggles & smooth consent card morph */}
              {screenW[3] > 0.005 && (
                <AbsoluteFill
                  style={{
                    padding: "22px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 18,
                    ...getScreenTransform(p, 3, screenW[3]),
                  }}
                >
                  <div
                    style={{
                      backgroundColor: COLORS.white,
                      borderRadius: 20,
                      padding: "18px 20px",
                      border: `1px solid ${COLORS.rule}`,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 15.5,
                        fontWeight: 800,
                        color: COLORS.ink,
                        marginBottom: 12,
                      }}
                    >
                      Nguồn bạn cho phép Lyra đọc
                    </div>
                    {PRIVACY_SOURCES.map((item, idx) => {
                      const toggleStart =
                        s3Start + Math.round(fps * (0.35 + idx * 0.34));
                      const toggleProgress = item.shouldEnable
                        ? Math.min(
                            1,
                            Math.max(
                              0,
                              spring({
                                frame: frame - toggleStart,
                                fps,
                                config: SPRING.micro,
                              })
                            )
                          )
                        : 0;
                      const trackColor = interpolateColors(
                        toggleProgress,
                        [0, 1],
                        ["#CBD5E1", COLORS.forest]
                      );
                      const labelColor = interpolateColors(
                        toggleProgress,
                        [0, 1],
                        [COLORS.inkMuted, COLORS.ink]
                      );

                      return (
                        <div
                          key={item.name}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "11px 0",
                            borderBottom:
                              idx < 3 ? `1px solid ${COLORS.surfaceSubtle}` : "none",
                          }}
                        >
                          <span
                            style={{
                              fontSize: 16,
                              fontWeight: 600,
                              color: labelColor,
                            }}
                          >
                            {item.name}
                          </span>
                          <div
                            style={{
                              width: 48,
                              height: 27,
                              borderRadius: 99,
                              backgroundColor: trackColor,
                              padding: 3,
                              boxSizing: "border-box",
                              position: "relative",
                            }}
                          >
                            <div
                              style={{
                                width: 21,
                                height: 21,
                                borderRadius: 99,
                                backgroundColor: COLORS.white,
                                boxShadow: "0 1px 4px rgba(11,18,38,0.18)",
                                transform: `translate3d(${toggleProgress * 21}px, 0, 0)`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Consent card morphing smoothly between question and confirmed state */}
                  <div
                    style={{
                      backgroundColor: cardBg,
                      borderRadius: 20,
                      padding: "20px",
                      border: `1.5px solid ${cardBorder}`,
                      position: "relative",
                      minHeight: 178,
                      overflow: "hidden",
                    }}
                  >
                    {/* Question state */}
                    <div
                      style={{
                        opacity: 1 - confirmMorph,
                        transform: `translate3d(0, ${-confirmMorph * 12}px, 0)`,
                        pointerEvents: "none",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 12.5,
                          fontWeight: 800,
                          letterSpacing: "0.08em",
                          color: COLORS.lyraBlue,
                          marginBottom: 8,
                        }}
                      >
                        CẦN BẠN XÁC NHẬN
                      </div>
                      <div
                        style={{
                          fontSize: 17,
                          fontWeight: 600,
                          color: COLORS.ink,
                          lineHeight: 1.45,
                        }}
                      >
                        Lớp Vi mô trên Teams báo thi dời từ 15/1 sang 12/1. Lịch của
                        bạn vẫn ghi 15/1. Sửa lịch giúp bạn nhé?
                      </div>
                      <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
                        <div
                          style={{
                            flex: 1,
                            backgroundColor: COLORS.lyraBlue,
                            color: COLORS.white,
                            textAlign: "center",
                            padding: "11px 12px",
                            borderRadius: 12,
                            fontSize: 15.5,
                            fontWeight: 700,
                            transform: `scale(${btnPress})`,
                          }}
                        >
                          Đồng ý
                        </div>
                        <div
                          style={{
                            flex: 1.15,
                            backgroundColor: COLORS.surfaceSubtle,
                            color: COLORS.inkSecondary,
                            textAlign: "center",
                            padding: "11px 12px",
                            borderRadius: 12,
                            fontSize: 15.5,
                            fontWeight: 700,
                          }}
                        >
                          Để mình tự sửa
                        </div>
                      </div>
                    </div>

                    {/* Confirmed state */}
                    <div
                      style={{
                        position: "absolute",
                        inset: 20,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        opacity: confirmMorph,
                        transform: `translate3d(0, ${(1 - confirmMorph) * 14}px, 0)`,
                        pointerEvents: "none",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 12.5,
                          fontWeight: 800,
                          letterSpacing: "0.08em",
                          color: COLORS.forest,
                          marginBottom: 8,
                        }}
                      >
                        GOOGLE CALENDAR · ĐÃ CẬP NHẬT
                      </div>
                      <div
                        style={{
                          fontSize: 18,
                          fontWeight: 800,
                          color: COLORS.ink,
                          lineHeight: 1.38,
                        }}
                      >
                        Đã dời lịch thi Kinh tế vi mô:
                        <div
                          style={{
                            color: COLORS.forest,
                            whiteSpace: "nowrap",
                            marginTop: 2,
                          }}
                        >
                          15/01 → 12/01
                        </div>
                      </div>
                      <div
                        style={{
                          fontSize: 15,
                          color: COLORS.forest,
                          fontWeight: 600,
                          marginTop: 8,
                        }}
                      >
                        07:30 · Phòng A2-304 · Nguồn: Teams lớp
                      </div>
                    </div>
                  </div>
                </AbsoluteFill>
              )}
            </div>
          </PhoneMockup>
        </div>
      </div>
    </SceneShell>
  );
};
