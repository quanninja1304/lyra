import { loadFont } from "@remotion/google-fonts/BeVietnamPro";

export const { fontFamily } = loadFont("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["vietnamese", "latin"],
});

export const COLORS = {
  // Editorial paper surfaces
  bgPaper: "#F5F6F8",
  bgPure: "#FFFFFF",
  surfaceSubtle: "#EBEEF3",

  // Ink hierarchy
  ink: "#0B1226",
  inkSecondary: "#2D3648",
  inkMuted: "#647084",
  inkFaint: "#94A3B8",

  // Structural hairlines
  rule: "#D5DBE5",
  ruleStrong: "#0B1226",

  // Brand & semantic accents (restrained, non-pastel)
  lyraBlue: "#1E3AF2",
  lyraBlueSoft: "#EDF1FF",

  terracotta: "#D9531E",
  terracottaSoft: "#FDF1EC",

  crimson: "#B91C1C",
  crimsonSoft: "#FEF2F2",

  forest: "#047857",
  forestSoft: "#ECFDF5",

  // Night sky (Scenes 5 & 8 + lock screen)
  nightTop: "#070E2B",
  nightMid: "#102169",
  nightBottom: "#1B35B5",
  vegaGold: "#F6C945",
  white: "#FFFFFF",
} as const;

export const LAYOUT = {
  width: 1920,
  height: 1080,
  safeTop: 76,
  safeBottom: 122,
  safeX: 96,
} as const;

export const SHADOWS = {
  phone: "0 34px 72px rgba(11, 18, 38, 0.2), 0 8px 20px rgba(11, 18, 38, 0.08)",
  popout: "0 24px 56px rgba(11, 18, 38, 0.18), 0 6px 16px rgba(11, 18, 38, 0.08)",
  popoutDark: "0 28px 64px rgba(7, 14, 43, 0.45), 0 6px 18px rgba(7, 14, 43, 0.24)",
  strip: "0 6px 18px rgba(11, 18, 38, 0.06)",
} as const;
