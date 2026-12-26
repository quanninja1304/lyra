import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../../config/theme";
import { OdometerNumber } from "../components/OdometerNumber";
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

type AuditTone = "warn" | "ok" | "miss";

const AUDIT_ROWS: ReadonlyArray<{
  code: string;
  item: string;
  note: string;
  status: string;
  tone: AuditTone;
}> = [
  {
    code: "01",
    item: "Học liệu & slide ôn tập",
    note: "Rải rác trên LMS, Teams, nhóm lớp",
    status: "PHÂN TÁN",
    tone: "warn",
  },
  {
    code: "02",
    item: "Lịch thi & giới hạn ôn",
    note: "Tự ghi rời rạc, mất giờ tìm kiếm",
    status: "RỜI RẠC",
    tone: "warn",
  },
  {
    code: "03",
    item: "Tín chỉ & GDQP, Thể chất",
    note: "Đang tích lũy theo chương trình",
    status: "ĐẠT",
    tone: "ok",
  },
  {
    code: "04",
    item: "Chuẩn đầu ra Ngoại ngữ",
    note: "Quên hạn nộp chứng chỉ IELTS",
    status: "QUÁ HẠN",
    tone: "miss",
  },
  {
    code: "05",
    item: "SHCD & Hồ sơ tốt nghiệp",
    note: "Bỏ sót lịch bổ sung cuối khoá",
    status: "TRỄ ĐỢT",
    tone: "miss",
  },
];

