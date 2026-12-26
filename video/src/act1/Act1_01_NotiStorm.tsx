import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../../config/theme";
import { EASE_IN_OUT, EASE_OUT_QUINT, smoothStep, SPRING } from "../utils/motion";

export const ACT1_01_DURATION_FRAMES = 252; // 4.2s @ 60fps

// Generic notification copy — ZERO real brand logos, ZERO personal names/phone numbers
const NOTI_ITEMS = [
  { tag: "Nhóm lớp", title: "99+ tin nhắn chưa đọc", sub: "Mọi người đang hỏi lịch thi tuần tới", accent: "#3B82F6", time: "vừa xong" },
  { tag: "Tài liệu học", title: "Giảng viên vừa tải lên 3 tệp", sub: "Slide chương 4 & bài tập thảo luận", accent: "#6366F1", time: "1 phút" },
  { tag: "Hạn nộp bài", title: "Bài tập lớn số 3 · Còn 2 giờ", sub: "Hệ thống đóng cổng lúc 23:59 hôm nay", accent: "#EF4444", time: "2 phút" },
  { tag: "Tài chính", title: "Thông báo đóng học phí kỳ này", sub: "Kiểm tra số tiền trước hạn cuối tuần", accent: "#F59E0B", time: "3 phút" },
  { tag: "Cổng đào tạo", title: "Mở đăng ký tín chỉ đợt 2", sub: "Ưu tiên sinh viên năm 3 trở lên", accent: "#0EA5E9", time: "4 phút" },
  { tag: "Hoạt động Đoàn", title: "Mở điểm danh sự kiện cộng điểm", sub: "Số lượng đăng ký còn lại có hạn", accent: "#EC4899", time: "5 phút" },
  { tag: "Hộp thư trường", title: "Thay đổi phòng thi học kỳ", sub: "Vui lòng kiểm tra lại ca thi mới", accent: "#10B981", time: "6 phút" },
  { tag: "Học bổng", title: "Hạn nộp hồ sơ đóng ngày mai", sub: "Cần bảng điểm có xác nhận phòng ban", accent: "#F97316", time: "8 phút" },
  { tag: "Lớp Vi mô", title: "Dời lịch thi giữa kỳ sang 12/01", sub: "Thay thế thông báo cũ ngày 15/01", accent: "#EF4444", time: "9 phút" },
  { tag: "Tài liệu nhóm", title: "7 bình luận chưa xem", sub: "Phân công thuyết trình thứ Sáu", accent: "#8B5CF6", time: "11 phút" },
  { tag: "Chuẩn đầu ra", title: "Sắp hết hạn nộp chứng chỉ", sub: "Ngoại ngữ & tin học đợt xét tới", accent: "#DC2626", time: "14 phút" },
  { tag: "Khảo sát", title: "Đánh giá học phần bắt buộc", sub: "Hoàn thành trước khi xem điểm thi", accent: "#14B8A6", time: "16 phút" },
] as const;

interface StormCard {
  x: number;
  y: number;
  w: number;
  rot: number;
  spawnSec: number;
  dark: boolean;
  itemIdx: number;
}

// Deterministic pseudo-random helper so every render is 100% reproducible
const rand = (seed: number): number => {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};

// 36 grid-jittered + edge-to-edge cards covering 1920x1080 with zero black gaps by ~3.85s
const STORM_CARDS: StormCard[] = (() => {
  const cards: StormCard[] = [];
  const cols = 6;
  const rows = 6;
  const order: Array<[number, number]> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      order.push([c, r]);
    }
  }
  // Shuffle deterministically so storm fills organically from center outward
  order.sort((a, b) => {
    const da = Math.hypot(a[0] - 2.5, a[1] - 2.5) + (rand(a[0] * 7 + a[1] * 13) - 0.5) * 1.8;
    const db = Math.hypot(b[0] - 2.5, b[1] - 2.5) + (rand(b[0] * 7 + b[1] * 13) - 0.5) * 1.8;
    return da - db;
  });

  // Exponentially accelerating spawn curve: starts at 1.0s (dt ~ 0.19s), peaks by 3.62s (dt ~ 0.03s)
  let t = 1.0;
  for (let i = 0; i < order.length; i++) {
    const [c, r] = order[i];
    const progress = i / (order.length - 1);
    const cellW = 1920 / cols;
    const cellH = 1080 / rows;
    const w = 440 + Math.round(rand(i * 3.1 + 1) * 140);
    const cx = (c + 0.5) * cellW + (rand(i * 5.7 + 2) - 0.5) * 90;
    const cy = (r + 0.5) * cellH + (rand(i * 9.3 + 4) - 0.5) * 60;
    const rot = (rand(i * 4.3 + 9) - 0.5) * 7.5; // -3.75deg .. +3.75deg

    cards.push({
      x: cx - w / 2,
      y: cy - 72,
      w,
      rot,
      spawnSec: t,
      dark: i % 3 === 1,
      itemIdx: i % NOTI_ITEMS.length,
    });

    const dt = 0.175 * Math.pow(1 - progress, 1.55) + 0.022;
    t += dt;
  }
  return cards;
})();

