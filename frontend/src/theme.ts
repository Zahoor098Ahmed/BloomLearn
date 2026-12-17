export const colors = {
  // Base
  bg: "#eef3fa",
  card: "#ffffff",
  cardMuted: "#edf2ef",
  border: "#e1e9e4",

  // Brand
  forest: "#397766",
  forestDark: "#285c4e",
  forestLight: "#e7f1ed",
  /** Deepest brand green, for strong surfaces. */
  deep: "#285c4e",
  /** Warm highlight (the original yellow tile). */
  lime: "#e8efdc",
  /** Soft green for chart bars and progress fills. */
  leaf: "#83ad9d",

  // Text
  textDark: "#24332d",
  textMid: "#68766f",
  textLight: "#94a099",

  // Pastel tiles
  blue: "#e7eff4",
  blueDeep: "#63879c",
  yellow: "#f3f0df",
  yellowDeep: "#9b8951",
  green: "#e7f0e9",
  greenDeep: "#5f8a6b",
  pink: "#f4e9e8",
  pinkDeep: "#a97975",
  orange: "#f4ece2",
  orangeDeep: "#a07c52",
  purple: "#eeeaf3",
  purpleDeep: "#827398",

  white: "#ffffff",
  danger: "#b95e5e",
};

export const radius = 20;
export const radiusSm = 14;
export const radiusLg = 24;

/** Shared text styles so every screen reads the same way. */
export const type = {
  /** Small caps label above a group. */
  eyebrow: { fontSize: 11, fontWeight: "700" as const, letterSpacing: 0.8, color: "#829088", textTransform: "uppercase" as const },
  /** Page title. */
  display: { fontSize: 28, fontWeight: "700" as const, letterSpacing: -0.5, color: "#24332d", lineHeight: 34 },
  /** Section heading. */
  heading: { fontSize: 18, fontWeight: "700" as const, color: "#24332d" },
  /** Muted line under a title. */
  lead: { fontSize: 14.5, color: "#68766f", lineHeight: 21 },
  /** Small label under a number. */
  statLabel: { fontSize: 12, fontWeight: "600" as const, color: "#68766f" },
};

/**
 * A soft white glow around text that sits straight on the page (not in a card),
 * so it stays clear where the coloured waves pass behind it.
 */
export const textGlow = {
  textShadowColor: "rgba(255,255,255,0.95)",
  textShadowOffset: { width: 0, height: 0 },
  textShadowRadius: 10,
} as const;
