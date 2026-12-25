import React from "react";
import {
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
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

const MISSING_FIELDS = [
  { label: "Khoá & chương trình đào tạo", value: "—" },
  { label: "Tín chỉ tích lũy / GPA", value: "— / 130" },
  { label: "Chứng chỉ ngoại ngữ, tin học", value: "—" },
  { label: "Lịch thi & hạn cá nhân", value: "—" },
] as const;

export const Scene04_Split42AndGap: React.FC<SceneProps> = ({ showSubtitles = true }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const splitPoint = Math.round(durationInFrames * 0.5);
  const exit = sceneExitStyle(frame, durationInFrames, fps);

  // Smooth background morph (#FFFFFF -> #F5F6F8) — ZERO 1-frame snap!
  const bgColor = interpolateColors(
    frame,
    [splitPoint - Math.round(fps * 0.35), splitPoint + Math.round(fps * 0.35)],
    [COLORS.bgPure, COLORS.bgPaper]
  );

  // Phase 1 exit lift & fade
  const p1Exit = smoothStep(
    frame,
    splitPoint - Math.round(fps * 0.45),
    splitPoint + Math.round(fps * 0.08),
    EASE_IN_OUT
  );
  const p1Opacity =
    smoothStep(frame, 0, Math.round(fps * 0.35), EASE_OUT_QUINT) * (1 - p1Exit);
  const p1Y = -p1Exit * 34;
  const p1Scale = 1 - p1Exit * 0.04;

  const leftEnter = smoothStep(
    frame,
    Math.round(fps * 0.35),
    Math.round(fps * 1.0),
    EASE_OUT_QUINT
  );
  const rightEnter = smoothStep(
    frame,
    Math.round(fps * 0.52),
    Math.round(fps * 1.17),
    EASE_OUT_QUINT
  );
  const ruleDraw = smoothStep(
    frame,
    Math.round(fps * 0.72),
    Math.round(fps * 1.32),
    EASE_OUT_QUINT
  );
  const punchlineEnter = smoothStep(
    frame,
    Math.round(fps * 0.88),
    Math.round(fps * 1.4),
    EASE_OUT_QUINT
  );

  // Phase 2 sequential Q&A + typing dots + dossier rows
  const p2Frame = frame - splitPoint;
  const phase2Enter = smoothStep(p2Frame, -Math.round(fps * 0.05), Math.round(fps * 0.55), EASE_OUT_QUINT);

  const windowEnter = spring({
    frame: p2Frame,
    fps,
    config: SPRING.heavy,
  });

  const qBubbleSpring = spring({
    frame: p2Frame - Math.round(fps * 0.32),
    fps,
    config: SPRING.uiPop,
  });

  // Brief 3-dot typing indicator (0.45s) crossfading smoothly into reply
  const typingPresence =
    smoothStep(p2Frame, Math.round(fps * 0.62), Math.round(fps * 0.78), EASE_OUT_QUINT) *
    (1 -
      smoothStep(
        p2Frame,
        Math.round(fps * 1.08),
        Math.round(fps * 1.24),
        EASE_IN_OUT
      ));

  const replyEnter = smoothStep(
    p2Frame,
    Math.round(fps * 1.12),
    Math.round(fps * 1.58),
    EASE_OUT_QUINT
  );

  const dashedDraw = smoothStep(
    p2Frame,
    Math.round(fps * 0.48),
    Math.round(fps * 1.22),
    EASE_OUT_QUINT
  );

  const dossierEnter = smoothStep(
    p2Frame,
    Math.round(fps * 0.55),
    Math.round(fps * 1.15),
    EASE_OUT_QUINT
  );

  return (
    <SceneShell
      sceneId="Scene04"
      variant="light"
      bgColor={bgColor}
      showSubtitles={showSubtitles}
    >
      <div
        style={{
          flex: 1,
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: exit.opacity,
          transform: `translate3d(0, ${exit.translateY}px, 0)`,
        }}
      >
        {/* Phase 1: Pure editorial typography matching Proposal Page 2 */}
        {p1Opacity > 0.004 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              opacity: p1Opacity,
              transform: `translate3d(0, ${p1Y}px, 0) scale(${p1Scale})`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                maxWidth: 1620,
                gap: 88,
              }}
            >
              {/* Left: K67 & earlier — NO card, pure type */}
              <div
                style={{
                  flex: 1,
                  textAlign: "right",
                  opacity: leftEnter,
                  transform: `translate3d(${(1 - leftEnter) * 28}px, 0, 0)`,
                }}
              >
                <div
                  style={{
                    fontSize: 26,
                    fontWeight: 500,
                    color: COLORS.inkMuted,
                    marginBottom: 8,
                  }}
                >
                  Khoá 67 về trước
                </div>
                <div
                  style={{
                    fontSize: 88,
                    fontWeight: 800,
                    color: COLORS.terracotta,
                    letterSpacing: "-0.035em",
                    lineHeight: 1.02,
                  }}
                >
                  Trượt
                </div>
                <div
                  style={{
                    fontSize: 30,
                    fontWeight: 700,
                    color: COLORS.ink,
                    marginTop: 12,
                  }}
                >
                  Cần từ 4,5
                </div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: COLORS.inkMuted,
                    marginTop: 8,
                  }}
                >
                  Quyết định 712/QĐ-ĐHKTQD
                </div>
              </div>

              {/* Center: giant unboxed 4,2 odometer reel */}
              <OdometerNumber
                value="4,2"
                startFrame={Math.round(fps * 0.06)}
                durationSec={1.15}
                staggerSec={0.14}
                style={{
                  fontSize: 286,
                  fontWeight: 800,
                  color: COLORS.ink,
                  letterSpacing: "-0.055em",
                  flexShrink: 0,
                }}
              />

              {/* Right: K68 — NO card, pure type */}
              <div
                style={{
                  flex: 1,
                  textAlign: "left",
                  opacity: rightEnter,
                  transform: `translate3d(${(1 - rightEnter) * -28}px, 0, 0)`,
                }}
              >
                <div
                  style={{
                    fontSize: 26,
                    fontWeight: 500,
                    color: COLORS.inkMuted,
                    marginBottom: 8,
                  }}
                >
                  Khoá 68
                </div>
                <div
                  style={{
                    fontSize: 88,
                    fontWeight: 800,
                    color: COLORS.lyraBlue,
                    letterSpacing: "-0.035em",
                    lineHeight: 1.02,
                  }}
                >
                  Qua môn
                </div>
                <div
                  style={{
                    fontSize: 30,
                    fontWeight: 700,
                    color: COLORS.ink,
                    marginTop: 12,
                  }}
                >
                  Cần từ 4,0
                </div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: COLORS.inkMuted,
                    marginTop: 8,
                  }}
                >
                  Quyết định 1908/QĐ-ĐHKTQD
                </div>
              </div>
            </div>

            {/* Bottom divider draws outward from center */}
            <div
              style={{
                width: 980,
                height: 1,
                backgroundColor: COLORS.rule,
                marginTop: 58,
                marginBottom: 30,
                transform: `scaleX(${ruleDraw})`,
                transformOrigin: "center center",
              }}
            />
            <div
              style={{
                textAlign: "center",
                opacity: punchlineEnter,
                transform: `translate3d(0, ${(1 - punchlineEnter) * 12}px, 0)`,
              }}
            >
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 800,
                  color: COLORS.ink,
                  letterSpacing: "-0.02em",
                }}
              >
                Cùng một điểm, và cả hai kết quả đều đúng quy chế.
              </div>
              <div
                style={{
                  fontSize: 21,
                  fontWeight: 500,
                  color: COLORS.inkMuted,
                  marginTop: 8,
                }}
              >
                NEU đang áp dụng song song Quyết định 712 và Quyết định 1908.
              </div>
            </div>
          </div>
        )}

        {/* Phase 2: Generic web chat vs empty student dossier */}
        {phase2Enter > 0.004 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 38,
              opacity: phase2Enter,
              transform: `translate3d(0, ${(1 - phase2Enter) * 22}px, 0)`,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: COLORS.inkMuted,
                  textTransform: "uppercase",
                  marginBottom: 12,
                }}
              >
                KHOẢNG TRỐNG CỦA CÔNG CỤ HIỆN CÓ
              </div>
              <h1
                style={{
                  margin: 0,
                  fontSize: 42,
                  fontWeight: 800,
                  color: COLORS.ink,
                  letterSpacing: "-0.025em",
                  lineHeight: 1.2,
                  maxWidth: 1260,
                }}
              >
                Trợ lý hiện có trả lời đúng quy định chung — nhưng không biết bạn là ai.
              </h1>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "stretch",
                gap: 44,
              }}
            >
              {/* Left: Minimalist web Q&A window */}
              <div
                style={{
                  flex: 1.2,
                  backgroundColor: COLORS.bgPure,
                  border: `1px solid #CBD5E1`,
                  borderRadius: 8,
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  opacity: windowEnter,
                  transform: `translate3d(0, ${(1 - windowEnter) * 20}px, 0)`,
                }}
              >
                <div
                  style={{
                    padding: "14px 22px",
                    backgroundColor: "#FAFBFD",
                    borderBottom: `1px solid ${COLORS.rule}`,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: COLORS.inkSecondary,
                    }}
                  >
                    Trợ lý tra cứu quy chế chung
                  </span>
                  <span
                    style={{ fontSize: 12.5, color: COLORS.inkMuted, fontWeight: 600 }}
                  >
                    Hỏi đáp theo văn bản công khai
                  </span>
                </div>

                {/* Chat body */}
                <div
                  style={{
                    padding: "30px 28px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 22,
                    flex: 1,
                    justifyContent: "center",
                    position: "relative",
                  }}
                >
                  {/* Student question bubble */}
                  <div
                    style={{
                      alignSelf: "flex-end",
                      backgroundColor: COLORS.surfaceSubtle,
                      color: COLORS.ink,
                      padding: "16px 22px",
                      borderRadius: "14px 14px 3px 14px",
                      fontSize: 20,
                      fontWeight: 600,
                      maxWidth: "82%",
                      opacity: Math.min(1, qBubbleSpring),
                      transform: `translate3d(0, ${(1 - qBubbleSpring) * 14}px, 0) scale(${interpolate(
                        qBubbleSpring,
                        [0, 1],
                        [0.92, 1]
                      )})`,
                      transformOrigin: "bottom right",
                    }}
                  >
                    “Em còn thiếu điều kiện gì để được xét tốt nghiệp đợt tới?”
                  </div>

                  {/* Reply slot hosting typing indicator -> reply crossfade */}
                  <div style={{ position: "relative", minHeight: 130 }}>
                    {typingPresence > 0.01 && (
                      <div
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          padding: "14px 20px",
                          backgroundColor: "#F8FAFC",
                          borderLeft: `3px solid ${COLORS.inkFaint}`,
                          display: "flex",
                          gap: 8,
                          alignItems: "center",
                          opacity: typingPresence,
                        }}
                      >
                        {[0, 1, 2].map((dot) => {
                          const wave =
                            0.4 +
                            0.6 *
                              Math.abs(
                                Math.sin((p2Frame / fps) * 6.5 - dot * 0.9)
                              );
                          return (
                            <span
                              key={dot}
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: 99,
                                backgroundColor: COLORS.inkMuted,
                                opacity: wave,
                                transform: `translate3d(0, ${-wave * 3}px, 0)`,
                              }}
                            />
                          );
                        })}
                      </div>
                    )}

                    <div
                      style={{
                        backgroundColor: "#F8FAFC",
                        borderLeft: `3px solid ${COLORS.inkFaint}`,
                        padding: "18px 24px",
                        fontSize: 20,
                        lineHeight: 1.55,
                        color: COLORS.inkSecondary,
                        maxWidth: "92%",
                        opacity: replyEnter,
                        transform: `translate3d(0, ${(1 - replyEnter) * 12}px, 0)`,
                      }}
                    >
                      “Để được xét tốt nghiệp, sinh viên cần tích lũy đủ tín chỉ, đạt
                      chuẩn đầu ra ngoại ngữ, tin học, GDQP và GDTC.{" "}
                      <strong style={{ color: COLORS.ink }}>
                        Em tự đăng nhập vào cổng người học để kiểm tra bảng điểm của
                        mình.
                      </strong>
                      ”
                    </div>
                  </div>
                </div>
              </div>

              {/* Center dashed disconnection gap drawing top-to-bottom */}
              <div
                style={{
                  width: 96,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 14,
                  clipPath: `inset(0 0 ${(1 - dashedDraw) * 100}% 0)`,
                }}
              >
                <div
                  style={{
                    flex: 1,
                    borderLeft: `1.5px dashed ${COLORS.terracotta}`,
                  }}
                />
                <div
                  style={{
                    fontSize: 11.5,
                    fontWeight: 800,
                    letterSpacing: "0.12em",
                    color: COLORS.terracotta,
                    textAlign: "center",
                    lineHeight: 1.4,
                    textTransform: "uppercase",
                  }}
                >
                  CHƯA
                  <br />
                  KẾT NỐI
                  <br />
                  HỒ SƠ
                </div>
                <div
                  style={{
                    flex: 1,
                    borderLeft: `1.5px dashed ${COLORS.terracotta}`,
                  }}
                />
              </div>

              {/* Right: Blank academic dossier with staggered rows */}
              <div
                style={{
                  flex: 0.9,
                  backgroundColor: COLORS.bgPure,
                  border: `1px solid #CBD5E1`,
                  borderTop: `2.5px solid ${COLORS.terracotta}`,
                  borderRadius: 4,
                  padding: "24px 28px",
                  opacity: dossierEnter,
                  transform: `translate3d(0, ${(1 - dossierEnter) * 20}px, 0)`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingBottom: 16,
                    borderBottom: `1px solid ${COLORS.rule}`,
                    marginBottom: 8,
                  }}
                >
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 800,
                      letterSpacing: "0.1em",
                      color: COLORS.ink,
                    }}
                  >
                    HỒ SƠ CỦA NGƯỜI HỎI
                  </span>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: COLORS.terracotta,
                      letterSpacing: "0.06em",
                    }}
                  >
                    CHƯA RÕ
                  </span>
                </div>

                {MISSING_FIELDS.map((field, idx) => {
                  const rowP = smoothStep(
                    p2Frame,
                    Math.round(fps * (0.72 + idx * 0.14)),
                    Math.round(fps * (1.16 + idx * 0.14)),
                    EASE_OUT_QUINT
                  );
                  return (
                    <div
                      key={field.label}
                      style={{
                        padding: "20px 0",
                        borderBottom:
                          idx < MISSING_FIELDS.length - 1
                            ? `1px solid ${COLORS.rule}`
                            : "none",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        opacity: rowP,
                        transform: `translate3d(0, ${(1 - rowP) * 10}px, 0)`,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 18,
                          fontWeight: 500,
                          color: COLORS.inkMuted,
                        }}
                      >
                        {field.label}
                      </span>
                      <span
                        style={{
                          fontSize: 20,
                          fontWeight: 700,
                          color: COLORS.inkFaint,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {field.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </SceneShell>
  );
};