// Dense sealer cards guaranteeing 100% edge-to-edge coverage with ZERO black gaps
const SEALER_CARDS: StormCard[] = [
  { x: -40, y: -30, w: 540, rot: -2.2, spawnSec: 3.08, dark: false, itemIdx: 2 },
  { x: 460, y: -25, w: 560, rot: 1.6, spawnSec: 3.14, dark: true, itemIdx: 5 },
  { x: 960, y: -30, w: 560, rot: -1.4, spawnSec: 3.2, dark: false, itemIdx: 7 },
  { x: 1450, y: -25, w: 540, rot: 2.0, spawnSec: 3.25, dark: true, itemIdx: 4 },
  { x: -30, y: 150, w: 560, rot: 1.8, spawnSec: 3.3, dark: true, itemIdx: 11 },
  { x: 440, y: 130, w: 580, rot: -1.9, spawnSec: 3.34, dark: false, itemIdx: 9 },
  { x: 980, y: 150, w: 560, rot: 1.3, spawnSec: 3.38, dark: false, itemIdx: 3 },
  { x: 1430, y: 170, w: 540, rot: -2.1, spawnSec: 3.42, dark: true, itemIdx: 6 },
  { x: -40, y: 360, w: 560, rot: -1.7, spawnSec: 3.46, dark: false, itemIdx: 0 },
  { x: -35, y: 580, w: 560, rot: 2.1, spawnSec: 3.5, dark: true, itemIdx: 4 },
  { x: -35, y: 920, w: 540, rot: 1.8, spawnSec: 3.54, dark: true, itemIdx: 6 },
  { x: 480, y: 930, w: 580, rot: -1.5, spawnSec: 3.58, dark: false, itemIdx: 1 },
  { x: 960, y: 920, w: 560, rot: 1.6, spawnSec: 3.61, dark: true, itemIdx: 8 },
  { x: 1430, y: 925, w: 540, rot: -2.2, spawnSec: 3.64, dark: false, itemIdx: 1 },
  { x: 410, y: 265, w: 560, rot: -2.6, spawnSec: 3.67, dark: false, itemIdx: 0 },
  { x: 990, y: 585, w: 560, rot: 2.5, spawnSec: 3.7, dark: true, itemIdx: 2 },
  { x: 640, y: 420, w: 620, rot: -1.5, spawnSec: 3.73, dark: false, itemIdx: 8 },
  { x: 260, y: 690, w: 560, rot: 2.0, spawnSec: 3.76, dark: false, itemIdx: 3 },
  { x: 1120, y: 240, w: 560, rot: -1.8, spawnSec: 3.79, dark: true, itemIdx: 10 },
];

const ALL_STORM_CARDS = [...STORM_CARDS, ...SEALER_CARDS];

// Minimal monochrome geometric badge (no brand logo)
const GenericBadge: React.FC<{ accent: string; dark: boolean }> = ({ accent, dark }) => (
  <div
    style={{
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: accent,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }}
  >
    <div
      style={{
        width: 14,
        height: 14,
        borderRadius: 99,
        backgroundColor: dark ? "rgba(255,255,255,0.92)" : "#FFFFFF",
      }}
    />
  </div>
);

