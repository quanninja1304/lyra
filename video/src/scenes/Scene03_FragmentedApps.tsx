import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../../config/theme";
import { OdometerNumber } from "../components/OdometerNumber";
import { SceneShell } from "../components/SceneShell";
import { EASE_OUT_QUINT, sceneExitStyle, smoothStep, SPRING } from "../utils/motion";

interface SceneProps {
  showSubtitles?: boolean;
}

const FRAGMENTS = [
  {
    kind: "BROWSER",
    tag: "daotao.neu.edu.vn",
    text: "Quy chế đào tạo trình độ đại học · QĐ 1908 (177 trang PDF)",
    accent: COLORS.ink,
    top: 12,
    left: 24,
    width: 720,
    rot: -0.9,
  },
  {
    kind: "CONFLICT",
    tag: "LỆCH THÔNG TIN",
    text: "Sổ tay: Phòng 201, 211, 213 — Web QLĐT: Phòng 210, 211, 213",
    accent: COLORS.terracotta,
    top: 90,
    left: 140,
    width: 810,
    rot: 1.0,
  },
  {
    kind: "PORTAL",
    tag: "onegate.neu.edu.vn",
    text: "Cổng Một cửa · Giấy xác nhận & vay vốn",
    accent: COLORS.lyraBlue,
    top: 170,
    left: 0,
    width: 680,
    rot: -0.6,
  },
  {
    kind: "PORTAL",
    tag: "nguoihoc.neu.edu.vn",
    text: "Đợt nộp chứng chỉ ngoại ngữ, tin học chuẩn đầu ra",
    accent: COLORS.forest,
    top: 238,
    left: 260,
    width: 680,
    rot: 0.7,
  },
  {
    kind: "PORTAL",
    tag: "dulieusinhvien.neu.edu.vn",
    text: "Đăng ký Bảo hiểm y tế · Đóng ở cổng khác",
    accent: "#0369A1",
    top: 312,
    left: 48,
    width: 740,
    rot: -1.0,
  },
  {
    kind: "APP",
    tag: "NEU ONLINE",
    text: "Lịch thi học kỳ 1 vừa cập nhật phòng thi",
    accent: COLORS.terracotta,
    top: 382,
    left: 330,
    width: 600,
    rot: 1.2,
  },
  {
    kind: "LMS",
    tag: "LMS",
    text: "Bài tập lớn số 3 — Hạn nộp 23:59 hôm nay",
    accent: COLORS.forest,
    top: 446,
    left: 18,
    width: 590,
    rot: -0.4,
  },
  {
    kind: "TEAMS",
    tag: "TEAMS",
    text: "Kinh tế vi mô: Giảng viên vừa đăng 1 tệp slide mới",
    accent: "#4338CA",
    top: 508,
    left: 270,
    width: 670,
    rot: 0.8,
  },
  {
    kind: "EMAIL",
    tag: "OUTLOOK",
    text: "Phòng Tài chính Kế toán: Thông báo thu học phí học kỳ",
    accent: "#0369A1",
    top: 576,
    left: 66,
    width: 670,
    rot: -0.8,
  },
  {
    kind: "BANNER",
    tag: "YOUTH NEU",
    text: "Mở điểm danh hoạt động Đoàn — Cộng điểm rèn luyện riêng",
    accent: "#BE185D",
    top: 642,
    left: 280,
    width: 660,
    rot: 0.5,
  },
  {
    kind: "CHAT",
    tag: "NOTION · CALENDAR · ZALO",
    text: "Nhóm lớp (48 tin chưa đọc) · Lịch tự nhập tay",
    accent: COLORS.inkSecondary,
    top: 708,
    left: 44,
    width: 790,
    rot: -0.5,
  },
] as const;

// True accelerating cadence (deliberate first 2-3, then cascading rapidly)
const APPEAR_RATIOS = [
  0.06, 0.15, 0.23, 0.30, 0.365, 0.425, 0.48, 0.53, 0.575, 0.615, 0.65,
] as const;

