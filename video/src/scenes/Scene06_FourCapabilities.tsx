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
    title: "Lịch chung & học liệu theo môn",
    desc: "Gom lịch học, lịch thi và giới hạn ôn; lưu học liệu theo từng môn để tìm thấy ngay.",
    start: 0.0,
    end: 0.235,
  },
  {
    num: "02",
    title: "Thủ tục rõ nơi làm, rõ đầu mối",
    desc: "Chỉ rõ nơi làm, người phụ trách và thời hạn theo đúng khoá, kèm nguồn rõ ràng.",
    start: 0.235,
    end: 0.394,
  },
  {
    num: "03",
    title: "Một màn hình GPA, Đoàn & chuẩn đầu ra",
    desc: "Theo dõi tập trung tiến độ học vụ và tính sẵn điểm cần đạt ở từng môn.",
    start: 0.394,
    end: 0.652,
  },
  {
    num: "04",
    title: "Nhắc sớm thiếu sót & lọc nhiễu",
    desc: "Cảnh báo sớm tín chỉ, chuẩn đầu ra, SHCD sắp tới hạn và lọc bớt thông báo thừa.",
    start: 0.652,
    end: 0.851,
  },
  {
    num: "05",
    title: "Kiểm soát dữ liệu & bấm đồng ý",
    desc: "Mỗi nguồn bật riêng, mặc định tắt. Lịch chỉ thay đổi khi bạn bấm đồng ý.",
    start: 0.851,
    end: 1.0,
  },
] as const;

