import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../../config/theme";
import { OdometerNumber } from "../components/OdometerNumber";
import { SceneShell } from "../components/SceneShell";
import {
  EASE_IN_OUT,
  EASE_OUT_QUINT,
  sceneExitStyle,
  smoothStep,
  SPRING,
} from "../utils/motion";

interface SceneProps {
  showSubtitles?: boolean;
}

const QUADRANTS = [
  {
    code: "01",
    group: "ĐÀO TẠO & QUY CHẾ",
    channels: ["daotao.neu.edu.vn", "NEU Online", "Sổ tay sinh viên"],
    evidence: "Quy chế 177 trang · Lệch số phòng 201 vs 210",
    appearRatio: 0.12,
    padStyle: { padding: "28px 40px 36px 24px" },
  },
  {
    code: "02",
    group: "THỦ TỤC & CHỨNG CHỈ",
    channels: [
      "onegate.neu.edu.vn",
      "nguoihoc.neu.edu.vn",
      "dulieusinhvien.neu.edu.vn",
    ],
    evidence: "Riêng đăng ký BHYT phải đi qua 3 hệ thống",
    appearRatio: 0.26,
    padStyle: { padding: "28px 16px 36px 40px" },
  },
  {
    code: "03",
    group: "HỌC TẬP & LỚP HỌC",
    channels: ["LMS", "Microsoft Teams", "Outlook", "Youth NEU"],
    evidence: "Hạn bài tập, slide, học phí, điểm Đoàn tách rời",
    appearRatio: 0.4,
    padStyle: { padding: "36px 40px 24px 24px" },
  },
  {
    code: "04",
    group: "GHI CHÚ & CÁ NHÂN",
    channels: ["Notion", "Google Calendar", "Nhóm chat lớp"],
    evidence: "Tự ghi tay, tự ghép — không ai đối chiếu chéo",
    appearRatio: 0.54,
    padStyle: { padding: "36px 16px 24px 40px" },
  },
] as const;

/**
 * Analytical 2×2 Editorial Fragmentation Matrix.
 * Deliberately distinct from Act 1's emotional notification storm (0:01–0:04).
 */
