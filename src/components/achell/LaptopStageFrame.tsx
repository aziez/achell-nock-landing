import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ACHELL_THEMES, SPRINGS, type AchellThemeId } from "@/lib/motion";
import {
  AchellIslandUI,
  type IslandAlertData,
  type IslandTabId,
} from "./AchellIslandUI";
import { ChellDockUI, type DockMode } from "./ChellDockUI";
import { AchellLauncherUI } from "./AchellLauncherUI";
import {
  AchellPdfDropUI,
  type CompressPreset,
} from "./AchellPdfDropUI";

export type WallpaperId = "obsidian" | "senja" | "paper";

interface LaptopStageFrameProps {
  locale: "en" | "id";
  themeId: AchellThemeId;
  wallpaper: WallpaperId;
  expanded: boolean;
  activeTab: IslandTabId;
  dockMode: DockMode;
  launcherOpen: boolean;
  pdfDropOpen?: boolean;
  activeAppId: string;
  alert: IslandAlertData | null;
  tourCursor?: { x: number; y: number; visible: boolean; pressing?: boolean; label?: string };
  onToggleExpand: () => void;
  onSelectTab: (tab: IslandTabId) => void;
  onToggleLauncher: () => void;
  onClosePdfDrop?: () => void;
  onSelectApp: (id: string) => void;
  onTriggerAlert: (alert: IslandAlertData) => void;
  onUserInteract: () => void;
}

const WALLPAPER_STYLES: Record<WallpaperId, string> = {
  obsidian:
    "radial-gradient(ellipse 75% 55% at 22% 18%, rgba(232,115,95,0.22), transparent 55%), radial-gradient(ellipse 70% 60% at 84% 78%, rgba(46,67,116,0.45), transparent 58%), linear-gradient(155deg, #090C15 0%, #111829 55%, #0B101C 100%)",
  senja:
    "radial-gradient(ellipse 80% 55% at 74% 18%, rgba(247,210,106,0.28), transparent 52%), radial-gradient(ellipse 75% 65% at 24% 82%, rgba(232,115,95,0.34), transparent 56%), linear-gradient(160deg, #161829 0%, #262130 52%, #19151B 100%)",
  paper:
    "radial-gradient(ellipse 70% 60% at 20% 20%, rgba(232,115,95,0.22), transparent 52%), radial-gradient(ellipse 75% 55% at 82% 76%, rgba(194,167,126,0.34), transparent 54%), linear-gradient(160deg, #F6F1E7 0%, #E7DFD0 100%)",
};

const CODE_LINES = [
  { num: "21", text: "public static readonly SpringGentle = new(Damping: 0.92, Freq: 1.65);" },
  { num: "22", text: "public static readonly SpringBouncy = new(Damping: 0.76, Freq: 1.50);" },
  { num: "23", text: "public static bool ReducedMotion => !SystemParameters.ClientAreaAnimation;" },
  { num: "24", text: "Win32.SetWindowLongPtr(hwnd, GWL_EXSTYLE, ex | WS_EX_NOACTIVATE);" },
];

