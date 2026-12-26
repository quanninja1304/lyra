import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../config/theme";
import { ACT1_COMPLETE_SEGMENTS, FPS } from "../../config/timeline";
import { EASE_IN_OUT, EASE_OUT_QUINT, smoothStep, SPRING } from "../utils/motion";
import { Act1_01_NotiStorm } from "./Act1_01_NotiStorm";
import { Act1_03_RedLinesToRec } from "./Act1_03_RedLinesToRec";

interface FloatingWallCard {
  x: number;
  y: number;
  w: number;
  tag: string;
  title: string;
  accent: string;
  spawnSec: number;
  rot: number;
}

// Strictly restricted to upper wall strip (y <= 165) and far-left edge (x <= 390)
// Leaves BOTH the actor (x: 20%..58%) and the real laptop screen (x: 72%..100%) unobstructed.
const WALL_POPUPS: FloatingWallCard[] = [
  { x: 32, y: 34, w: 360, tag: "Nhóm lớp", title: "99+ tin nhắn chưa đọc", accent: "#3B82F6", spawnSec: 0.08, rot: -2.0 },
  { x: 430, y: 26, w: 375, tag: "Hạn nộp bài", title: "Bài tập 3 · Hết hạn 23:59", accent: "#EF4444", spawnSec: 0.24, rot: 1.5 },
  { x: 845, y: 30, w: 390, tag: "Cổng đào tạo", title: "Thay đổi ca thi học kỳ", accent: "#F97316", spawnSec: 0.42, rot: -1.4 },
  { x: 1270, y: 28, w: 380, tag: "Chuẩn đầu ra", title: "Sắp hết hạn chứng chỉ MOS", accent: "#DC2626", spawnSec: 0.62, rot: 1.8 },
  { x: 26, y: 204, w: 332, tag: "Học phí", title: "Nhắc hạn đóng học phí", accent: "#F59E0B", spawnSec: 0.82, rot: 1.6 },
  { x: 36, y: 376, w: 326, tag: "Tài liệu mới", title: "3 tệp slide trên Teams", accent: "#6366F1", spawnSec: 1.04, rot: -1.8 },
  { x: 28, y: 552, w: 330, tag: "Điểm Đoàn", title: "Mở điểm danh sự kiện", accent: "#EC4899", spawnSec: 1.24, rot: 1.3 },
];

const LaptopOverloadShot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const timeSec = frame / fps;

  // Smooth dolly-in toward head/eyes as student grabs head in overwhelm
  const dolly = smoothStep(frame, 0, durationInFrames - 1, EASE_IN_OUT);
  const scale = interpolate(dolly, [0, 1], [1.04, 1.34]);

  // Subtle handheld overload tremor in final 0.75s
  const tremorAmt = smoothStep(timeSec, 1.45, 2.25, EASE_IN_OUT) * 3.8;
  const tremorX = Math.sin(timeSec * 56) * tremorAmt;
  const tremorY = Math.cos(timeSec * 63) * tremorAmt * 0.7;

  // Red/blue edge flicker matching overload climax
  const flickerOpacity = smoothStep(timeSec, 0.2, 2.2, EASE_IN_OUT) * 0.48;
  const redOsc = 0.5 + 0.5 * Math.sin(timeSec * 22);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", fontFamily, overflow: "hidden" }}>
      <Audio src={staticFile("audio/act1_02_overload_peak.wav")} />

      {/* Live-action footage starting at 4.15s (student leaning in & grabbing head) */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${tremorX}px, ${tremorY}px, 0) scale(${scale})`,
          transformOrigin: "44% 38%",
          filter: "contrast(1.08) saturate(0.92)",
        }}
      >
        <OffthreadVideo
          src={staticFile("raw/noti_storm_1080p.mp4")}
          startFrom={Math.round(4.15 * FPS)}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </AbsoluteFill>

      {/* Dark edge vignette keeping actor & laptop screen crisp */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 68% 68% at 52% 48%, rgba(0,0,0,0) 38%, rgba(0,0,0,0.68) 100%)",
        }}
      />

      {/* Red/blue peripheral overload flicker */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: flickerOpacity,
          boxShadow: `inset 130px 0 180px rgba(239,68,68,${(0.35 + 0.65 * redOsc).toFixed(2)}), inset -130px 0 180px rgba(59,130,246,${(0.35 + 0.65 * (1 - redOsc)).toFixed(2)})`,
        }}
      />

      {/* Peripheral floating notification cards on empty upper wall / left edge */}
      {WALL_POPUPS.map((card, idx) => {
        const spawnFrame = Math.round(card.spawnSec * fps);
        if (frame < spawnFrame) return null;
        const pop = spring({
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
        const bob = Math.sin(timeSec * 3.1 + idx * 1.4) * 3;

        return (
          <div
            key={card.title}
            style={{
              position: "absolute",
              left: card.x,
              top: card.y,
              width: card.w,
              borderRadius: 16,
              padding: "13px 16px",
              backgroundColor: "rgba(15, 23, 42, 0.88)",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              boxShadow: "0 16px 36px rgba(0, 0, 0, 0.55)",
              display: "flex",
              alignItems: "center",
              gap: 12,
              opacity,
              transform: `translate3d(0, ${bob}px, 0) rotate(${card.rot}deg) scale(${interpolate(
                pop,
                [0, 1],
                [0.82, 1.0]
              )})`,
              transformOrigin: "center center",
              backdropFilter: "blur(6px)",
            }}
          >
            <div
              style={{
                width: 10,
                height: 36,
                borderRadius: 99,
                backgroundColor: card.accent,
                flexShrink: 0,
              }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#94A3B8",
                  marginBottom: 2,
                }}
              >
                {card.tag}
              </div>
              <div
                style={{
                  fontSize: 16.5,
                  fontWeight: 700,
                  color: "#F8FAFC",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {card.title}
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const Act1_Complete: React.FC = () => {
  const { stormFrames, laptopFrames, redLinesFrames } = ACT1_COMPLETE_SEGMENTS;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <Sequence from={0} durationInFrames={stormFrames}>
        <Act1_01_NotiStorm />
      </Sequence>

      <Sequence from={stormFrames} durationInFrames={laptopFrames}>
        <LaptopOverloadShot />
      </Sequence>

      <Sequence from={stormFrames + laptopFrames} durationInFrames={redLinesFrames}>
        <Act1_03_RedLinesToRec
          mode="alpha"
          withAudio
          hudLabel="4K · 60FPS · STUDENT INTERVIEW"
        />
      </Sequence>
    </AbsoluteFill>
  );
};