export const Scene02_GradPressure: React.FC<SceneProps> = ({ showSubtitles = true }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const splitStart = Math.round(durationInFrames * 0.61);
  const exit = sceneExitStyle(frame, durationInFrames, fps);

  const tableEnter = spring({
    frame,
    fps,
    config: SPRING.heavy,
  });

  // Pure GPU transform — NO animating width or fontSize (zero text reflow!)
  const split = smoothStep(
    frame,
    splitStart,
    splitStart + Math.round(fps * 0.85),
    EASE_IN_OUT
  );
  const tableX = interpolate(split, [0, 1], [384, 0]);
  const tableScale = interpolate(split, [0, 1], [1.0, 0.84]);

  const dividerDraw = smoothStep(
    frame,
    splitStart + Math.round(fps * 0.16),
    splitStart + Math.round(fps * 0.86),
    EASE_OUT_QUINT
  );

  const rightEnter = smoothStep(
    frame,
    splitStart + Math.round(fps * 0.2),
    splitStart + Math.round(fps * 0.82),
    EASE_OUT_QUINT
  );

  const barOldScaleX = smoothStep(
    frame,
    splitStart + Math.round(fps * 0.45),
    splitStart + Math.round(fps * 1.35),
    EASE_OUT_EXPO
  );
  const barNewScaleX = smoothStep(
    frame,
    splitStart + Math.round(fps * 0.67),
    splitStart + Math.round(fps * 1.57),
    EASE_OUT_EXPO
  );

  const calloutProgress = smoothStep(
    frame,
    splitStart + Math.round(fps * 0.95),
    splitStart + Math.round(fps * 1.5),
    EASE_OUT_QUINT
  );

  return (
    <SceneShell sceneId="Scene02" variant="light" showSubtitles={showSubtitles}>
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
        {/* Fixed-width Dual Study & Graduation Sheet scaled & moved purely on GPU */}
        <div
          style={{
            position: "absolute",
            left: 0,
            width: 960,
            transform: `translate3d(${tableX}px, ${(1 - tableEnter) * 20}px, 0) scale(${tableScale})`,
            transformOrigin: "left center",
            opacity: tableEnter,
            willChange: "transform",
          }}
        >
          <div
            style={{
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: COLORS.inkMuted,
              textTransform: "uppercase",
              marginBottom: 14,
            }}
          >
            HỆ QUẢ KÉP KHI THIẾU SỰ ĐỒNG HÀNH CÁ NHÂN
          </div>
          <h1
            style={{
              margin: "0 0 28px 0",
              fontSize: 38,
              fontWeight: 800,
              color: COLORS.ink,
              letterSpacing: "-0.025em",
              lineHeight: 1.2,
            }}
          >
            Vừa phân tán việc học, vừa dễ trễ hạn tốt nghiệp
          </h1>

          {/* Authentic flat registrar audit table */}
          <div
            style={{
              backgroundColor: COLORS.bgPure,
              borderTop: `2.5px solid ${COLORS.ink}`,
              borderLeft: `1px solid ${COLORS.rule}`,
              borderRight: `1px solid ${COLORS.rule}`,
              borderBottom: `1px solid ${COLORS.rule}`,
              borderRadius: 2,
              boxShadow: "0 2px 10px rgba(11, 18, 38, 0.04)",
            }}
          >
            <div
              style={{
                padding: "16px 24px",
                borderBottom: `1px solid ${COLORS.rule}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                backgroundColor: "#FAFBFD",
              }}
            >
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 800,
                  letterSpacing: "0.1em",
                  color: COLORS.ink,
                  textTransform: "uppercase",
                }}
              >
                BẢNG GHI NHẬN TÌNH TRẠNG HỌC TẬP & HỌC VỤ
              </span>
              <span
                style={{
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: COLORS.inkMuted,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                HỒ SƠ MẪU · HK2
              </span>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "56px 1.2fr 1.25fr 126px",
                gap: 12,
                padding: "12px 24px",
                borderBottom: `1px solid ${COLORS.rule}`,
                fontSize: 12.5,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: COLORS.inkMuted,
                textTransform: "uppercase",
              }}
            >
              <span>MÃ</span>
              <span>HẠNG MỤC THEO DÕI</span>
              <span>GHI CHÚ</span>
              <span style={{ textAlign: "right" }}>TRẠNG THÁI</span>
            </div>

            {AUDIT_ROWS.map((row, idx) => {
              const rowStart = Math.round(fps * (0.28 + idx * 0.24));
              const rowP = smoothStep(
                frame,
                rowStart,
                rowStart + Math.round(fps * 0.5),
                EASE_OUT_QUINT
              );

              const hasStampPop = row.tone === "miss" || row.tone === "warn";
              const stampSpring = hasStampPop
                ? spring({
                    frame: frame - (rowStart + Math.round(fps * 0.18)),
                    fps,
                    config: SPRING.uiPop,
                  })
                : 1;
              const stampScale = hasStampPop
                ? interpolate(stampSpring, [0, 1], [1.2, 1.0])
                : 1;
              const stampOpacity = hasStampPop
                ? smoothStep(
                    frame,
                    rowStart + Math.round(fps * 0.16),
                    rowStart + Math.round(fps * 0.34),
                    EASE_OUT_QUINT
                  )
                : 1;

              const rowBg =
                row.tone === "miss"
                  ? COLORS.crimsonSoft
                  : row.tone === "warn"
                  ? COLORS.terracottaSoft
                  : "transparent";
              const leftBorder =
                row.tone === "miss"
                  ? COLORS.crimson
                  : row.tone === "warn"
                  ? COLORS.terracotta
                  : "transparent";
              const itemColor =
                row.tone === "miss"
                  ? "#7F1D1D"
                  : row.tone === "warn"
                  ? "#9A3412"
                  : COLORS.ink;
              const noteColor =
                row.tone === "miss"
                  ? COLORS.crimson
                  : row.tone === "warn"
                  ? COLORS.terracotta
                  : COLORS.inkMuted;
              const badgeColor =
                row.tone === "miss"
                  ? COLORS.crimson
                  : row.tone === "warn"
                  ? COLORS.terracotta
                  : COLORS.forest;
              const badgeBorder =
                row.tone === "miss"
                  ? COLORS.crimson
                  : row.tone === "warn"
                  ? COLORS.terracotta
                  : "#A7F3D0";
              const badgeBg =
                row.tone === "ok" ? COLORS.forestSoft : "#FFFFFF";

              return (
                <div
                  key={row.code}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "56px 1.2fr 1.25fr 126px",
                    gap: 12,
                    alignItems: "center",
                    padding: "20px 24px",
                    borderBottom:
                      idx < AUDIT_ROWS.length - 1 ? `1px solid ${COLORS.rule}` : "none",
                    backgroundColor: rowBg,
                    borderLeft: `3.5px solid ${leftBorder}`,
                    marginLeft: -1,
                    opacity: rowP,
                    transform: `translate3d(0, ${(1 - rowP) * 14}px, 0)`,
                  }}
                >
                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: row.tone === "ok" ? COLORS.inkFaint : badgeColor,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {row.code}
                  </span>
                  <span
                    style={{
                      fontSize: 19,
                      fontWeight: 700,
                      color: itemColor,
                    }}
                  >
                    {row.item}
                  </span>
                  <span
                    style={{
                      fontSize: 16.5,
                      fontWeight: row.tone === "ok" ? 500 : 600,
                      color: noteColor,
                    }}
                  >
                    {row.note}
                  </span>
                  <div style={{ textAlign: "right" }}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 10px",
                        borderRadius: 2,
                        fontSize: 12,
                        fontWeight: 800,
                        letterSpacing: "0.06em",
                        color: badgeColor,
                        border: `1.5px solid ${badgeBorder}`,
                        backgroundColor: badgeBg,
                        opacity: stampOpacity,
                        transform: `scale(${stampScale})`,
                        transformOrigin: "center right",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {row.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Vertical 1px divider via GPU scaleY */}
        <div
          style={{
            position: "absolute",
            left: "49.5%",
            top: 86,
            width: 1,
            height: 600,
            backgroundColor: COLORS.rule,
            transform: `scaleY(${dividerDraw})`,
            transformOrigin: "top center",
          }}
        />

        {/* Right column: ≥40% benchmark (Odometer) + Economist-style GPU scaleX bars */}
        <div
          style={{
            position: "absolute",
            left: "53%",
            right: 0,
            opacity: rightEnter,
            transform: `translate3d(${(1 - rightEnter) * 32}px, 0, 0)`,
            display: "flex",
            flexDirection: "column",
            gap: 40,
          }}
        >
          <div style={{ paddingBottom: 34, borderBottom: `1px solid ${COLORS.rule}` }}>
            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: COLORS.lyraBlue,
                textTransform: "uppercase",
                marginBottom: 14,
              }}
            >
              THÔNG TƯ 83/2026/TT-BGDĐT
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
              <OdometerNumber
                value="≥40%"
                startFrame={splitStart + Math.round(fps * 0.25)}
                durationSec={1.1}
                staggerSec={0.08}
                style={{
                  fontSize: 104,
                  fontWeight: 800,
                  color: COLORS.ink,
                  letterSpacing: "-0.045em",
                  flexShrink: 0,
                }}
              />
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 600,
                  color: COLORS.inkSecondary,
                  lineHeight: 1.4,
                }}
              >
                Chuẩn tỷ lệ tốt nghiệp đúng hạn tối thiểu đối với cơ sở giáo dục đại học
              </div>
            </div>
          </div>

          <div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: "0.12em",
                color: COLORS.inkMuted,
                textTransform: "uppercase",
                marginBottom: 8,
              }}
            >
              TỶ LỆ TỐT NGHIỆP TRỄ HẠN
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: COLORS.ink,
                marginBottom: 24,
              }}
            >
              Ghi nhận thực tế tại ĐH Ngân hàng TP.HCM
            </div>

            <div style={{ position: "relative", paddingBottom: 10 }}>
              <div
                style={{
                  position: "absolute",
                  inset: "0 0 32px 0",
                  display: "flex",
                  justifyContent: "space-between",
                  pointerEvents: "none",
                }}
              >
                {["0%", "25%", "50%"].map((tick) => (
                  <div
                    key={tick}
                    style={{
                      height: "100%",
                      borderLeft: `1px solid ${tick === "0%" ? COLORS.ink : COLORS.rule}`,
                      position: "relative",
                    }}
                  >
                    <span
                      style={{
                        position: "absolute",
                        bottom: -28,
                        left: -8,
                        fontSize: 13,
                        fontWeight: 600,
                        color: COLORS.inkMuted,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {tick}
                    </span>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 28,
                  paddingTop: 8,
                  paddingBottom: 38,
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 17,
                      fontWeight: 600,
                      color: COLORS.inkSecondary,
                      marginBottom: 8,
                    }}
                  >
                    <span>2017–2019 · Chưa cảnh báo sớm</span>
                    <span style={{ color: COLORS.terracotta, fontWeight: 800 }}>
                      40–50%
                    </span>
                  </div>
                  <div
                    style={{
                      height: 36,
                      width: "90%",
                      backgroundColor: COLORS.terracotta,
                      borderRadius: 2,
                      transform: `scaleX(${barOldScaleX})`,
                      transformOrigin: "left center",
                    }}
                  />
                </div>

                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 17,
                      fontWeight: 600,
                      color: COLORS.inkSecondary,
                      marginBottom: 8,
                    }}
                  >
                    <span>Khi triển khai cảnh báo từ năm nhất</span>
                    <span style={{ color: COLORS.lyraBlue, fontWeight: 800 }}>~20%</span>
                  </div>
                  <div
                    style={{
                      height: 36,
                      width: "40%",
                      backgroundColor: COLORS.lyraBlue,
                      borderRadius: 2,
                      transform: `scaleX(${barNewScaleX})`,
                      transformOrigin: "left center",
                    }}
                  />
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: 18,
                paddingTop: 14,
                borderTop: `2px solid ${COLORS.lyraBlue}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                opacity: calloutProgress,
                transform: `translate3d(0, ${(1 - calloutProgress) * 10}px, 0)`,
              }}
            >
              <span style={{ fontSize: 19, fontWeight: 800, color: COLORS.lyraBlue }}>
                Giảm hơn một nửa tỷ lệ trễ hạn
              </span>
              <span style={{ fontSize: 13.5, color: COLORS.inkMuted }}>
                Cảnh báo sớm có góp phần
              </span>
            </div>
          </div>
        </div>
      </div>
    </SceneShell>
  );
};
