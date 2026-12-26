import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "../../config/theme";
import { EASE_OUT_QUINT, smoothStep, SPRING } from "../utils/motion";

export const ACT1_02_DURATION_FRAMES = 240; // 4.0s @ 60fps (2s hero + 2s trim handle)

export type OverlayMode = "alpha" | "green" | "preview";

interface Act1LaptopOverlayProps {
  mode?: OverlayMode;
}

interface FloatingWindow {
  x: number;
  y: number;
  w: number;
  tag: string;
  title: string;
  accent: string;
  spawnSec: number;
  rot: number;
}

// Strictly leaves center safe zone (x: 560..1360, y: 200..880) EMPTY for actor + laptop
const PERIPHERAL_WINDOWS: FloatingWindow[] = [
  // Left column
  { x: 52, y: 84, w: 410, tag: "Nhóm lớp", title: "99+ tin nhắn chưa đọc", accent: "#3B82F6", spawnSec: 0.08, rot: -2.5 },
  { x: 88, y: 256, w: 420, tag: "Hạn nộp bài", title: "Bài tập 3 · Hết hạn 23:59", accent: "#EF4444", spawnSec: 0.24, rot: 1.8 },
  { x: 42, y: 432, w: 440, tag: "Cổng đào tạo", title: "Thay đổi ca thi học kỳ", accent: "#F97316", spawnSec: 0.42, rot: -1.6 },
  { x: 96, y: 610, w: 410, tag: "Tài liệu mới", title: "Giảng viên đăng 3 tệp slide", accent: "#6366F1", spawnSec: 0.6, rot: 2.2 },
  { x: 58, y: 786, w: 430, tag: "Học phí", title: "Nhắc hạn đóng học phí kỳ này", accent: "#F59E0B", spawnSec: 0.78, rot: -2.0 },
  { x: 184, y: 920, w: 340, tag: "Điểm Đoàn", title: "Mở điểm danh sự kiện", accent: "#EC4899", spawnSec: 1.15, rot: 1.4 },

  // Right column
  { x: 1456, y: 76, w: 410, tag: "Lớp Vi mô", title: "Dời lịch thi sang 12/01", accent: "#EF4444", spawnSec: 0.16, rot: 2.3 },
  { x: 1408, y: 248, w: 448, tag: "Chuẩn đầu ra", title: "Sắp hết hạn nộp chứng chỉ", accent: "#DC2626", spawnSec: 0.34, rot: -1.9 },
  { x: 1444, y: 424, w: 424, tag: "Hộp thư", title: "4 thông báo mới chưa đọc", accent: "#10B981", spawnSec: 0.52, rot: 1.5 },
  { x: 1398, y: 602, w: 460, tag: "Tài liệu nhóm", title: "7 bình luận chưa phản hồi", accent: "#8B5CF6", spawnSec: 0.7, rot: -2.1 },
  { x: 1440, y: 780, w: 428, tag: "Khảo sát", title: "Đánh giá học phần bắt buộc", accent: "#14B8A6", spawnSec: 0.9, rot: 1.8 },
  { x: 1392, y: 924, w: 356, tag: "Đăng ký môn", title: "Mở bổ sung tín chỉ đợt 2", accent: "#0EA5E9", spawnSec: 1.25, rot: -1.2 },

  // Top edge (above y=200)
  { x: 560, y: 34, w: 370, tag: "Học bổng", title: "Đóng đơn xét ngày mai", accent: "#F97316", spawnSec: 0.98, rot: -1.2 },
  { x: 990, y: 36, w: 360, tag: "Thư viện", title: "Sách sắp đến hạn trả", accent: "#64748B", spawnSec: 1.08, rot: 1.4 },

  // Bottom edge (below y=880)
  { x: 575, y: 928, w: 370, tag: "SHCD", title: "Cập nhật lịch sinh hoạt", accent: "#EF4444", spawnSec: 1.38, rot: 1.0 },
  { x: 985, y: 924, w: 375, tag: "Cảnh báo", title: "Chưa hoàn tất hồ sơ BHYT", accent: "#DC2626", spawnSec: 1.5, rot: -1.1 },
];