export const Act1_01_NotiStorm: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  // Hero single notification (0:00 -> 1.0s calm before storm)
  const heroEnter = spring({
    frame: frame - Math.round(fps * 0.08),
    fps,
    config: SPRING.uiPop,
  });

  // Escalating micro-shake from 2.6s to 4.2s as overload peaks
  const shakeIntensity = smoothStep(timeSec, 2.6, 4.1, EASE_IN_OUT) * 5.2;
  const shakeX = Math.sin(timeSec * 52) * shakeIntensity;
  const shakeY = Math.cos(timeSec * 61) * shakeIntensity * 0.72;

  // Red/blue edge light pulse in the final 0.55s bridging into dark-room laptop shot
  const edgePulse = smoothStep(timeSec, 3.65, 4.18, EASE_IN_OUT);
  const redBlueOsc = 0.5 + 0.5 * Math.sin(timeSec * 26);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000000",
        fontFamily,
        overflow: "hidden",
      }}
    >
      <Audio src={staticFile("audio/act1_01_noti_storm.wav")} />
      <AbsoluteFill
        style={{
          transform: `translate3d(${shakeX}px, ${shakeY}px, 0)`,
        }}
      >
        {/* 0:00–0:01 Single crisp notification dead center */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 620,
            marginLeft: -310,
            marginTop: -62,
            backgroundColor: "rgba(255, 255, 255, 0.96)",
            borderRadius: 24,
            padding: "24px 30px",
            boxShadow: "0 24px 64px rgba(0, 0, 0, 0.65)",
            display: "flex",
            alignItems: "center",
            gap: 20,
            opacity: Math.min(1, heroEnter * 1.4),
            transform: `scale(${interpolate(heroEnter, [0, 1], [0.84, 1.0])})`,
            zIndex: 2,
          }}
        >
          <GenericBadge accent="#EF4444" dark={false} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 4,
              }}
            >
              <span
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: "#64748B",
                  letterSpacing: "0.02em",
                  textTransform: "uppercase",
                }}
              >
                Thông báo học vụ
              </span>
              <span style={{ fontSize: 14, color: "#94A3B8" }}>Vừa xong</span>
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 800,
                color: "#0F172A",
                letterSpacing: "-0.02em",
                lineHeight: 1.25,
              }}
            >
              Lịch thi vừa được cập nhật
            </div>
          </div>
        </div>

        {/* 0:01–0:04 Accelerating avalanche filling 100% of frame */}
        {ALL_STORM_CARDS.map((card, idx) => {
          const spawnFrame = Math.round(card.spawnSec * fps);
          if (frame < spawnFrame) return null;

          const s = spring({
            frame: frame - spawnFrame,
            fps,
            config: { mass: 0.55, damping: 14, stiffness: 280 },
          });
          const item = NOTI_ITEMS[card.itemIdx];
          const opacity = smoothStep(
            frame,
            spawnFrame,
            spawnFrame + Math.round(fps * 0.1),
            EASE_OUT_QUINT
          );

          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: card.x,
                top: card.y,
                width: card.w,
                borderRadius: 20,
                padding: "20px 22px",
                backgroundColor: card.dark ? "#111827" : "#FFFFFF",
                border: card.dark
                  ? "1.5px solid rgba(255,255,255,0.16)"
                  : "1.5px solid rgba(15,23,42,0.1)",
                boxShadow: card.dark
                  ? "0 20px 44px rgba(0, 0, 0, 0.72)"
                  : "0 20px 44px rgba(0, 0, 0, 0.45)",
                display: "flex",
                alignItems: "center",
                gap: 16,
                opacity,
                transform: `rotate(${card.rot}deg) scale(${interpolate(
                  s,
                  [0, 1],
                  [0.72, 1.0]
                )})`,
                transformOrigin: "center center",
                zIndex: 10 + idx,
              }}
            >
              <GenericBadge accent={item.accent} dark={card.dark} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 3,
                  }}
                >
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      letterSpacing: "0.04em",
                      textTransform: "uppercase",
                      color: card.dark ? "#94A3B8" : "#64748B",
                    }}
                  >
                    {item.tag}
                  </span>
                  <span
                    style={{
                      fontSize: 12.5,
                      color: card.dark ? "#64748B" : "#94A3B8",
                    }}
                  >
                    {item.time}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 21,
                    fontWeight: 800,
                    color: card.dark ? "#F8FAFC" : "#0F172A",
                    letterSpacing: "-0.015em",
                    lineHeight: 1.24,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {item.title}
                </div>
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 500,
                    color: card.dark ? "#CBD5E1" : "#475569",
                    marginTop: 2,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {item.sub}
                </div>
              </div>
            </div>
          );
        })}
      </AbsoluteFill>

      {/* Final 0.5s peripheral red/blue overload glow bridging into dark laptop shot */}
      {edgePulse > 0.01 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            opacity: edgePulse * 0.58,
            boxShadow: `inset 120px 0 180px rgba(239, 68, 68, ${(
              0.35 +
              0.65 * redBlueOsc
            ).toFixed(2)}), inset -120px 0 180px rgba(59, 130, 246, ${(
              0.35 +
              0.65 * (1 - redBlueOsc)
            ).toFixed(2)})`,
            zIndex: 100,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