export const Scene03_FragmentedApps: React.FC<SceneProps> = ({ showSubtitles = true }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const p = frame / Math.max(1, durationInFrames);
  const exit = sceneExitStyle(frame, durationInFrames, fps);

  const leftEnter = spring({
    frame,
    fps,
    config: SPRING.editorial,
  });

  const ruleDraw = smoothStep(
    frame,
    Math.round(fps * 0.22),
    Math.round(fps * 0.9),
    EASE_OUT_QUINT
  );

  const counterStart = Math.round(durationInFrames * 0.38);

  return (
    <SceneShell sceneId="Scene03" variant="light" showSubtitles={showSubtitles}>
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "stretch",
          gap: 56,
          opacity: exit.opacity,
          transform: `translate3d(0, ${exit.translateY}px, 0)`,
        }}
      >
        {/* Left editorial anchor (35%) */}
        <div
          style={{
            width: "35%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            opacity: leftEnter,
            transform: `translate3d(0, ${(1 - leftEnter) * 20}px, 0)`,
            paddingRight: 20,
          }}
        >
          <div
            style={{
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: COLORS.inkMuted,
              textTransform: "uppercase",
              marginBottom: 18,
            }}
          >
            NGUYÊN NHÂN GỐC RỄ
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 44,
              fontWeight: 800,
              color: COLORS.ink,
              letterSpacing: "-0.025em",
              lineHeight: 1.18,
            }}
          >
            Vì sao sinh viên thiếu chủ động trước các thời hạn?
          </h1>

          <div
            style={{
              width: 72,
              height: 3,
              backgroundColor: COLORS.ink,
              margin: "28px 0",
              transform: `scaleX(${ruleDraw})`,
              transformOrigin: "left center",
            }}
          />

          <OdometerNumber
            value="10+"
            startFrame={counterStart}
            durationSec={1.2}
            staggerSec={0.11}
            style={{
              fontSize: 152,
              fontWeight: 800,
              color: COLORS.terracotta,
              letterSpacing: "-0.055em",
            }}
          />

          <div
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: COLORS.inkSecondary,
              lineHeight: 1.45,
              marginTop: 18,
              maxWidth: 460,
            }}
          >
            ứng dụng, cổng thông tin & nhóm chat phải tự theo dõi mỗi kỳ tại Đại học
            Kinh tế Quốc dân
          </div>
        </div>

        {/* Vertical divider */}
        <div
          style={{
            width: 1,
            backgroundColor: COLORS.rule,
            margin: "24px 0",
          }}
        />

        {/* Right stage: 11 distinct UI/document strips with accelerating spring cascade & depth layering */}
        <div
          style={{
            flex: 1,
            position: "relative",
            overflow: "visible",
          }}
        >
          {FRAGMENTS.map((item, idx) => {
            const appear = Math.round(durationInFrames * APPEAR_RATIOS[idx]);
            const s = spring({
              frame: frame - appear,
              fps,
              config: SPRING.uiPop,
            });
            const enterOpacity = smoothStep(
              frame,
              appear,
              appear + Math.round(fps * 0.28),
              EASE_OUT_QUINT
            );

            // Count how many newer strips have arrived to create subtle depth settling
            let depthBehind = 0;
            for (let j = idx + 1; j < FRAGMENTS.length; j++) {
              const laterAppear = Math.round(durationInFrames * APPEAR_RATIOS[j]);
              depthBehind += smoothStep(
                frame,
                laterAppear,
                laterAppear + Math.round(fps * 0.45),
                EASE_OUT_QUINT
              );
            }

            const depthScale = Math.max(0.975, 1 - depthBehind * 0.004);
            const depthOpacity = Math.max(0.86, 1 - depthBehind * 0.016);
            const parallaxY = (idx % 2 === 0 ? 1 : -1) * p * 7;

            const isConflict = item.kind === "CONFLICT";
            const isBrowser = item.kind === "BROWSER";
            const popLift = interpolate(s, [0, 1], [0.92, 1.0]);
            const shadowAlpha = (0.04 + 0.06 * Math.min(1, s)).toFixed(3);
            const shadowY = Math.round(4 + 10 * Math.min(1, s));

            return (
              <div
                key={item.tag + idx}
                style={{
                  position: "absolute",
                  top: item.top,
                  left: item.left,
                  width: item.width,
                  backgroundColor: isConflict ? COLORS.terracottaSoft : COLORS.bgPure,
                  border: isConflict
                    ? `1.5px solid ${COLORS.terracotta}`
                    : `1px solid ${COLORS.rule}`,
                  borderLeft: `4px solid ${item.accent}`,
                  borderRadius: isBrowser ? 6 : 3,
                  padding: isBrowser ? "11px 18px" : "13px 18px",
                  boxShadow: `0 ${shadowY}px ${shadowY * 2.2}px rgba(11, 18, 38, ${shadowAlpha})`,
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  opacity: enterOpacity * depthOpacity,
                  transform: `translate3d(0, ${(1 - s) * 30 + parallaxY}px, 0) rotate(${item.rot}deg) scale(${
                    popLift * depthScale
                  })`,
                  willChange: "transform, opacity",
                  zIndex: idx + 1,
                }}
              >
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                    color: item.accent,
                    textTransform:
                      isBrowser || item.kind === "PORTAL" ? "none" : "uppercase",
                    whiteSpace: "nowrap",
                    paddingRight: 14,
                    borderRight: `1px solid ${COLORS.rule}`,
                    fontFamily:
                      item.kind === "PORTAL" || isBrowser
                        ? "ui-monospace, SFMono-Regular, Menlo, monospace"
                        : "inherit",
                  }}
                >
                  {item.tag}
                </span>
                <span
                  style={{
                    fontSize: 17,
                    fontWeight: isConflict ? 700 : 600,
                    color: isConflict ? "#9A3412" : COLORS.ink,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {item.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};