const PRIVACY_SOURCES = [
  { name: "Google Calendar", shouldEnable: true },
  { name: "Notion & Học liệu", shouldEnable: true },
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

  // Smooth continuous presence curves across all 5 capability screens
  const accW = CAPABILITIES.map((cap) =>
    bandPresence(p, cap.start, cap.end, 0.026)
  );
  const screenW = CAPABILITIES.map((cap) =>
    bandPresence(p, cap.start, cap.end, 0.024)
  );

  const l0 = getLocal(p, 0);
  const l1 = getLocal(p, 1);
  const l2 = getLocal(p, 2);
  const l3 = getLocal(p, 3);
  const l4 = getLocal(p, 4);

  const s0Start = Math.round(CAPABILITIES[0].start * durationInFrames);
  const s1Start = Math.round(CAPABILITIES[1].start * durationInFrames);
  const s2Start = Math.round(CAPABILITIES[2].start * durationInFrames);
  const s3Start = Math.round(CAPABILITIES[3].start * durationInFrames);
  const s4Start = Math.round(CAPABILITIES[4].start * durationInFrames);

  // Screen 01 micro-physics: Unified schedule + course materials pop-out
  const s0CalP = smoothStep(l0, 0.04, 0.24, EASE_OUT_QUINT);
  const s0Pop = spring({
    frame: frame - (s0Start + Math.round(fps * 1.65)),
    fps,
    config: SPRING.uiPop,
  });
  const s0PopOpacity = smoothStep(l0, 0.2, 0.36, EASE_OUT_QUINT);
  const s0BgDim = interpolate(s0PopOpacity, [0, 1], [1, 0.78]);

  // Screen 02 micro-physics: Procedure Q&A + structured detail pop-out
  const s1Q1 = spring({
    frame: frame - (s1Start + Math.round(fps * 0.14)),
    fps,
    config: SPRING.uiPop,
  });
  const s1A1 = smoothStep(l1, 0.1, 0.24, EASE_OUT_QUINT);
  const s1Q2 = spring({
    frame: frame - (s1Start + Math.round(fps * 1.5)),
    fps,
    config: SPRING.uiPop,
  });
  const s1Pop = spring({
    frame: frame - (s1Start + Math.round(fps * 2.1)),
    fps,
    config: SPRING.uiPop,
  });
  const s1PopOpacity = smoothStep(l1, 0.28, 0.44, EASE_OUT_QUINT);
  const s1BgDim = interpolate(s1PopOpacity, [0, 1], [1, 0.68]);

  // Screen 03 micro-physics: Unified dashboard (GPA, Điểm Đoàn, Chuẩn đầu ra) + GPA target pop-out
  const s2DashP = smoothStep(l2, 0.04, 0.22, EASE_OUT_QUINT);
  const s2Pop = spring({
    frame: frame - (s2Start + Math.round(fps * 1.05)),
    fps,
    config: SPRING.uiPop,
  });
  const s2GpaFill = smoothStep(l2, 0.2, 0.72, EASE_OUT_EXPO);
  const s2SubjectP = smoothStep(l2, 0.38, 0.56, EASE_OUT_QUINT);

  // Screen 04 micro-physics: Lock-screen early warnings (IELTS, SHCD, tín chỉ) + noise filter
  const s3Pop = spring({
    frame: frame - (s3Start + Math.round(fps * 0.35)),
    fps,
    config: SPRING.uiPop,
  });
  const s3PopOpacity = smoothStep(l3, 0.06, 0.2, EASE_OUT_QUINT);
  const s3ClockScale = interpolate(s3PopOpacity, [0, 1], [1.0, 0.95]);
  const s3Secondary = smoothStep(l3, 0.28, 0.46, EASE_OUT_QUINT);
  const s3Summary = smoothStep(l3, 0.42, 0.6, EASE_OUT_QUINT);

  // Screen 05 micro-physics: Opt-in toggles + explicit calendar consent morph
  const btnPress =
    l4 >= 0.49 && l4 <= 0.61
      ? interpolate(l4, [0.49, 0.54, 0.61], [1, 0.93, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_IN_OUT,
        })
      : 1;
  const confirmMorph = smoothStep(l4, 0.56, 0.69, EASE_IN_OUT);
  const cardBg = interpolateColors(
    confirmMorph,
    [0, 1],
    [COLORS.white, COLORS.forestSoft]
  );
  const cardBorder = interpolateColors(
    confirmMorph,
    [0, 1],
    [COLORS.lyraBlue, COLORS.forest]
  );

  // Dark lock-screen backdrop now activates cleanly on Screen 4 (index 3)
  const lockBgAlpha = screenW[3];

  const phoneOverlay = (
    <>
      {/* Pop-out 01: Course Materials (Học liệu theo môn) */}
      {screenW[0] > 0.005 && (
        <div
          style={{
            position: "absolute",
            left: -38,
            right: -38,
            bottom: 68,
            backgroundColor: COLORS.white,
            borderRadius: 22,
            border: `1px solid ${COLORS.rule}`,
            padding: "20px 22px",
            boxShadow: SHADOWS.popout,
            opacity: screenW[0] * s0PopOpacity,
            transform: `translate3d(0, ${(1 - s0Pop) * 24 - (p > 0.11 ? (1 - screenW[0]) * 18 : 0)}px, 0) scale(${
              interpolate(s0Pop, [0, 1], [0.91, 1.0]) * (0.96 + 0.04 * screenW[0])
            })`,
            willChange: "transform, opacity",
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
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.ink }}>
                Học liệu · Kinh tế vi mô
              </div>
              <div style={{ fontSize: 13.5, color: COLORS.inkMuted, marginTop: 2 }}>
                Lưu sẵn theo môn & bám đúng giới hạn ôn
              </div>
            </div>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 800,
                letterSpacing: "0.06em",
                color: COLORS.lyraBlue,
              }}
            >
              3 TỆP ĐÃ LỌC
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            {[
              { name: "Chương 2–3 · Cung cầu & Độ co giãn", meta: "Slide 01–42" },
              { name: "Chương 4 · Hành vi người tiêu dùng", meta: "Đã bỏ mục 4.3" },
              { name: "Chương 5 · Sản xuất & Chi phí", meta: "Slide 68–94 · BT" },
            ].map((row, rIdx) => (
              <div
                key={row.name}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "9px 0",
                  borderTop: `1px solid ${COLORS.surfaceSubtle}`,
                  gap: 10,
                }}
              >
                <span
                  style={{
                    fontSize: 14.5,
                    fontWeight: 600,
                    color: COLORS.ink,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {row.name}
                </span>
                <span
                  style={{
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: rIdx === 1 ? COLORS.terracotta : COLORS.inkMuted,
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  {row.meta}
                </span>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: 12,
              backgroundColor: COLORS.lyraBlue,
              color: COLORS.white,
              borderRadius: 12,
              padding: "10px 14px",
              fontSize: 14.5,
              fontWeight: 700,
              textAlign: "center",
            }}
          >
            Mở đúng phần cần ôn
          </div>
        </div>
      )}

      {/* Pop-out 02: Structured procedure detail (nơi làm, phụ trách, thời hạn, nguồn) */}
      {screenW[1] > 0.005 && (
        <div
          style={{
            position: "absolute",
            left: -40,
            right: -40,
            bottom: 62,
            backgroundColor: COLORS.white,
            borderRadius: 22,
            border: `1px solid ${COLORS.rule}`,
            padding: "20px 22px",
            boxShadow: SHADOWS.popout,
            opacity: screenW[1] * s1PopOpacity,
            transform: `translate3d(0, ${(1 - s1Pop) * 24 - (p > 0.32 ? (1 - screenW[1]) * 18 : 0)}px, 0) scale(${
              interpolate(s1Pop, [0, 1], [0.91, 1.0]) * (0.96 + 0.04 * screenW[1])
            })`,
            willChange: "transform, opacity",
          }}
        >
          <div
            style={{
              fontSize: 17.5,
              fontWeight: 800,
              color: COLORS.ink,
              marginBottom: 12,
            }}
          >
            Xác nhận vay vốn sinh viên (Khoá 66)
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {[
              { k: "Nơi làm", v: "onegate.neu.edu.vn · Tầng G nhà A1" },
              { k: "Phụ trách", v: "Phòng CTCT & QLSV · Máy lẻ 5000" },
              { k: "Thời hạn", v: "Trả sau 02 ngày · Đợt HK2 hạn 20/01" },
              { k: "Nguồn", v: "Hướng dẫn vay vốn · Cập nhật 10/2026" },
            ].map((row) => (
              <div
                key={row.k}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "8px 0",
                  borderTop: `1px solid ${COLORS.surfaceSubtle}`,
                  fontSize: 14.5,
                  gap: 12,
                }}
              >
                <span style={{ color: COLORS.inkMuted, fontWeight: 600, flexShrink: 0 }}>
                  {row.k}
                </span>
                <span
                  style={{
                    color: row.k === "Thời hạn" ? COLORS.terracotta : COLORS.ink,
                    fontWeight: 700,
                    textAlign: "right",
                  }}
                >
                  {row.v}
                </span>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: 12,
              backgroundColor: COLORS.lyraBlue,
              color: COLORS.white,
              borderRadius: 12,
              padding: "10px 14px",
              fontSize: 14.5,
              fontWeight: 700,
              textAlign: "center",
            }}
          >
            Mở trang nộp hồ sơ
          </div>
        </div>
      )}

      {/* Pop-out 03: GPA target striped bar card */}
      {screenW[2] > 0.005 && (
        <div
          style={{
            position: "absolute",
            left: -36,
            right: -36,
            top: 264,
            backgroundColor: COLORS.white,
            borderRadius: 24,
            border: `1px solid ${COLORS.rule}`,
            padding: "22px 24px",
            boxShadow: SHADOWS.popout,
            opacity: screenW[2] * Math.min(1, s2Pop * 1.15),
            transform: `translate3d(0, ${(1 - s2Pop) * 24 - (p > 0.53 ? (1 - screenW[2]) * 18 : 0)}px, 0) scale(${
              interpolate(s2Pop, [0, 1], [0.92, 1.0]) * (0.96 + 0.04 * screenW[2])
            })`,
            willChange: "transform, opacity",
          }}
        >
          <div style={{ fontSize: 21, fontWeight: 800, color: COLORS.ink }}>
            Bằng Giỏi (3,20) →{" "}
            <span style={{ color: COLORS.forest }}>Kịp.</span>
          </div>

          <div
            style={{
              marginTop: 18,
              height: 22,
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
                transform: `scaleX(${s2GpaFill})`,
                transformOrigin: "left center",
              }}
            />
            <div
              style={{
                width: "54%",
                backgroundImage: `repeating-linear-gradient(-45deg, ${COLORS.lyraBlue}, ${COLORS.lyraBlue} 7px, #4F67FF 7px, #4F67FF 14px)`,
                transform: `scaleX(${Math.max(0, Math.min(1, (s2GpaFill - 0.12) / 0.88))})`,
                transformOrigin: "left center",
              }}
            />
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 16,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <div>
              <AnimatedNumber
                from={0}
                to={3.05}
                decimals={2}
                startFrame={s2Start + Math.round(fps * 0.9)}
                durationSec={1.2}
                style={{ fontSize: 28, fontWeight: 800, color: COLORS.ink }}
              />
              <div style={{ fontSize: 13.5, color: COLORS.inkMuted, fontWeight: 500 }}>
                60 tín đã học
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <AnimatedNumber
                from={0}
                to={3.33}
                decimals={2}
                startFrame={s2Start + Math.round(fps * 1.1)}
                durationSec={1.2}
                style={{ fontSize: 28, fontWeight: 800, color: COLORS.lyraBlue }}
              />
              <div style={{ fontSize: 13.5, color: COLORS.inkMuted, fontWeight: 500 }}>
                70 tín còn lại
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pop-out 04: IELTS lock-screen hero notification */}
      {screenW[3] > 0.005 && (
        <div
          style={{
            position: "absolute",
            left: -48,
            right: -48,
            top: 222,
            backgroundColor: COLORS.white,
            borderRadius: 26,
            padding: "22px 24px",
            boxShadow: SHADOWS.popoutDark,
            opacity: screenW[3] * s3PopOpacity,
            transform: `translate3d(0, ${(1 - s3Pop) * 28 - (p > 0.74 ? (1 - screenW[3]) * 18 : 0)}px, 0) scale(${
              interpolate(s3Pop, [0, 1], [0.88, 1.0]) * (0.96 + 0.04 * screenW[3])
            })`,
            willChange: "transform, opacity",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 12,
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
              fontSize: 26,
              fontWeight: 800,
              color: COLORS.ink,
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
            }}
          >
            Còn 5 ngày để nộp IELTS
          </div>
          <div style={{ fontSize: 16.5, color: COLORS.inkSecondary, marginTop: 6 }}>
            Chuẩn đầu ra: bạn đủ 6.0, chỉ chưa nộp hồ sơ.
          </div>

          <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
            <div
              style={{
                flex: 1.15,
                backgroundColor: COLORS.lyraBlue,
                color: COLORS.white,
                textAlign: "center",
                padding: "11px 14px",
                borderRadius: 14,
                fontSize: 14.5,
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
                padding: "11px 14px",
                borderRadius: 14,
                fontSize: 14.5,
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
        {/* Left column (40%): 5-item continuous editorial accordion */}
        <div
          style={{
            width: "40%",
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
              marginBottom: 12,
            }}
          >
            NĂNG LỰC CỐT LÕI
          </div>
          <h1
            style={{
              margin: "0 0 28px 0",
              fontSize: 38,
              fontWeight: 800,
              color: COLORS.ink,
              letterSpacing: "-0.025em",
              lineHeight: 1.18,
            }}
          >
            Đồng hành trọn vẹn
            <br />
            từ việc học đến thủ tục
          </h1>

          <div>
            {CAPABILITIES.map((cap, idx) => {
              const w = accW[idx];
              const isPast = p > cap.end;
              const inactiveColor = isPast ? COLORS.inkMuted : COLORS.inkFaint;
              const titleColor = interpolateColors(
                w,
                [0, 1],
                [inactiveColor, COLORS.ink]
              );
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
                    paddingTop: 13 + 5 * w,
                    paddingBottom: 13 + 5 * w,
                    borderTop: `1px solid ${COLORS.rule}`,
                    borderBottom:
                      idx === CAPABILITIES.length - 1
                        ? `1px solid ${COLORS.rule}`
                        : "none",
                  }}
                >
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

                  <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
                    <span
                      style={{
                        fontSize: 17,
                        fontWeight: 800,
                        color: numColor,
                        fontVariantNumeric: "tabular-nums",
                        width: 28,
                        flexShrink: 0,
                        transform: `scale(${0.88 + 0.12 * w})`,
                        transformOrigin: "left center",
                      }}
                    >
                      {cap.num}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontSize: 22.5,
                          fontWeight: 700 + (w > 0.5 ? 100 : 0),
                          color: titleColor,
                          letterSpacing: "-0.015em",
                          transform: `scale(${0.88 + 0.12 * w})`,
                          transformOrigin: "left center",
                        }}
                      >
                        {cap.title}
                      </div>
                      <div
                        style={{
                          maxHeight: w * 74,
                          overflow: "hidden",
                          opacity: w,
                          transform: `translate3d(0, ${(1 - w) * -6}px, 0)`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: 16.5,
                            color: COLORS.inkSecondary,
                            lineHeight: 1.45,
                            paddingTop: 6,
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

        {/* Right column (60%): Large PhoneMockup with 5 smooth cross-faded screens */}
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
            {/* Shared white app header (fades out cleanly during Screen 4 lock screen) */}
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

            <div style={{ flex: 1, position: "relative", zIndex: 2 }}>
              {/* SCREEN 01: Unified Schedule & Study Scope */}
              {screenW[0] > 0.005 && (
                <AbsoluteFill
                  style={{
                    padding: "22px 20px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                    ...getScreenTransform(p, 0, screenW[0]),
                  }}
                >
                  <div
                    style={{
                      opacity: s0CalP * s0BgDim,
                      transform: `translate3d(0, ${(1 - s0CalP) * 14}px, 0)`,
                      backgroundColor: COLORS.white,
                      border: `1px solid ${COLORS.rule}`,
                      borderRadius: 20,
                      padding: "18px 18px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 14,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 12.5,
                          fontWeight: 800,
                          letterSpacing: "0.08em",
                          color: COLORS.lyraBlue,
                        }}
                      >
                        LỊCH HỌC TẬP CHUNG · THÁNG 01
                      </span>
                    </div>

                    {/* Class item */}
                    <div
                      style={{
                        display: "flex",
                        gap: 14,
                        paddingBottom: 14,
                        borderBottom: `1px solid ${COLORS.surfaceSubtle}`,
                      }}
                    >
                      <div style={{ width: 56, flexShrink: 0 }}>
                        <div style={{ fontSize: 17, fontWeight: 800, color: COLORS.ink }}>
                          08/01
                        </div>
                        <div style={{ fontSize: 12.5, color: COLORS.inkMuted }}>07:30</div>
                      </div>
                      <div>
                        <div style={{ fontSize: 15.5, fontWeight: 700, color: COLORS.ink }}>
                          Lịch học · Kinh tế vĩ mô
                        </div>
                        <div style={{ fontSize: 13.5, color: COLORS.inkMuted, marginTop: 2 }}>
                          Phòng A2-401 · Đã đính slide bài 6
                        </div>
                      </div>
                    </div>

                    {/* Exam item + scope */}
                    <div style={{ display: "flex", gap: 14, paddingTop: 14 }}>
                      <div style={{ width: 56, flexShrink: 0 }}>
                        <div
                          style={{
                            fontSize: 17,
                            fontWeight: 800,
                            color: COLORS.terracotta,
                          }}
                        >
                          12/01
                        </div>
                        <div style={{ fontSize: 12.5, color: COLORS.inkMuted }}>07:30</div>
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 15.5, fontWeight: 700, color: COLORS.ink }}>
                          Thi giữa kỳ · Kinh tế vi mô
                        </div>
                        <div
                          style={{
                            marginTop: 8,
                            display: "inline-block",
                            padding: "5px 10px",
                            borderRadius: 6,
                            backgroundColor: COLORS.lyraBlueSoft,
                            color: COLORS.lyraBlue,
                            fontSize: 13,
                            fontWeight: 700,
                          }}
                        >
                          Giới hạn ôn: Chương 2–5 (bỏ 4.3)
                        </div>
                      </div>
                    </div>
                  </div>
                </AbsoluteFill>
              )}

              {/* SCREEN 02: Procedure Q&A */}
              {screenW[1] > 0.005 && (
                <AbsoluteFill
                  style={{
                    padding: "22px 20px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                    ...getScreenTransform(p, 1, screenW[1]),
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 14,
                      opacity: s1BgDim,
                    }}
                  >
                    <div
                      style={{
                        alignSelf: "flex-end",
                        backgroundColor: COLORS.lyraBlue,
                        color: COLORS.white,
                        padding: "12px 17px",
                        borderRadius: "20px 20px 6px 20px",
                        fontSize: 16.5,
                        fontWeight: 600,
                        opacity: Math.min(1, s1Q1),
                        transform: `translate3d(0, ${(1 - s1Q1) * 14}px, 0) scale(${interpolate(
                          s1Q1,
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
                        padding: "14px 17px",
                        borderRadius: "20px 20px 20px 6px",
                        maxWidth: "88%",
                        opacity: s1A1,
                        transform: `translate3d(0, ${(1 - s1A1) * 12}px, 0)`,
                      }}
                    >
                      <div style={{ fontSize: 17, fontWeight: 700, color: COLORS.ink }}>
                        Chưa qua.{" "}
                        <span style={{ fontWeight: 500 }}>Khoá 66 cần từ 4,5.</span>
                      </div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: COLORS.inkMuted,
                          marginTop: 6,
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
                        padding: "12px 17px",
                        borderRadius: "20px 20px 6px 20px",
                        fontSize: 16.5,
                        fontWeight: 600,
                        opacity: Math.min(1, s1Q2),
                        transform: `translate3d(0, ${(1 - s1Q2) * 14}px, 0) scale(${interpolate(
                          s1Q2,
                          [0, 1],
                          [0.88, 1]
                        )})`,
                        transformOrigin: "bottom right",
                      }}
                    >
                      Xin xác nhận vay vốn thế nào?
                    </div>
                  </div>
                </AbsoluteFill>
              )}

              {/* SCREEN 03: Unified Dashboard (GPA · Điểm Đoàn · Chuẩn đầu ra) */}
              {screenW[2] > 0.005 && (
                <AbsoluteFill
                  style={{
                    padding: "20px 20px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    ...getScreenTransform(p, 2, screenW[2]),
                  }}
                >
                  {/* 3-tile overview strip */}
                  <div
                    style={{
                      opacity: s2DashP,
                      transform: `translate3d(0, ${(1 - s2DashP) * 12}px, 0)`,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 11.5,
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                        color: COLORS.inkMuted,
                        marginBottom: 10,
                      }}
                    >
                      TỔNG QUAN HỒ SƠ TRÊN MỘT MÀN HÌNH
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr 1.15fr",
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          backgroundColor: COLORS.white,
                          border: `1px solid ${COLORS.rule}`,
                          borderRadius: 14,
                          padding: "12px 12px",
                        }}
                      >
                        <div style={{ fontSize: 11.5, color: COLORS.inkMuted, fontWeight: 700 }}>
                          GPA
                        </div>
                        <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.ink, marginTop: 2 }}>
                          3,05
                        </div>
                        <div style={{ fontSize: 11, color: COLORS.inkMuted }}>60/130 tín</div>
                      </div>
                      <div
                        style={{
                          backgroundColor: COLORS.white,
                          border: `1px solid ${COLORS.rule}`,
                          borderRadius: 14,
                          padding: "12px 12px",
                        }}
                      >
                        <div style={{ fontSize: 11.5, color: COLORS.inkMuted, fontWeight: 700 }}>
                          Điểm Đoàn
                        </div>
                        <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.forest, marginTop: 2 }}>
                          82
                        </div>
                        <div style={{ fontSize: 11, color: COLORS.inkMuted }}>Đạt · ĐRL 86</div>
                      </div>
                      <div
                        style={{
                          backgroundColor: COLORS.terracottaSoft,
                          border: `1px solid ${COLORS.terracotta}`,
                          borderRadius: 14,
                          padding: "12px 12px",
                        }}
                      >
                        <div style={{ fontSize: 11.5, color: COLORS.terracotta, fontWeight: 700 }}>
                          Chuẩn đầu ra
                        </div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: "#9A3412", marginTop: 4 }}>
                          IELTS 6.0
                        </div>
                        <div style={{ fontSize: 11, color: COLORS.terracotta, fontWeight: 700 }}>
                          Chưa nộp
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Per-subject target breakdown beneath pop-out card */}
                  <div
                    style={{
                      backgroundColor: COLORS.white,
                      border: `1px solid ${COLORS.rule}`,
                      borderRadius: 18,
                      padding: "18px 20px",
                      marginBottom: 12,
                      opacity: s2SubjectP,
                      transform: `translate3d(0, ${(1 - s2SubjectP) * 16}px, 0)`,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        letterSpacing: "0.08em",
                        color: COLORS.inkMuted,
                        textTransform: "uppercase",
                        marginBottom: 4,
                      }}
                    >
                      TÍNH XUỐNG TỪNG MÔN · KINH TẾ VI MÔ
                    </div>
                    <div style={{ fontSize: 15, color: COLORS.inkSecondary }}>
                      Chuyên cần 9,0 · Quá trình 7,5
                    </div>
                    <div
                      style={{
                        marginTop: 12,
                        paddingTop: 12,
                        borderTop: `1px solid ${COLORS.rule}`,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 15.5, fontWeight: 700, color: COLORS.ink }}>
                          Cần thi cuối kỳ để đạt B+
                        </div>
                        <div
                          style={{ fontSize: 13, color: COLORS.inkMuted, marginTop: 2 }}
                        >
                          Thi 8,0 chỉ đạt 7,9 (điểm B)
                        </div>
                      </div>
                      <OdometerNumber
                        value="8,5"
                        startFrame={s2Start + Math.round(fps * 2.5)}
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

              {/* SCREEN 04: Lock screen early warnings (IELTS + SHCD + tín chỉ) */}
              {screenW[3] > 0.005 && (
                <AbsoluteFill
                  style={{
                    padding: "0 20px 18px",
                    marginTop: -50,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    color: COLORS.white,
                    ...getScreenTransform(p, 3, screenW[3]),
                  }}
                >
                  <div
                    style={{
                      textAlign: "center",
                      marginTop: 4,
                      transform: `scale(${s3ClockScale})`,
                      transformOrigin: "center top",
                    }}
                  >
                    <div style={{ fontSize: 16, color: "#CBD5E1", fontWeight: 500 }}>
                      Thứ Sáu, 25 tháng 12
                    </div>
                    <div
                      style={{
                        fontSize: 72,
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
                        backgroundColor: "rgba(255,255,255,0.94)",
                        color: COLORS.ink,
                        borderRadius: 20,
                        padding: "16px 18px",
                        opacity: s3Secondary,
                        transform: `translate3d(0, ${(1 - s3Secondary) * 16}px, 0)`,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: 12,
                          fontWeight: 700,
                          color: COLORS.terracotta,
                          marginBottom: 4,
                        }}
                      >
                        <span>NHẮC SỚM · SHCD & TÍN CHỈ</span>
                        <span style={{ color: COLORS.inkMuted }}>5 phút trước</span>
                      </div>
                      <div style={{ fontSize: 16.5, fontWeight: 800 }}>
                        Thiếu 1 buổi SHCD cuối khoá
                      </div>
                      <div
                        style={{
                          fontSize: 14,
                          color: COLORS.inkSecondary,
                          marginTop: 3,
                        }}
                      >
                        Hạn đăng ký học bù 18/01 · Còn thiếu 4 tín tự chọn.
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
                        opacity: s3Summary,
                        transform: `translate3d(0, ${(1 - s3Summary) * 12}px, 0)`,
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
                          fontSize: 14.5,
                          fontWeight: 600,
                          color: COLORS.white,
                        }}
                      >
                        Đã lọc bớt 23 thông báo nhiễu
                      </span>
                    </div>
                  </div>
                </AbsoluteFill>
              )}

              {/* SCREEN 05: Sliding opt-in toggles & smooth consent card morph */}
              {screenW[4] > 0.005 && (
                <AbsoluteFill
                  style={{
                    padding: "22px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 18,
                    ...getScreenTransform(p, 4, screenW[4]),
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
                        s4Start + Math.round(fps * (0.28 + idx * 0.3));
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
                      minHeight: 182,
                      overflow: "hidden",
                    }}
                  >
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
                          fontSize: 16.5,
                          fontWeight: 600,
                          color: COLORS.ink,
                          lineHeight: 1.45,
                        }}
                      >
                        Lớp Vi mô báo thi dời từ 15/1 sang 12/1. Cập nhật vào lịch
                        chung giúp bạn nhé?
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
                        LỊCH CHUNG · ĐÃ CẬP NHẬT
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
                          fontSize: 14.5,
                          color: COLORS.forest,
                          fontWeight: 600,
                          marginTop: 8,
                        }}
                      >
                        Đã ghim giới hạn ôn Chương 2–5 (bỏ 4.3)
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
