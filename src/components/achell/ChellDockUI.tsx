import { useState } from "react";
import { motion } from "motion/react";
import { SPRINGS, type AchellThemeTokens } from "@/lib/motion";
import { SiChellMascot } from "./SiChellMascot";

export type DockMode = "bar" | "floating";

export interface DockAppItem {
  id: string;
  name: string;
  short: string;
  color: string;
  running: boolean;
  attention?: boolean;
}

interface ChellDockUIProps {
  theme: AchellThemeTokens;
  mode: DockMode;
  locale: "en" | "id";
  activeAppId: string;
  launcherOpen: boolean;
  onSelectApp: (id: string) => void;
  onToggleLauncher: () => void;
  onOpenControls: () => void;
  onOpenCalendar: () => void;
  compact?: boolean;
}

const DEFAULT_APPS: DockAppItem[] = [
  { id: "vscode", name: "VS Code", short: "VS", color: "#2265A8", running: true },
  { id: "edge", name: "Edge", short: "ED", color: "#1E7B8F", running: true },
  { id: "spotify", name: "Spotify", short: "SP", color: "#1D8F4B", running: true },
  { id: "explorer", name: "Explorer", short: "FL", color: "#C28226", running: false },
  { id: "terminal", name: "Terminal", short: ">_", color: "#2D3648", running: true },
];

/**
 * Authentic Chell Dock (ported 1:1 from Achell/UI/DockWindow.xaml & docs/taskbar-design.md):
 * - Supports full Windows 11 AppBar mode ("bar") and translucent capsule mode ("floating")
 * - Left: Si Chell Glance widget (agenda summary)
 * - Center: Si Chell Start button · Task View · App Strip with honest short/long coral pills
 * - Right: System status cluster (Wi-Fi, Volume, Battery 88%) · Live Clock · Recycle Bin
 */