export const Scene03_FragmentedApps: React.FC<SceneProps> = ({
  showSubtitles = true,
}) => {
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
    Math.round(fps * 0.2),
    Math.round(fps * 0.9),
    EASE_OUT_QUINT
  );

  // 2×2 cross-hairlines draw outward first
  const crossDraw = smoothStep(p, 0.05, 0.2, EASE_IN_OUT);

  // Center "KHÔNG ĐỒNG BỘ" stamp locks in after all 4 quadrants appear
  const stampStart = Math.round(durationInFrames * 0.65);
  const stampSpring = spring({
    frame: frame - stampStart,
    fps,
    config: SPRING.uiPop,
  });
  const stampOpacity = smoothStep(
    frame,
    stampStart,
    stampStart + Math.round(fps * 0.25),
    EASE_OUT_QUINT
  );

  const disconnectPulse =
    p >= 0.65 ? 0.55 + 0.45 * Math.sin(((frame - stampStart) / fps) * 3.2) : 0;

  const counterStart = Math.round(durationInFrames * 0.48);

  return (
    <SceneShell sceneId="Scene03" variant="light" showSubtitles={showSubtitles}>
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "stretch",
          gap: 52,
          opacity: exit.opacity,
          transform: `translate3d(0, ${exit.translateY}px, 0)`,
        }}
      >
        {/* Left editorial anchor (34%) */}
        <div
          style={{
            width: "34%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            opacity: leftEnter,
            transform: `translate3d(0, ${(1 - leftEnter) * 20}px, 0)`,
            paddingRight: 16,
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
            BẢN ĐỒ PHÂN MẢNH HỆ THỐNG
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
            Vì sao sinh viên bị phân tán cả việc học lẫn thủ tục?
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
              maxWidth: 440,
            }}
          >
            ứng dụng, kho học liệu & cổng tra cứu tách rời thành 4 ốc đảo dữ liệu tại
            NEU
          </div>
        </div>

        {/* Vertical divider separating left column from 2×2 matrix */}
        <div
          style={{
            width: 1,
            backgroundColor: COLORS.rule,
            margin: "34px 0",
            transform: `scaleY(${crossDraw})`,
            transformOrigin: "top center",
          }}
        />

        {/* Right stage (66%): Sharp 2×2 Editorial Fragmentation Matrix */}
        <div
          style={{
            flex: 1,
            position: "relative",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gridTemplateRows: "1fr 1fr",
            margin: "34px 0",
          }}
        >
          {/* Cross-hairline dividers */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: "50%",
              height: 1,
              backgroundColor: COLORS.rule,
              transform: `scaleX(${crossDraw})`,
              transformOrigin: "center center",
              zIndex: 1,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: "50%",
              width: 1,
              backgroundColor: COLORS.rule,
              transform: `scaleY(${crossDraw})`,
              transformOrigin: "center center",
              zIndex: 1,
            }}
          />

          {/* Subtle terracotta dashed disconnect indicators along crosshair */}
          {p >= 0.65 && (
            <>
              <div
                style={{
                  position: "absolute",
                  left: "24%",
                  right: "24%",
                  top: "50%",
                  borderTop: `1.5px dashed ${COLORS.terracotta}`,
                  opacity: disconnectPulse * 0.65,
                  zIndex: 2,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: "24%",
                  bottom: "24%",
                  left: "50%",
                  borderLeft: `1.5px dashed ${COLORS.terracotta}`,
                  opacity: disconnectPulse * 0.65,
                  zIndex: 2,
                }}
              />
            </>
          )}

          {/* 4 Quadrants */}
          {QUADRANTS.map((q) => {
            const qStart = Math.round(durationInFrames * q.appearRatio);
            const qEnter = smoothStep(
              frame,
              qStart,
              qStart + Math.round(fps * 0.55),
              EASE_OUT_QUINT
            );

            return (
              <div
                key={q.code}
                style={{
                  ...q.padStyle,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  opacity: qEnter,
                  transform: `translate3d(0, ${(1 - qEnter) * 14}px, 0)`,
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      gap: 12,
                      marginBottom: 20,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 15,
                        fontWeight: 800,
                        color: COLORS.lyraBlue,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {q.code}
                    </span>
                    <span
                      style={{
                        fontSize: 14,
                        fontWeight: 800,
                        letterSpacing: "0.12em",
                        color: COLORS.ink,
                      }}
                    >
                      {q.group}
                    </span>
                  </div>

                  {/* Clean typographic channel list */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
                    {q.channels.map((ch, cIdx) => {
                      const cStart = qStart + Math.round(fps * (0.12 + cIdx * 0.1));
                      const cEnter = smoothStep(
                        frame,
                        cStart,
                        cStart + Math.round(fps * 0.36),
                        EASE_OUT_QUINT
                      );
                      const isDomain = ch.includes(".neu.");
                      return (
                        <div
                          key={ch}
                          style={{
                            fontSize: isDomain ? 19 : 23,
                            fontWeight: 700,
                            color: COLORS.inkSecondary,
                            fontFamily: isDomain
                              ? "ui-monospace, SFMono-Regular, Menlo, monospace"
                              : "inherit",
                            letterSpacing: isDomain ? "-0.02em" : "-0.015em",
                            opacity: cEnter,
                            transform: `translate3d(${(1 - cEnter) * 10}px, 0, 0)`,
                          }}
                        >
                          {ch}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Concrete evidence hairline note */}
                <div
                  style={{
                    borderLeft: `3px solid ${COLORS.terracotta}`,
                    paddingLeft: 14,
                    fontSize: 15.5,
                    fontWeight: 600,
                    color: "#9A3412",
                    lineHeight: 1.4,
                    marginTop: 18,
                  }}
                >
                  {q.evidence}
                </div>
              </div>
            );
          })}

          {/* Center intersection stamp */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: `translate(-50%, -50%) scale(${interpolate(
                stampSpring,
                [0, 1],
                [1.18, 1.0]
              )})`,
              backgroundColor: COLORS.bgPaper,
              border: `1.5px solid ${COLORS.terracotta}`,
              padding: "7px 16px",
              borderRadius: 2,
              fontSize: 12.5,
              fontWeight: 800,
              letterSpacing: "0.12em",
              color: COLORS.terracotta,
              whiteSpace: "nowrap",
              opacity: stampOpacity,
              zIndex: 5,
            }}
          >
            KHÔNG ĐỒNG BỘ
          </div>
        </div>
      </div>
    </SceneShell>
  );
};
