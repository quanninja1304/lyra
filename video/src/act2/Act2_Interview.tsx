import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, fontFamily, LAYOUT } from "../../config/theme";
import {
  ACT2_INTERVIEW_TRIM,
  ACT2_SHOW_SUBTITLES,
  FPS,
} from "../../config/timeline";
import { EASE_IN_OUT, EASE_OUT_QUINT, smoothStep } from "../utils/motion";

export interface Act2InterviewProps {
  showSubtitles?: boolean;
}

interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface BoxLayout {
  x: number;
  y: number;
  w: number;
  h: number;
  dim: number; // 0 = bright/active, 1 = slightly dimmed
}

// Measured inside Discord speaking border with 4px safety inset -> ZERO green border bleed
const HIEU_CROP: CropRect = { x: 348, y: 186, w: 768, h: 430 };
const INTERVIEWER_CROP: CropRect = { x: 1134, y: 186, w: 766, h: 430 };

const SOURCE_W = 1920;
const SOURCE_H = 1080;

const HIEU_STATES: Record<"A" | "B" | "C" | "D", BoxLayout> = {
  A: { x: 84, y: 248, w: 760, h: 426, dim: 0.16 },
  B: { x: 84, y: 152, w: 1168, h: 656, dim: 0.0 },
  C: { x: 84, y: 242, w: 780, h: 438, dim: 0.16 },
  D: { x: 84, y: 148, w: 1184, h: 666, dim: 0.0 },
};

const INTERVIEWER_STATES: Record<"A" | "B" | "C" | "D", BoxLayout> = {
  A: { x: 900, y: 198, w: 936, h: 525, dim: 0.0 },
  B: { x: 1308, y: 152, w: 528, h: 297, dim: 0.2 },
  C: { x: 920, y: 203, w: 916, h: 515, dim: 0.0 },
  D: { x: 1320, y: 148, w: 516, h: 290, dim: 0.2 },
};

interface SubtitleCue {
  startSec: number;
  endSec: number;
  speaker: "H" | "I";
  text: string;
}

const INTERVIEW_SUBTITLES: SubtitleCue[] = [
  {
    startSec: 0.4,
    endSec: 4.1,
    speaker: "I",
    text: "Hello Hiếu, cảm ơn bạn đã tham gia trả lời câu hỏi này của mình nha.",
  },
  {
    startSec: 4.2,
    endSec: 9.4,
    speaker: "I",
    text: "Hiếu có nhớ lần gần nhất mình bỏ lỡ một thông báo quan trọng ở trường là khi nào không?",
  },
  {
    startSec: 9.8,
    endSec: 13.9,
    speaker: "H",
    text: "Để mình nhớ xem nhé… mình mới quên ở kỳ trước luôn.",
  },
  {
    startSec: 14.0,
    endSec: 20.8,
    speaker: "H",
    text: "May mà hôm đó có lớp trưởng hỏi lại trong nhóm lớp, chứ không thì chắc mình cũng lỡ hạn nộp chứng chỉ MOS thật luôn.",
  },
  {
    startSec: 21.1,
    endSec: 25.1,
    speaker: "I",
    text: "Mình nhớ ở trường cũng có gửi thông báo về cái này mà?",
  },
  {
    startSec: 25.4,
    endSec: 30.8,
    speaker: "H",
    text: "Đúng là trường có gửi, nhưng lại ở web của trường — trong khi mình chỉ hay check trên Teams",
  },
  {
    startSec: 30.8,
    endSec: 35.8,
    speaker: "H",
    text: "với mấy nhóm chat lớp, chứ không hay check trên web trường.",
  },
  {
    startSec: 36.0,
    endSec: 41.8,
    speaker: "H",
    text: "Với cả bây giờ trường cũng có nhiều quy chế mới đổi nữa, nên lắm lúc mình cũng không nắm hết được thông tin.",
  },
  {
    startSec: 42.0,
    endSec: 46.8,
    speaker: "H",
    text: "Không chỉ mỗi mình quên lịch đâu, cũng có vài bạn trong lớp mình quên,",
  },
  {
    startSec: 46.8,
    endSec: 50.4,
    speaker: "H",
    text: "nên khi mình hỏi thì mọi người đều không rõ ấy.",
  },
];

const EDITORIAL_NOTES = [
  {
    code: "01",
    text: "Web trường ≠ Thói quen check Teams & nhóm lớp",
    startSec: 27.0,
  },
  {
    code: "02",
    text: "Nhiều quy chế mới thay đổi — khó nắm hết",
    startSec: 36.8,
  },
  {
    code: "03",
    text: "Nhiều bạn cùng lớp cũng quên — hỏi nhau đều không rõ",
    startSec: 42.8,
  },
] as const;