export function ChellDockUI({
  theme,
  mode,
  locale,
  activeAppId,
  launcherOpen,
  onSelectApp,
  onToggleLauncher,
  onOpenControls,
  onOpenCalendar,
  compact = false,
}: ChellDockUIProps) {
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  const isFloating = mode === "floating";

  return (
    <div
      className={`relative z-20 flex w-full flex-col items-center ${isFloating ? "px-2 pb-2" : ""}`}
    >
      {/* Floating Tooltip (HoverLabel in DockWindow.xaml) */}
      <div className="pointer-events-none mb-1 h-5">
        {hoveredLabel && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 2 }}
            transition={{ duration: 0.14 }}
            style={{
              backgroundColor: theme.card,
              borderColor: theme.borderStrong,
              color: theme.text1,
            }}
            className="rounded-md border px-2 py-0.5 text-[10px] font-medium shadow-md"
          >
            {hoveredLabel}
          </motion.div>
        )}
      </div>

      {/* Main Dock Bar / Floating Capsule */}
      <motion.div
        layout
        transition={SPRINGS.glide}
        style={{
          backgroundColor: theme.isDark
            ? isFloating
              ? "rgba(18, 22, 34, 0.84)"
              : "rgba(20, 24, 36, 0.92)"
            : isFloating
              ? "rgba(251, 248, 242, 0.88)"
              : "rgba(243, 238, 228, 0.94)",
          borderColor: theme.borderStrong,
          color: theme.text1,
        }}
        className={`flex items-center justify-between backdrop-blur-xl ${
          isFloating
            ? "max-w-[96%] gap-2 rounded-[14px] border px-2.5 py-1 shadow-[0_14px_34px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18)]"
            : "w-full border-t px-2 py-1"
        }`}
      >
        {/* LEFT: Glance Widget (only in bar mode or non-compact) */}
        {!isFloating && !compact && (
          <button
            type="button"
            onClick={onOpenCalendar}
            onMouseEnter={() =>
              setHoveredLabel(locale === "id" ? "Agenda hari ini" : "Today's agenda")
            }
            onMouseLeave={() => setHoveredLabel(null)}
            className="tactile-press hidden items-center gap-2 rounded-[5px] px-2 py-0.5 text-left transition-colors hover:bg-white/[0.08] sm:flex"
          >
            <SiChellMascot
              size={22}
              mood="Happy"
              ink={theme.isDark ? "#F4EEE1" : "#1B2233"}
              hoverJoy
            />
            <div className="leading-tight">
              <p className="max-w-[125px] truncate text-[10px] font-semibold">
                Design Review
              </p>
              <p style={{ color: theme.text2 }} className="text-[9px]">
                {locale === "id" ? "14:30 · Studio Meet" : "14:30 · Studio Meet"}
              </p>
            </div>
          </button>
        )}

        {/* CENTER: Start (Si Chell) · Task View · App Strip */}
        <div className="mx-auto flex items-center gap-1">
          {/* Start Button (Si Chell) */}
          <button
            type="button"
            onClick={onToggleLauncher}
            onMouseEnter={() =>
              setHoveredLabel(
                locale === "id" ? "Achell Launcher · Klik" : "Achell Launcher · Click",
              )
            }
            onMouseLeave={() => setHoveredLabel(null)}
            aria-label="Achell Start Launcher"
            aria-expanded={launcherOpen}
            style={{
              backgroundColor: launcherOpen ? theme.inkMed : "transparent",
              borderColor: launcherOpen ? theme.borderStrong : "transparent",
            }}
            className="tactile-press relative flex h-8 w-8 items-center justify-center rounded-[6px] border transition-colors hover:bg-white/[0.08]"
          >
            <SiChellMascot
              size={23}
              mood={launcherOpen ? "Joy" : "Happy"}
              ink={theme.isDark ? "#F4EEE1" : "#1B2233"}
            />
          </button>

          {/* Task View */}
          <button
            type="button"
            onMouseEnter={() =>
              setHoveredLabel(locale === "id" ? "Tampilan Tugas (Win+Tab)" : "Task View (Win+Tab)")
            }
            onMouseLeave={() => setHoveredLabel(null)}
            aria-label="Task View"
            className="tactile-press hidden h-8 w-8 items-center justify-center rounded-[6px] transition-colors hover:bg-white/[0.08] sm:flex"
          >
            <svg
              className="h-3.5 w-3.5 opacity-80"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="5" width="8" height="14" rx="1.5" />
              <rect x="13" y="5" width="8" height="14" rx="1.5" />
            </svg>
          </button>

          <span
            aria-hidden="true"
            style={{ backgroundColor: theme.borderStrong }}
            className="mx-0.5 h-4 w-px"
          />

          {/* App Icons with honest Windows 11 + Achell coral active pills */}
          {DEFAULT_APPS.map((app) => {
            const isActive = activeAppId === app.id;
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => onSelectApp(app.id)}
                onMouseEnter={() => setHoveredLabel(app.name)}
                onMouseLeave={() => setHoveredLabel(null)}
                aria-label={app.name}
                style={{
                  backgroundColor: isActive ? theme.inkSoft : "transparent",
                  borderColor: isActive ? theme.border : "transparent",
                }}
                className="tactile-press relative flex h-8 w-8 items-center justify-center rounded-[6px] border transition-colors hover:bg-white/[0.08]"
              >
                <span
                  style={{ backgroundColor: app.color }}
                  className="flex h-5 w-5 items-center justify-center rounded-[5px] text-[8.5px] font-bold text-white shadow-xs"
                >
                  {app.short}
                </span>
                {/* Running short pill vs Active long coral pill (docs/taskbar-design.md) */}
                {(app.running || isActive) && (
                  <motion.span
                    layout
                    transition={SPRINGS.snap}
                    style={{
                      backgroundColor: isActive ? theme.accent : theme.text3,
                      width: isActive ? 14 : 5,
                    }}
                    className="absolute bottom-[2px] h-[2.5px] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* RIGHT: Status Cluster (Wi-Fi, Volume, Battery, Clock) */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenControls}
            onMouseEnter={() =>
              setHoveredLabel(locale === "id" ? "Pengaturan cepat" : "Quick controls")
            }
            onMouseLeave={() => setHoveredLabel(null)}
            aria-label="Quick System Controls"
            className="tactile-press hidden items-center gap-2 rounded-[5px] px-2 py-1.5 transition-colors hover:bg-white/[0.08] sm:flex"
          >
            {/* Wi-Fi */}
            <svg className="h-3 w-3 opacity-85" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path strokeLinecap="round" d="M5 12.55a11 11 0 0 1 14.08 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01" />
            </svg>
            {/* Volume */}
            <svg className="h-3 w-3 opacity-85" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5 6 9H2v6h4l5 4V5zm4.54 3.46a5 5 0 0 1 0 7.07" />
            </svg>
            {/* Battery */}
            <span className="flex items-center gap-1 text-[9.5px] font-medium tabular-nums">
              <span
                style={{ borderColor: theme.text1 }}
                className="relative inline-flex h-2.5 w-4 items-center rounded-[2px] border p-[1px]"
              >
                <span
                  style={{ backgroundColor: theme.text1 }}
                  className="h-full w-[82%] rounded-[1px]"
                />
              </span>
              {!isFloating && <span>88%</span>}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCalendar}
            onMouseEnter={() =>
              setHoveredLabel(locale === "id" ? "Jam & Kalender" : "Clock & Calendar")
            }
            onMouseLeave={() => setHoveredLabel(null)}
            className="tactile-press rounded-[5px] px-2 py-0.5 text-right leading-tight transition-colors hover:bg-white/[0.08]"
          >
            <p className="text-[10px] font-semibold tabular-nums">14:15</p>
            {!isFloating && (
              <p style={{ color: theme.text2 }} className="hidden text-[9px] tabular-nums sm:block">
                14/12/2026
              </p>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
