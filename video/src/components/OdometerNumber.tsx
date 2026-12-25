import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_OUT_EXPO, EASE_OUT_QUINT } from "../utils/motion";

interface OdometerNumberProps {
  value: string;
  startFrame?: number;
  durationSec?: number;
  staggerSec?: number;
  style?: React.CSSProperties;
}

const SLOT_EM = 1.08;

/**
 * Masked vertical digit reel (odometer) for smooth, non-stepping numeric reveals.
 * Monotonic EASE_OUT_EXPO ensures digits never overshoot or clip outside the mask.
 */
export const OdometerNumber: React.FC<OdometerNumberProps> = ({
  value,
  startFrame = 0,
  durationSec = 1.15,
  staggerSec = 0.09,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const durFrames = Math.max(12, Math.round(fps * durationSec));
  const staggerFrames = Math.round(fps * staggerSec);
  const chars = Array.from(value);

  let digitIdx = 0;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "flex-end",
        fontVariantNumeric: "tabular-nums",
        lineHeight: `${SLOT_EM}em`,
        ...style,
      }}
    >
      {chars.map((char, idx) => {
        const isDigit = char >= "0" && char <= "9";

        if (!isDigit) {
          const symDelay = startFrame + Math.max(0, digitIdx - 1) * staggerFrames;
          const symProgress = interpolate(
            frame,
            [symDelay, symDelay + Math.round(fps * 0.45)],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASE_OUT_QUINT,
            }
          );
          return (
            <span
              key={`sym-${idx}`}
              style={{
                display: "inline-block",
                height: `${SLOT_EM}em`,
                lineHeight: `${SLOT_EM}em`,
                opacity: symProgress,
                transform: `translate3d(0, ${(1 - symProgress) * 0.16}em, 0)`,
                whiteSpace: "pre",
              }}
            >
              {char}
            </span>
          );
        }

        const currentDigitIndex = digitIdx++;
        const target = Number(char);
        // Roll cleanly across 8 vertical steps ending on exact target digit
        const steps = 8;
        const startDigit = (target - (steps % 10) + 10) % 10;
        const reel: number[] = [];
        for (let s = 0; s <= steps; s++) {
          reel.push((startDigit + s) % 10);
        }

        const delay = startFrame + currentDigitIndex * staggerFrames;
        const progress = interpolate(frame, [delay, delay + durFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_OUT_EXPO,
        });

        const fadeIn = interpolate(
          frame,
          [delay, delay + Math.round(fps * 0.18)],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: EASE_OUT_QUINT,
          }
        );

        const translateEm = -progress * steps * SLOT_EM;

        return (
          <span
            key={`dig-${idx}`}
            style={{
              display: "inline-block",
              height: `${SLOT_EM}em`,
              lineHeight: `${SLOT_EM}em`,
              overflow: "hidden",
              verticalAlign: "bottom",
              opacity: fadeIn,
              paddingLeft: "0.01em",
              paddingRight: "0.01em",
            }}
          >
            <span
              style={{
                display: "flex",
                flexDirection: "column",
                transform: `translate3d(0, ${translateEm}em, 0)`,
                willChange: "transform",
              }}
            >
              {reel.map((d, rIdx) => (
                <span
                  key={rIdx}
                  style={{
                    height: `${SLOT_EM}em`,
                    lineHeight: `${SLOT_EM}em`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
};

