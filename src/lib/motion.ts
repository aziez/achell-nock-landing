/*
 * Achell Motion System
 * Derived from:
 * - oil-motion-effect/scripts/spring.mjs (physical critically-damped & underdamped curves)
 * - Achell/Core/Motion.cs & SpringEase.cs (IslandExpand 420ms, IslandCollapse 260ms)
 * - apple-design & emil-design-eng (interruptible springs, asymmetric exit speed)
 */

export const SPRINGS = {
  /** Switches, toggles, tab indicators, small control repositions */
  snap: { type: "spring" as const, visualDuration: 0.26, bounce: 0.1 },
  /** Island expand/collapse, panels, drawers, popovers — critically damped (0 overshoot) */
  glide: { type: "spring" as const, visualDuration: 0.4, bounce: 0 },
  /** View transitions, hero focal stage arrival — critically damped */
  flow: { type: "spring" as const, visualDuration: 0.48, bounce: 0 },
  /** Small status badges, confirmation dots, subtle playful accents only */
  pop: { type: "spring" as const, visualDuration: 0.3, bounce: 0.28 },
  /** Fast tactile exit (~65% of enter duration) */
  exit: { duration: 0.18, ease: [0.55, 0, 1, 0.45] as const },
} as const;

export const EASING = {
  out: [0.23, 1, 0.32, 1] as const,
  inOut: [0.77, 0, 0.175, 1] as const,
  drawer: [0.32, 0.72, 0, 1] as const,
} as const;

/** Real Achell Theme Palettes — ported 1:1 from Achell/UI/ThemePalette.cs */
export type AchellThemeId = "dark" | "light" | "warm";

export interface AchellThemeTokens {
  id: AchellThemeId;
  nameEn: string;
  nameId: string;
  isDark: boolean;
  shell: string;
  surface: string;
  card: string;
  cardHover: string;
  text1: string;
  text2: string;
  text3: string;
  accent: string;
  accent2: string;
  border: string;
  borderStrong: string;
  sidebar: string;
  field: string;
  inkSoft: string;
  inkMed: string;
}

export const ACHELL_THEMES: Record<AchellThemeId, AchellThemeTokens> = {
  dark: {
    id: "dark",
    nameEn: "Navy Night",
    nameId: "Gelap",
    isDark: true,
    shell: "#0E1220",
    surface: "#151B2A",
    card: "#1E2638",
    cardHover: "#28324A",
    text1: "#F4EEE1",
    text2: "#AEB5C8",
    text3: "#8D96AE",
    accent: "#E8735F",
    accent2: "#F7D26A",
    border: "rgba(255, 255, 255, 0.11)",
    borderStrong: "rgba(255, 255, 255, 0.19)",
    sidebar: "rgba(16, 20, 34, 0.52)",
    field: "#1C2334",
    inkSoft: "rgba(255, 255, 255, 0.07)",
    inkMed: "rgba(255, 255, 255, 0.14)",
  },
  light: {
    id: "light",
    nameEn: "Warm Paper",
    nameId: "Terang",
    isDark: false,
    shell: "#FBF8F2",
    surface: "#F3EEE4",
    card: "#FFFFFF",
    cardHover: "#F1EBDF",
    text1: "#1B2233",
    text2: "#555F74",
    text3: "#767F92",
    accent: "#C2452F",
    accent2: "#B8860B",
    border: "rgba(27, 34, 51, 0.11)",
    borderStrong: "rgba(27, 34, 51, 0.2)",
    sidebar: "rgba(243, 238, 228, 0.78)",
    field: "#FFFFFF",
    inkSoft: "rgba(27, 34, 51, 0.06)",
    inkMed: "rgba(27, 34, 51, 0.12)",
  },
  warm: {
    id: "warm",
    nameEn: "Warm Espresso",
    nameId: "Hangat",
    isDark: true,
    shell: "#1E1713",
    surface: "#261D18",
    card: "#30251E",
    cardHover: "#3C2E25",
    text1: "#F6EBDD",
    text2: "#CBB8A5",
    text3: "#A89583",
    accent: "#EE865A",
    accent2: "#F2C16B",
    border: "rgba(255, 241, 224, 0.12)",
    borderStrong: "rgba(255, 241, 224, 0.22)",
    sidebar: "rgba(26, 19, 16, 0.58)",
    field: "#2B211B",
    inkSoft: "rgba(255, 241, 224, 0.07)",
    inkMed: "rgba(255, 241, 224, 0.14)",
  },
};