export const Act1_02_LaptopOverlay: React.FC<Act1LaptopOverlayProps> = ({
  mode = "preview",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const timeSec = frame / fps;

  // Clean hard cut at final 6 frames for sudden silence at 0:06
  if (frame >= durationInFrames - 6) {
    return (
      <AbsoluteFill
        style={{
          backgroundColor:
            mode === "green"
              ? "#00B140"
              : mode === "preview"
              ? "#0A0F1E"
              : "transparent",
        }}
      />
    );
  }

  const isGreen = mode === "green";
  const bg = isGreen
    ? "#00B140"
    : mode === "preview"
    ? "#0A0F1E"
    : "transparent";

  const flicker = 0.5 + 0.5 * Math.sin(timeSec * 16);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Peripheral red/blue ambient glow ONLY in alpha/preview so chroma key stays 100% pure */}
      {!isGreen && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            boxShadow: `inset 180px 0 220px rgba(239, 68, 68, ${(0.18 + 0.16 * flicker).toFixed(
              2
            )}), inset -180px 0 220px rgba(59, 130, 246, ${(
              0.18 +
              0.16 * (1 - flicker)
            ).toFixed(2)})`,
          }}
        />
      )}

      {/* Preview-only safe zone guide for actor face & laptop */}
      {mode === "preview" && (
        <div
          style={{
            position: "absolute",
            left: 560,
            top: 200,
            width: 800,
            height: 680,
            border: "2px dashed rgba(148, 163, 184, 0.45)",
            borderRadius: 20,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            color: "#94A3B8",
            textAlign: "center",
            padding: 32,
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: "0.14em" }}>
            VÙNG AN TOÀN TRUNG TÂM
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#E2E8F0" }}>
            Mặt sinh viên & Laptop
          </div>
          <div style={{ fontSize: 17, color: "#64748B", maxWidth: 480 }}>
            Không có thông báo nào che vùng này. Bản <strong>_Green</strong> dùng phông
            xanh #00B140 cho CapCut/Premiere; bản <strong>_Alpha</strong> xuất nền trong
            suốt.
          </div>
        </div>
      )}

      {/* 16 crisp opaque pop-up notification windows framing the actor */}
      {PERIPHERAL_WINDOWS.map((win, idx) => {
        const spawnFrame = Math.round(win.spawnSec * fps);
        if (frame < spawnFrame) return null;

        const s = spring({
          frame: frame - spawnFrame,
          fps,
          config: SPRING.uiPop,
        });
        const opacity = smoothStep(
          frame,
          spawnFrame,
          spawnFrame + Math.round(fps * 0.14),
          EASE_OUT_QUINT
        );
        const floatY = Math.sin(timeSec * 2.4 + idx * 1.3) * 5;

        return (
          <div
            key={win.title + idx}
            style={{
              position: "absolute",
              left: win.x,
              top: win.y,
              width: win.w,
              borderRadius: 18,
              padding: "16px 20px",
              // Solid opaque dark window so chroma key never eats into the card
              backgroundColor: "#0F172A",
              border: `1.5px solid ${win.accent}`,
              boxShadow: isGreen
                ? "none"
                : `0 16px 38px rgba(0, 0, 0, 0.55), 0 0 18px ${win.accent}33`,
              display: "flex",
              alignItems: "center",
              gap: 14,
              opacity,
              transform: `translate3d(0, ${floatY}px, 0) rotate(${win.rot}deg) scale(${interpolate(
                s,
                [0, 1],
                [0.78, 1.0]
              )})`,
            }}
          >
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: 99,
                backgroundColor: win.accent,
                flexShrink: 0,
              }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#94A3B8",
                  marginBottom: 2,
                }}
              >
                {win.tag}
              </div>
              <div
                style={{
                  fontSize: 19,
                  fontWeight: 700,
                  color: "#F8FAFC",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {win.title}
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
