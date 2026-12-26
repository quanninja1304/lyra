import React from "react";
import { interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../../config/theme";
import { SceneShell } from "../components/SceneShell";
import {
  EASE_IN_OUT,
  EASE_OUT_QUINT,
  EASE_RAIL,
  multiStage,
  sceneExitStyle,
  smoothStep,
} from "../utils/motion";

interface SceneProps {
  showSubtitles?: boolean;
}

const COLUMNS = [
  {
    num: "01",
    title: "Sinh viên",
    subtitle: "Tập trung cho việc học",
    points: [
      "Giảm hẳn thời gian tự mò mẫm thông tin giữa hơn 10 kênh",
      "Làm thủ tục đúng phòng, đủ giấy tờ ngay từ lần đầu",
      "Không lỡ các mốc chuẩn đầu ra và hạn xét tốt nghiệp",
    ],
  },
  {
    num: "02",
    title: "Giảng viên & Cố vấn",
    subtitle: "Giảm tải hành chính",
    points: [
      "Bớt trả lời lặp lại các câu hỏi về lịch thi, giấy tờ, quy chế",
      "Hạn chế phải đăng nhắc cùng một thông báo ở nhiều nơi",
      "Dành thêm thời gian cho chuyên môn và hỗ trợ sinh viên cần kíp",
    ],
  },
  {
    num: "03",
    title: "Nhà trường",
    subtitle: "Nâng chuẩn tốt nghiệp",
    points: [
      "Đưa quy định và thông báo đến đúng đối tượng, đúng khoá",
      "Phát hiện sớm sinh viên thiếu điều kiện trước kỳ xét tốt nghiệp",
      "Nâng cao tỷ lệ tốt nghiệp đúng hạn trên hạ tầng số sẵn có",
    ],
  },
] as const;

export const Scene07_ThreeBeneficiaries: React.FC<SceneProps> = ({
  showSubtitles = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const p = frame / Math.max(1, durationInFrames);
  const exit = sceneExitStyle(frame, durationInFrames, fps);

  const headerOpacity = smoothStep(frame, 0, Math.round(fps * 0.55), EASE_OUT_QUINT);

  // Continuous rail gliding — ZERO 1-frame teleports!
  const indicatorLeftPct = multiStage(
    p,
    [
      [0.0, 0],
      [0.19, 0],
      [0.24, 0],
      [0.44, 0],
      [0.5, 33.333],
      [0.71, 33.333],
      [0.75, 66.666],
      [0.93, 66.666],
      [0.97, 0],
      [1.0, 0],
    ],
    EASE_RAIL
  );

  const indicatorWidthPct = multiStage(
    p,
    [
      [0.0, 100],
      [0.19, 100],
      [0.24, 33.333],
      [0.93, 33.333],
      [0.97, 100],
      [1.0, 100],
    ],
    EASE_RAIL
  );

  // Continuous smooth focus weights per column [0..1]
  const colFocus = [
    multiStage(
      p,
      [
        [0.0, 1],
        [0.44, 1],
        [0.5, 0],
        [0.93, 0],
        [0.97, 1],
        [1.0, 1],
      ],
      EASE_IN_OUT
    ),
    multiStage(
      p,
      [
        [0.0, 1],
        [0.19, 1],
        [0.24, 0],
        [0.44, 0],
        [0.5, 1],
        [0.71, 1],
        [0.75, 0],
        [0.93, 0],
        [0.97, 1],
        [1.0, 1],
      ],
      EASE_IN_OUT
    ),
    multiStage(
      p,
      [
        [0.0, 1],
        [0.19, 1],
        [0.24, 0],
        [0.71, 0],
        [0.75, 1],
        [1.0, 1],
      ],
      EASE_IN_OUT
    ),
  ];

  // Subtle vertical lift only when focused singly (settles cleanly when all 3 shine)
  const soloMode = multiStage(
    p,
    [
      [0.0, 0],
      [0.19, 0],
      [0.24, 1],
      [0.93, 1],
      [0.97, 0],
      [1.0, 0],
    ],
    EASE_IN_OUT
  );

  return (
    <SceneShell sceneId="Scene07" variant="light" showSubtitles={showSubtitles}>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          opacity: exit.opacity,
          transform: `translate3d(0, ${exit.translateY}px, 0)`,
        }}
      >
        {/* Editorial header */}
        <div
          style={{
            marginBottom: 38,
            opacity: headerOpacity,
            transform: `translate3d(0, ${(1 - headerOpacity) * 14}px, 0)`,
          }}
        >
          <div
            style={{
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: COLORS.inkMuted,
              textTransform: "uppercase",
              marginBottom: 14,
            }}
          >
            HIỆU ỨNG LAN TỎA TRONG HỆ SINH THÁI ĐẠI HỌC
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: 54,
              fontWeight: 800,
              color: COLORS.ink,
              letterSpacing: "-0.03em",
              lineHeight: 1.12,
            }}
          >
            Giá trị lan tỏa tới cả ba phía
          </h1>
        </div>

        {/* Full-width track with continuously gliding 4px active indicator */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 2,
            backgroundColor: COLORS.rule,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -1,
              left: `${indicatorLeftPct}%`,
              width: `${indicatorWidthPct}%`,
              height: 4,
              backgroundColor: COLORS.lyraBlue,
              willChange: "left, width",
            }}
          />
        </div>

        {/* 3-Column Swiss Magazine Grid — NO rounded cards, NO icons */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            width: "100%",
            borderBottom: `1px solid ${COLORS.rule}`,
          }}
        >
          {COLUMNS.map((col, idx) => {
            const focus = colFocus[idx];
            const colOpacity = 0.34 + 0.66 * focus;
            const numColor = interpolateColors(
              focus,
              [0, 1],
              [COLORS.inkFaint, COLORS.lyraBlue]
            );
            const liftY = -6 * focus * soloMode;
            const enterP = smoothStep(
              frame,
              Math.round(fps * (0.14 + idx * 0.16)),
              Math.round(fps * (0.68 + idx * 0.16)),
              EASE_OUT_QUINT
            );

            return (
              <div
                key={col.num}
                style={{
                  padding: "42px 44px 48px",
                  paddingLeft: idx === 0 ? 0 : 44,
                  paddingRight: idx === 2 ? 0 : 44,
                  borderRight: idx < 2 ? `1px solid ${COLORS.rule}` : "none",
                  opacity: enterP * colOpacity,
                  transform: `translate3d(0, ${(1 - enterP) * 18 + liftY}px, 0)`,
                  willChange: "transform, opacity",
                }}
              >
                <div
                  style={{
                    fontSize: 64,
                    fontWeight: 800,
                    color: numColor,
                    letterSpacing: "-0.04em",
                    lineHeight: 0.95,
                    fontVariantNumeric: "tabular-nums",
                    marginBottom: 22,
                  }}
                >
                  {col.num}
                </div>

                <div
                  style={{
                    fontSize: 32,
                    fontWeight: 800,
                    color: COLORS.ink,
                    letterSpacing: "-0.02em",
                  }}
                >
                  {col.title}
                </div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: COLORS.inkMuted,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    marginTop: 8,
                    marginBottom: 32,
                  }}
                >
                  {col.subtitle}
                </div>

                <div style={{ display: "flex", flexDirection: "column" }}>
                  {col.points.map((pt, pIdx) => {
                    const rowP = smoothStep(
                      frame,
                      Math.round(fps * (0.28 + idx * 0.16 + pIdx * 0.08)),
                      Math.round(fps * (0.76 + idx * 0.16 + pIdx * 0.08)),
                      EASE_OUT_QUINT
                    );
                    return (
                      <div
                        key={pt}
                        style={{
                          padding: "20px 0",
                          borderTop: `1px solid ${COLORS.rule}`,
                          fontSize: 21,
                          fontWeight: 500,
                          color: COLORS.inkSecondary,
                          lineHeight: 1.48,
                          paddingBottom: pIdx === col.points.length - 1 ? 0 : 20,
                          opacity: rowP,
                          transform: `translate3d(0, ${(1 - rowP) * 8}px, 0)`,
                        }}
                      >
                        {pt}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};