export function LaptopStageFrame({
  locale,
  themeId,
  wallpaper,
  expanded,
  activeTab,
  dockMode,
  launcherOpen,
  pdfDropOpen = false,
  activeAppId,
  alert,
  tourCursor,
  onToggleExpand,
  onSelectTab,
  onToggleLauncher,
  onClosePdfDrop,
  onSelectApp,
  onTriggerAlert,
  onUserInteract,
}: LaptopStageFrameProps) {
  const theme = ACHELL_THEMES[themeId];
  const isBrightWallpaper = wallpaper === "paper";
  const [pdfPreset, setPdfPreset] = useState<CompressPreset>("balanced");

  return (
    <div className="relative mx-auto w-full select-none">
      {/* Subtle grounded ambient shadow under the chassis */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 -bottom-8 h-20 rounded-full bg-[#000000]/75 blur-2xl"
      />

      {/* Machined Aluminum Laptop Lid */}
      <div className="relative rounded-t-[20px] border-[2.5px] border-[#384056]/80 bg-[#080A11] p-2 shadow-[0_36px_90px_-18px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(244,238,225,0.18)] sm:rounded-t-[26px] sm:p-3">
        {/* Top bezel camera & ambient sensor */}
        <div className="mx-auto mb-1.5 flex items-center justify-center gap-2">
          <span className="h-1 w-1 rounded-full bg-[#2A3142]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#181E2B] ring-1 ring-[#E8735F]/30" />
        </div>

        {/* 16:10 Windows 11 Display (generous min-height on phone so Notch + Dock never overlap) */}
        <div
          style={{ background: WALLPAPER_STYLES[wallpaper] }}
          className="relative flex min-h-[348px] w-full flex-col justify-between overflow-hidden rounded-[11px] border border-white/10 transition-[background] duration-500 sm:min-h-0 sm:aspect-[16/10] sm:rounded-[14px]"
        >
          {/* Subtle glass reflection sweep across top-right screen corner */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.06)_0%,transparent_34%,transparent_100%)]"
          />

          {/* TOP: Real Achell Dynamic Island anchored flush to upper screen bezel */}
          <AchellIslandUI
            theme={theme}
            locale={locale}
            expanded={expanded}
            activeTab={activeTab}
            alert={alert}
            onToggleExpand={onToggleExpand}
            onSelectTab={onSelectTab}
            onTriggerAlert={onTriggerAlert}
            onUserInteract={onUserInteract}
          />

          {/* MIDDLE: Authentic Background Desktop Window (dims softly when Notch or Launcher focuses) */}
          <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-2">
            <motion.div
              animate={{
                opacity: launcherOpen ? 0.35 : expanded ? 0.55 : 0.92,
                scale: launcherOpen ? 0.97 : 1,
              }}
              transition={SPRINGS.glide}
              className={`hidden w-full max-w-[460px] overflow-hidden rounded-[10px] border backdrop-blur-md sm:block ${
                isBrightWallpaper
                  ? "border-[#1B2233]/12 bg-[#FBF8F2]/85 text-[#1B2233] shadow-[0_14px_34px_rgba(27,34,51,0.12)]"
                  : "border-white/10 bg-[#0D111C]/78 text-[#F4EEE1] shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
              }`}
            >
              {/* Window Titlebar */}
              <div
                className={`flex items-center justify-between border-b px-3 py-1.5 text-[10px] ${
                  isBrightWallpaper ? "border-[#1B2233]/10" : "border-white/10"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#E8735F]" />
                  <span className="font-semibold opacity-90">
                    {activeAppId === "vscode"
                      ? "SpringEase.cs — Achell"
                      : activeAppId === "terminal"
                        ? "Windows Terminal — achell --open=Control"
                        : activeAppId === "spotify"
                          ? "Spotify Desktop — Midnight City"
                          : "Windows 11 Desktop"}
                  </span>
                </div>
                <span className="text-[9px] tabular-nums opacity-55">
                  .NET 10 · ReadyToRun
                </span>
              </div>

              {/* Authentic Code Preview */}
              <div className="space-y-1 px-3 py-2.5 font-mono text-[9.5px] leading-relaxed">
                {CODE_LINES.map((line) => (
                  <div key={line.num} className="flex gap-3">
                    <span className="w-4 shrink-0 select-none text-right opacity-35">
                      {line.num}
                    </span>
                    <span className="truncate opacity-80">{line.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Real Achell PdfDropWindow Overlay inside Laptop */}
            <AnimatePresence>
              {pdfDropOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -6 }}
                  transition={SPRINGS.glide}
                  className="absolute inset-x-0 top-2 z-30 mx-auto w-[92%] max-w-[390px]"
                >
                  <AchellPdfDropUI
                    theme={theme}
                    locale={locale}
                    sample="multiPdf"
                    preset={pdfPreset}
                    compact
                    onPresetChange={setPdfPreset}
                    onClose={onClosePdfDrop}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Real Achell Launcher Popover anchored above Dock Start button */}
            <AnimatePresence>
              {launcherOpen && (
                <div className="absolute inset-x-0 bottom-2 z-30 flex justify-center">
                  <AchellLauncherUI
                    theme={theme}
                    locale={locale}
                    onLaunchApp={(name) => {
                      onUserInteract();
                      onSelectApp(name.toLowerCase().includes("code") ? "vscode" : "terminal");
                    }}
                    onClose={onToggleLauncher}
                  />
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* BOTTOM: Real Chell Dock (Bar or Floating Capsule) */}
          <ChellDockUI
            theme={theme}
            mode={dockMode}
            locale={locale}
            activeAppId={activeAppId}
            launcherOpen={launcherOpen}
            onSelectApp={(id) => {
              onUserInteract();
              onSelectApp(id);
            }}
            onToggleLauncher={() => {
              onUserInteract();
              onToggleLauncher();
            }}
            onOpenControls={() => {
              onUserInteract();
              onSelectTab("Control");
              if (!expanded) onToggleExpand();
            }}
            onOpenCalendar={() => {
              onUserInteract();
              onSelectTab("Now");
              if (!expanded) onToggleExpand();
            }}
          />

          {/* Stageshow-style Guided Tour Pointer (only visible while user plays tour) */}
          <AnimatePresence>
            {tourCursor?.visible && (
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{
                  opacity: 1,
                  scale: tourCursor.pressing ? 0.86 : 1,
                  left: `${tourCursor.x}%`,
                  top: `${tourCursor.y}%`,
                }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{
                  left: { duration: 0.72, ease: [0.23, 1, 0.32, 1] },
                  top: { duration: 0.72, ease: [0.23, 1, 0.32, 1] },
                  scale: { duration: 0.14 },
                }}
                className="pointer-events-none absolute z-40 -translate-x-1 -translate-y-1"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)]"
                >
                  <path
                    d="M5.5 3.2 19 12.1l-6.4 1.2-2.7 5.9L5.5 3.2Z"
                    fill="#F4EEE1"
                    stroke="#0B0E18"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                </svg>
                {tourCursor.label && (
                  <span className="ml-4 -mt-1 inline-block rounded-md bg-[#E8735F] px-2 py-0.5 text-[9.5px] font-semibold whitespace-nowrap text-[#0B0E18] shadow-md">
                    {tourCursor.label}
                  </span>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Machined Aluminum Laptop Base Deck */}
      <div className="relative mx-auto h-3.5 w-[103%] -translate-x-[1.5%] rounded-b-[14px] border-x border-b border-[#4A536C]/50 bg-[linear-gradient(180deg,#3C4459_0%,#252B3B_48%,#141824_100%)] shadow-[0_20px_42px_rgba(0,0,0,0.75)] sm:h-4.5">
        <div className="mx-auto h-1.5 w-20 rounded-b-md bg-[#0C101B]/80 sm:w-28" />
      </div>
    </div>
  );
}