function lerpBox(a: BoxLayout, b: BoxLayout, t: number): BoxLayout {
  return {
    x: interpolate(t, [0, 1], [a.x, b.x]),
    y: interpolate(t, [0, 1], [a.y, b.y]),
    w: interpolate(t, [0, 1], [a.w, b.h === 0 ? a.w : b.w]),
    h: interpolate(t, [0, 1], [a.h, b.h]),
    dim: interpolate(t, [0, 1], [a.dim, b.dim]),
  };
}

interface WebcamTileProps {
  crop: CropRect;
  box: BoxLayout;
  innerZoom: number;
  active: boolean;
  name: string;
  role: string;
  timeSec: number;
  trimStartFrame: number;
}

const WebcamTile: React.FC<WebcamTileProps> = ({
  crop,
  box,
  innerZoom,
  active,
  name,
  role,
  timeSec,
  trimStartFrame,
}) => {
  // Cover-fit crop inside animated box -> never stretches, never exposes green border
  const scale = Math.max(box.w / crop.w, box.h / crop.h);
  const visibleW = box.w / scale;
  const visibleH = box.h / scale;
  const offsetX = crop.x + (crop.w - visibleW) / 2;
  const offsetY = crop.y + (crop.h - visibleH) / 2;

  const isCompact = box.w < 600;

  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        borderRadius: 6,
        overflow: "hidden",
        backgroundColor: "#0B1120",
        border: active
          ? "1.5px solid rgba(96, 165, 250, 0.72)"
          : "1.5px solid rgba(255, 255, 255, 0.14)",
        boxShadow: active
          ? "0 28px 70px rgba(0, 0, 0, 0.58), 0 0 0 1px rgba(59, 130, 246, 0.16)"
          : "0 18px 46px rgba(0, 0, 0, 0.45)",
      }}
    >
      {/* Cropped webcam stream with optional slow inner push-in */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${innerZoom})`,
          transformOrigin: "50% 42%",
        }}
      >
        <OffthreadVideo
          src={staticFile("raw/interview_raw.mp4")}
          startFrom={trimStartFrame}
          muted
          style={{
            position: "absolute",
            width: SOURCE_W * scale,
            height: SOURCE_H * scale,
            left: -offsetX * scale,
            top: -offsetY * scale,
            maxWidth: "none",
            maxHeight: "none",
          }}
        />
      </div>

      {/* Subtle dim overlay when listening */}
      {box.dim > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#050A18",
            opacity: box.dim * 1.15,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Subtle bottom gradient for nameplate readability */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: isCompact ? 68 : 92,
          background:
            "linear-gradient(180deg, rgba(7, 11, 22, 0) 0%, rgba(7, 11, 22, 0.82) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Minimalist Swiss nameplate + animated speaking waveform */}
      <div
        style={{
          position: "absolute",
          left: isCompact ? 14 : 20,
          right: isCompact ? 14 : 20,
          bottom: isCompact ? 12 : 16,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 3,
              height: isCompact ? 24 : 30,
              backgroundColor: active ? COLORS.vegaGold : "rgba(255,255,255,0.35)",
              borderRadius: 2,
            }}
          />
          <div>
            <div
              style={{
                fontSize: isCompact ? 13 : 16,
                fontWeight: 800,
                letterSpacing: "0.08em",
                color: "#FFFFFF",
                lineHeight: 1.15,
                textTransform: "uppercase",
              }}
            >
              {name}
            </div>
            <div
              style={{
                fontSize: isCompact ? 11.5 : 13.5,
                fontWeight: 500,
                color: "rgba(226, 232, 240, 0.86)",
                marginTop: 2,
              }}
            >
              {role}
            </div>
          </div>
        </div>

        {/* Crisp speaking indicator bars */}
        {active && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 3,
              height: 18,
              paddingBottom: 2,
            }}
          >
            {[0, 1, 2, 3].map((barIdx) => {
              const h =
                5 +
                11 *
                  Math.abs(
                    Math.sin(timeSec * (8.5 + barIdx * 1.9) + barIdx * 1.1)
                  );
              return (
                <div
                  key={barIdx}
                  style={{
                    width: 3,
                    height: h,
                    borderRadius: 2,
                    backgroundColor: COLORS.vegaGold,
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export const Act2_Interview: React.FC<Act2InterviewProps> = ({
  showSubtitles = ACT2_SHOW_SUBTITLES,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const timeSec = frame / fps;
  const trimStartFrame = Math.round(ACT2_INTERVIEW_TRIM.startSec * FPS);
  const trimEndFrame = Math.round(ACT2_INTERVIEW_TRIM.endSec * FPS);

  // Smooth 60fps transitions between the 4 camera focus states
  const ab = smoothStep(timeSec, 9.25, 9.95, EASE_IN_OUT);
  const bc = smoothStep(timeSec, 20.65, 21.35, EASE_IN_OUT);
  const cd = smoothStep(timeSec, 24.95, 25.65, EASE_IN_OUT);

  let hieuBox = lerpBox(HIEU_STATES.A, HIEU_STATES.B, ab);
  hieuBox = lerpBox(hieuBox, HIEU_STATES.C, bc);
  hieuBox = lerpBox(hieuBox, HIEU_STATES.D, cd);

  let interviewerBox = lerpBox(INTERVIEWER_STATES.A, INTERVIEWER_STATES.B, ab);
  interviewerBox = lerpBox(interviewerBox, INTERVIEWER_STATES.C, bc);
  interviewerBox = lerpBox(interviewerBox, INTERVIEWER_STATES.D, cd);

  // Gentle editorial push-in on Hiếu during his two story beats
  const hieuPushB = smoothStep(timeSec, 9.95, 20.65, EASE_IN_OUT) * 0.03 * (1 - bc);
  const hieuPushD = smoothStep(timeSec, 25.65, 50.55, EASE_IN_OUT) * 0.045 * cd;
  const hieuInnerZoom = 1.0 + hieuPushB + hieuPushD;

  const isHieuSpeaking =
    (timeSec >= 9.6 && timeSec < 21.0) || timeSec >= 25.3;

  // Editorial callout card under PiP in State B (14.5s -> 20.8s)
  const mosIn = smoothStep(timeSec, 14.3, 14.9, EASE_OUT_QUINT);
  const mosOut = 1 - smoothStep(timeSec, 20.5, 20.95, EASE_IN_OUT);
  const mosOpacity = mosIn * mosOut;

  // REC dot pulse & running timecode
  const recBlink = 0.65 + 0.35 * Math.sin(timeSec * 5.8);
  const tcSec = Math.floor(timeSec).toString().padStart(2, "0");
  const tcFrames = Math.floor((timeSec % 1) * 60)
    .toString()
    .padStart(2, "0");

  // Active subtitle cue
  const activeCue = showSubtitles
    ? INTERVIEW_SUBTITLES.find((c) => timeSec >= c.startSec && timeSec < c.endSec)
    : undefined;

  return (
    <AbsoluteFill
      style={{
        fontFamily,
        backgroundColor: "#070B16",
        backgroundImage:
          "radial-gradient(ellipse 70% 60% at 24% 28%, rgba(30, 58, 138, 0.24) 0%, transparent 65%), linear-gradient(155deg, #070B16 0%, #0C1428 58%, #0F172A 100%)",
        overflow: "hidden",
        color: "#FFFFFF",
      }}
    >
      {/* Single clean audio stream from interview_raw.mp4 with soft 0.3s end fade */}
      <Audio
        src={staticFile("raw/interview_raw.mp4")}
        startFrom={trimStartFrame}
        endAt={trimEndFrame}
        volume={(f) => {
          const fadeIn = interpolate(f, [0, Math.round(fps * 0.2)], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const fadeOut = interpolate(
            f,
            [durationInFrames - Math.round(fps * 0.3), durationInFrames],
            [1, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          return Math.min(fadeIn, fadeOut);
        }}
      />

      {/* Subtle architectural 1px grid backdrop (4.5% opacity) */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
          backgroundSize: "96px 96px",
        }}
      />

      {/* Top documentary header bar */}
      <div
        style={{
          position: "absolute",
          top: 32,
          left: LAYOUT.safeX,
          right: LAYOUT.safeX,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 20,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontSize: 13.5,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          <div
            style={{
              width: 11,
              height: 11,
              borderRadius: 99,
              backgroundColor: "#EF4444",
              boxShadow: "0 0 12px rgba(239, 68, 68, 0.85)",
              opacity: recBlink,
            }}
          />
          <span style={{ color: "#FFFFFF" }}>REC</span>
          <span
            style={{
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              fontWeight: 600,
              color: "rgba(226, 232, 240, 0.72)",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            00:{tcSec}:{tcFrames}
          </span>
        </div>

        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "rgba(226, 232, 240, 0.72)",
            textTransform: "uppercase",
          }}
        >
          PHỎNG VẤN THỰC TẾ · ĐH KINH TẾ QUỐC DÂN
        </div>
      </div>

      {/* Top hairline rule */}
      <div
        style={{
          position: "absolute",
          top: 62,
          left: LAYOUT.safeX,
          right: LAYOUT.safeX,
          height: 1,
          backgroundColor: "rgba(255, 255, 255, 0.14)",
          zIndex: 20,
        }}
      />

      {/* Two live cropped webcam tiles */}
      <WebcamTile
        crop={HIEU_CROP}
        box={hieuBox}
        innerZoom={hieuInnerZoom}
        active={isHieuSpeaking}
        name="HIẾU"
        role="Sinh viên NEU"
        timeSec={timeSec}
        trimStartFrame={trimStartFrame}
      />

      <WebcamTile
        crop={INTERVIEWER_CROP}
        box={interviewerBox}
        innerZoom={1.0}
        active={!isHieuSpeaking}
        name="ĐẠI DIỆN NHÓM TOUCHGRASS"
        role="Phỏng vấn"
        timeSec={timeSec}
        trimStartFrame={trimStartFrame}
      />

      {/* State B Swiss editorial callout card under PiP (MOS deadline) */}
      {mosOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 1308,
            top: 484,
            width: 528,
            padding: "24px 26px",
            borderLeft: `3px solid ${COLORS.vegaGold}`,
            backgroundColor: "rgba(15, 23, 42, 0.62)",
            borderTop: "1px solid rgba(255,255,255,0.08)",
            borderRight: "1px solid rgba(255,255,255,0.08)",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "0 4px 4px 0",
            opacity: mosOpacity,
            transform: `translate3d(0, ${(1 - mosIn) * 14}px, 0)`,
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: "0.14em",
              color: COLORS.vegaGold,
              textTransform: "uppercase",
              marginBottom: 10,
            }}
          >
            GHI NHẬN THỰC TẾ
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "#F8FAFC",
              lineHeight: 1.45,
            }}
          >
            “Suýt lỡ hạn nộp chứng chỉ MOS kỳ trước — chỉ kịp biết nhờ lớp trưởng
            nhắc lại trong nhóm lớp.”
          </div>
        </div>
      )}

      {/* State D 3 sequential Swiss editorial notes under PiP */}
      {timeSec >= 26.5 && (
        <div
          style={{
            position: "absolute",
            left: 1320,
            top: 468,
            width: 516,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          {EDITORIAL_NOTES.map((note) => {
            const p = smoothStep(
              timeSec,
              note.startSec,
              note.startSec + 0.52,
              EASE_OUT_QUINT
            );
            if (p <= 0.01) return null;

            return (
              <div
                key={note.code}
                style={{
                  padding: "16px 20px",
                  borderLeft: `3px solid ${COLORS.vegaGold}`,
                  backgroundColor: "rgba(15, 23, 42, 0.64)",
                  borderTop: "1px solid rgba(255,255,255,0.08)",
                  borderRight: "1px solid rgba(255,255,255,0.08)",
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "0 4px 4px 0",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 14,
                  opacity: p,
                  transform: `translate3d(0, ${(1 - p) * 14}px, 0)`,
                }}
              >
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 800,
                    color: COLORS.vegaGold,
                    fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                    paddingTop: 3,
                    flexShrink: 0,
                  }}
                >
                  {note.code}
                </span>
                <span
                  style={{
                    fontSize: 18,
                    fontWeight: 600,
                    color: "#F1F5F9",
                    lineHeight: 1.4,
                  }}
                >
                  {note.text}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Toggleable minimalist subtitle bar at bottom */}
      {showSubtitles && activeCue && (
        <div
          style={{
            position: "absolute",
            left: LAYOUT.safeX,
            right: LAYOUT.safeX,
            bottom: 36,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 30,
          }}
        >
          <div
            style={{
              maxWidth: 1380,
              padding: "10px 24px",
              borderRadius: 6,
              backgroundColor: "rgba(5, 9, 20, 0.78)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              fontSize: 25,
              fontWeight: 600,
              lineHeight: 1.42,
              textAlign: "center",
              color: "#F8FAFC",
              letterSpacing: "-0.005em",
            }}
          >
            <span
              style={{
                color: activeCue.speaker === "H" ? COLORS.vegaGold : "#93C5FD",
                fontWeight: 800,
                fontSize: 14,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                marginRight: 12,
                verticalAlign: "middle",
              }}
            >
              {activeCue.speaker === "H" ? "Hiếu" : "TouchGrass"}
            </span>
            {activeCue.text}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

