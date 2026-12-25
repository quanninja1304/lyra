import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../../config/theme";
import { EASE_OUT_QUINT, SPRING } from "../utils/motion";

interface LyraConstellationProps {
  size?: number;
  startFrame?: number;
  drawDuration?: number;
  color?: string;
  vegaColor?: string;
  glow?: boolean;
}

// Lyra (Thiên Cầm) constellation inspired by Proposal_Lyra.pdf cover
const STARS = [
  { id: "vega", x: 168, y: 34, r: 10.5, isVega: true },
  { id: "eps", x: 120, y: 18, r: 4.5, isVega: false },
  { id: "zeta", x: 106, y: 66, r: 5.5, isVega: false },
  { id: "delta", x: 46, y: 92, r: 5.0, isVega: false },
  { id: "beta", x: 76, y: 156, r: 6.5, isVega: false },
  { id: "gamma", x: 24, y: 178, r: 5.5, isVega: false },
] as const;

const EDGES: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [0, 2],
  [2, 3],
  [2, 4],
  [3, 5],
  [4, 5],
];

export const LyraConstellation: React.FC<LyraConstellationProps> = ({
  size = 220,
  startFrame = 0,
  drawDuration,
  color = "#FFFFFF",
  vegaColor = COLORS.vegaGold,
  glow = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedDraw = drawDuration ?? Math.round(fps * 1.05);
  const localFrame = Math.max(0, frame - startFrame);
  const timeSec = localFrame / Math.max(1, fps);
  const pulse = glow ? 1 + 0.1 * Math.sin(timeSec * 2.1) : 1;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      style={{ overflow: "visible" }}
    >
      <defs>
        <radialGradient id="lyraVegaGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={vegaColor} stopOpacity="0.95" />
          <stop offset="38%" stopColor={vegaColor} stopOpacity="0.38" />
          <stop offset="100%" stopColor={vegaColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Constellation edges */}
      {EDGES.map(([fromIdx, toIdx], idx) => {
        const a = STARS[fromIdx];
        const b = STARS[toIdx];
        const length = Math.hypot(b.x - a.x, b.y - a.y);
        const edgeStart = idx * (resolvedDraw / (EDGES.length + 2));
        const edgeProgress =
          resolvedDraw <= 1
            ? 1
            : interpolate(
                localFrame,
                [edgeStart, edgeStart + resolvedDraw * 0.48],
                [0, 1],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: EASE_OUT_QUINT,
                }
              );

        return (
          <line
            key={`${fromIdx}-${toIdx}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={color}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeOpacity={0.78}
            strokeDasharray={length}
            strokeDashoffset={length * (1 - edgeProgress)}
          />
        );
      })}

      {/* Vega soft halo */}
      {glow && (
        <circle
          cx={STARS[0].x}
          cy={STARS[0].y}
          r={38 * pulse}
          fill="url(#lyraVegaGlow)"
          opacity={interpolate(
            localFrame,
            [0, Math.round(fps * 0.6)],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASE_OUT_QUINT,
            }
          )}
        />
      )}

      {/* Stars */}
      {STARS.map((star, idx) => {
        const starDelay = resolvedDraw <= 1 ? 0 : idx * Math.round(fps * 0.08);
        const scale =
          resolvedDraw <= 1
            ? 1
            : spring({
                frame: localFrame - starDelay,
                fps,
                config: SPRING.uiPop,
              });
        return (
          <circle
            key={star.id}
            cx={star.x}
            cy={star.y}
            r={star.r * scale}
            fill={star.isVega ? vegaColor : color}
          />
        );
      })}
    </svg>
  );
};
