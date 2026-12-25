import { Easing, interpolate } from "remotion";

export const SPRING = {
  /** Columns, phone bezel, large registrar sheets — critically damped, zero bounce */
  heavy: { mass: 1.15, damping: 28, stiffness: 125 },
  /** Headlines, large numbers, editorial blocks */
  editorial: { mass: 0.9, damping: 22, stiffness: 150 },
  /** Lock-screen notifications, chat bubbles, pop-out cards — crisp tactile lift */
  uiPop: { mass: 0.72, damping: 15, stiffness: 225 },
  /** Toggles, stamps, button press micro-interactions */
  micro: { mass: 0.5, damping: 17, stiffness: 290 },
} as const;

export const EASE_OUT_QUINT = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_RAIL = Easing.bezier(0.4, 0, 0.2, 1);

/** Clamped [0, 1] interpolation with mandatory non-linear easing */
export function smoothStep(
  value: number,
  start: number,
  end: number,
  easing: (t: number) => number = EASE_OUT_QUINT
): number {
  if (end <= start) return value >= end ? 1 : 0;
  return interpolate(value, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
}

/**
 * Smooth plateau presence curve in [0, 1] for seamless cross-transitions.
 * Overlaps gently across [start - fadeWindow/2, start + fadeWindow/2]
 * and [end - fadeWindow/2, end + fadeWindow/2] without 1-frame unmounts.
 */
export function bandPresence(
  p: number,
  start: number,
  end: number,
  fadeWindow: number
): number {
  const half = fadeWindow / 2;
  const enter =
    start <= 0 ? 1 : smoothStep(p, start - half, start + half, EASE_IN_OUT);
  const exit =
    end >= 1 ? 1 : 1 - smoothStep(p, end - half, end + half, EASE_IN_OUT);
  return Math.min(enter, exit);
}

/**
 * Segment-eased multi-stop interpolation so every transition between stops
 * eases smoothly instead of running piecewise-linear.
 */
export function multiStage(
  p: number,
  stops: ReadonlyArray<[number, number]>,
  easing: (t: number) => number = EASE_RAIL
): number {
  if (stops.length === 0) return 0;
  if (p <= stops[0][0]) return stops[0][1];
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, v0] = stops[i];
    const [t1, v1] = stops[i + 1];
    if (p <= t1) {
      if (t1 <= t0) return v1;
      const u = easing(Math.min(1, Math.max(0, (p - t0) / (t1 - t0))));
      return v0 + (v1 - v0) * u;
    }
  }
  return stops[stops.length - 1][1];
}

/** Subtle outgoing settle for the final 0.4s of a scene */
export function sceneExitStyle(
  frame: number,
  durationInFrames: number,
  fps: number
): { opacity: number; translateY: number } {
  const exitFrames = Math.round(fps * 0.4);
  const exitProgress = smoothStep(
    frame,
    durationInFrames - exitFrames,
    durationInFrames,
    EASE_IN_OUT
  );
  return {
    opacity: 1 - exitProgress * 0.08,
    translateY: -exitProgress * 10,
  };
}

