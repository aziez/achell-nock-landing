import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SPRINGS, type AchellThemeTokens } from "@/lib/motion";
import { SiChellMascot, type ChellExtra, type ChellMood } from "./SiChellMascot";

export type IslandTabId =
  | "Now"
  | "Dashboard"
  | "Control"
  | "Focus"
  | "Tasks"
  | "Notes"
  | "Shelf"
  | "Stats"
  | "Ai"
  | "Dev";

export interface IslandAlertData {
  title: string;
  subtitle: string;
  meter?: number;
  kind?: "notif" | "volume" | "calendar";
}

interface AchellIslandUIProps {
  theme: AchellThemeTokens;
  locale: "en" | "id";
  expanded: boolean;
  activeTab: IslandTabId;
  alert: IslandAlertData | null;
  onToggleExpand: () => void;
  onSelectTab: (tab: IslandTabId) => void;
  onTriggerAlert?: (alert: IslandAlertData) => void;
  onUserInteract?: () => void;
}

interface KanbanCard {
  id: string;
  text: string;
  col: "todo" | "doing" | "done";
  due?: string;
  isMeeting?: boolean;
}

const TAB_META: Array<{
  id: IslandTabId;
  labelEn: string;
  labelId: string;
  icon: string;
}> = [
  { id: "Now", labelEn: "Now", labelId: "Putar", icon: "M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" },
  { id: "Dashboard", labelEn: "Home", labelId: "Beranda", icon: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" },
  { id: "Control", labelEn: "Control", labelId: "Kontrol", icon: "M4 7h16M4 17h16M9 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm10 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" },
  { id: "Focus", labelEn: "Focus", labelId: "Fokus", icon: "M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" },
  { id: "Tasks", labelEn: "Tasks", labelId: "Tugas", icon: "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-6 9 2 2 4-4" },
  { id: "Notes", labelEn: "Notes", labelId: "Catatan", icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm0 0v6h6M8 13h8M8 17h5" },
  { id: "Shelf", labelEn: "Shelf", labelId: "Rak File", icon: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" },
  { id: "Stats", labelEn: "Stats", labelId: "Statistik", icon: "M4 19h16M7 16v-5m5 5V7m5 9v-8" },
  { id: "Ai", labelEn: "AI Chat", labelId: "Asisten AI", icon: "M12 3 9.8 9.2 3.5 11.5l6.3 2.3L12 20l2.2-6.2 6.3-2.3-6.3-2.3L12 3Z" },
  { id: "Dev", labelEn: "PR & CI", labelId: "PR & CI", icon: "M6 3v12m0 0a3 3 0 1 0 3 3m-3-3a3 3 0 0 1 3 3m9-12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm-3 3v6a3 3 0 0 1-3 3" },
];

const LYRIC_LINES = [
  "Waiting in a car, waiting for a ride in the dark",
  "The night city grows, look at the horizon glow",
  "Waiting in a car, waiting for the right time",
  "Looking at the lights across the quiet skyline",
];

const CALENDAR_DAYS = [
  { d: "Mon", num: 14, today: true, dot: true },
  { d: "Tue", num: 15, today: false, dot: true },
  { d: "Wed", num: 16, today: false, dot: false },
  { d: "Thu", num: 17, today: false, dot: true },
  { d: "Fri", num: 18, today: false, dot: false },
  { d: "Sat", num: 19, today: false, dot: false },
  { d: "Sun", num: 20, today: false, dot: false },
];

const DRIVES = [
  { label: "C: NVMe System", pct: 58, detail: "294 / 512 GB" },
  { label: "D: Studio Work", pct: 41, detail: "412 GB / 1 TB" },
];

/**
 * Authentic Achell Dynamic Island Component
 * Faithfully mirrors Achell/UI/IslandWindow.xaml and all 10 WPF pages:
 * Now, Dashboard, Control, Focus, Tasks, Notes, Shelf (+ Clipboard), Stats, AI, Dev.
 */
export function AchellIslandUI({
  theme,
  locale,
  expanded,
  activeTab,
  alert,
  onToggleExpand,
  onSelectTab,
  onTriggerAlert,
  onUserInteract,
}: AchellIslandUIProps) {
  const isId = locale === "id";

  // --- NowPage state ---
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(42);
  const [showLyrics, setShowLyrics] = useState(false);
  const [lyricIdx, setLyricIdx] = useState(1);
  const [selectedDay, setSelectedDay] = useState(14);
  const [shuffleOn, setShuffleOn] = useState(false);

  // --- Dashboard state ---
  const [keepAwake, setKeepAwake] = useState(true);
  const [micMuted, setMicMuted] = useState(false);

  // --- ControlPage state ---
  const [toggles, setToggles] = useState({
    wifi: true,
    bt: true,
    dnd: false,
    night: false,
    awake: true,
    airplane: false,
  });
  const [volume, setVolume] = useState(72);
  const [brightness, setBrightness] = useState(84);
  const [audioIdx, setAudioIdx] = useState(0);
  const [powerIdx, setPowerIdx] = useState(1);
  const audioOutputs = ["AirPods Pro", "Speakers", "Studio DAC"];
  const powerModes = isId
    ? ["Hemat", "Seimbang", "Performa"]
    : ["Eco", "Balanced", "Performance"];

  // --- FocusPage state ---
  const [focusMode, setFocusMode] = useState<"Pomodoro" | "Timer" | "Stopwatch" | "Breathe">("Pomodoro");
  const [focusRunning, setFocusRunning] = useState(true);
  const [focusSec, setFocusSec] = useState(24 * 60 + 18);
  const [waterGlasses, setWaterGlasses] = useState(5);
  const [eyeCare, setEyeCare] = useState(true);
  const [breatheStep, setBreatheStep] = useState(0); // 0: Inhale, 1: Hold, 2: Exhale, 3: Hold

  // --- TasksPage (Kanban) state ---
  const [tasks, setTasks] = useState<KanbanCard[]>([
    { id: "t1", text: isId ? "Review desain notch" : "Notch design review", col: "todo", due: "14:30", isMeeting: true },
    { id: "t2", text: isId ? "Kirim paket MSIX v2" : "Ship MSIX v2 build", col: "doing", due: "16:00" },
    { id: "t3", text: isId ? "Audit kontras tema" : "Theme contrast audit", col: "done" },
  ]);
  const [newTaskText, setNewTaskText] = useState("");

  // --- NotesPage (Flashcards) state ---
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const flashcards = [
    { id: "n1", q: "WS_EX_NOACTIVATE", a: isId ? "Tidak mencuri fokus jendela aktif" : "Never steals active window focus", badge: "Win32" },
    { id: "n2", q: "SHAppBarMessage", a: isId ? "Pesan ruang kerja taskbar resmi" : "Reserves official desktop work area", badge: "AppBar" },
    { id: "n3", q: isId ? "Pintasan cepat Kontrol" : "Quick Control CLI", a: "achell --open=Control", badge: "CLI" },
  ];

  // --- Shelf & Clipboard state ---
  const [shelfSubTab, setShelfSubTab] = useState<"shelf" | "clip">("shelf");
  const [shelfFiles, setShelfFiles] = useState([
    { name: "Q4_Brief.pdf", size: "1.8 MB", ext: "PDF", color: "#E8735F" },
    { name: "HeroShot.png", size: "4.2 MB", ext: "PNG", color: "#34D399" },
    { name: "Release.md", size: "14 KB", ext: "MD", color: "#60A5FA" },
  ]);
  const [zipDone, setZipDone] = useState(false);
  const [copiedClipId, setCopiedClipId] = useState<string | null>(null);
  const clipItems = [
    { id: "c1", text: "achell --open=Control", age: "2m", pinned: true },
    { id: "c2", text: "https://apps.microsoft.com/detail/achell", age: "9m", pinned: true },
    { id: "c3", text: "SpringEase(Damping: 0.92, Frequency: 1.65)", age: "18m", pinned: false },
  ];

  // --- StatsPage state ---
  const [driveIdx, setDriveIdx] = useState(0);

  // --- AiPage state ---
  const [aiInput, setAiInput] = useState("");
  const [aiMessages, setAiMessages] = useState<Array<{ role: string; text: string; isUser?: boolean }>>([
    {
      role: "You",
      text: isId ? "Ringkas keunggulan Achell v2" : "Summarize Achell v2 highlights",
      isUser: true,
    },
    {
      role: "Chell AI",
      text: isId
        ? "Native .NET 10 WPF, 10 modul Island, lirik sinkron LRCLIB, Chell Dock AppBar, dan 100% local-first."
        : "Native .NET 10 WPF, 10 Island modules, LRCLIB synced lyrics, AppBar Chell Dock, and 100% local-first.",
    },
  ]);

  // Subtle ticking for music / focus / breathing when active
  useEffect(() => {
    const mq =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (mq) return;

    const id = window.setInterval(() => {
      if (isPlaying) {
        setProgress((p) => (p >= 98 ? 8 : p + 0.6));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  useEffect(() => {
    if (!showLyrics || !isPlaying) return;
    const id = window.setInterval(() => {
      setLyricIdx((i) => (i + 1) % LYRIC_LINES.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [showLyrics, isPlaying]);

  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      if (focusMode === "Breathe") {
        setBreatheStep((s) => (s + 1) % 4);
      } else if (focusMode === "Stopwatch") {
        setFocusSec((s) => s + 1);
      } else {
        setFocusSec((s) => (s > 0 ? s - 1 : 25 * 60));
      }
    }, focusMode === "Breathe" ? 4000 : 1000);
    return () => window.clearInterval(id);
  }, [focusRunning, focusMode]);

  const currentTabMeta = TAB_META.find((t) => t.id === activeTab) ?? TAB_META[0]!;
  const chellMood: ChellMood =
    alert?.kind === "calendar"
      ? "Wow"
      : activeTab === "Ai"
        ? "Thinking"
        : activeTab === "Dev"
          ? "Worried"
          : "Happy";
  const chellExtra: ChellExtra =
    activeTab === "Now" && isPlaying
      ? "Headphones"
      : activeTab === "Dashboard"
        ? "Sun"
        : "None";

  const handleAddTask = () => {
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    onUserInteract?.();
    setTasks((prev) => [
      { id: `t-${Date.now()}`, text: trimmed, col: "todo", due: "17:00" },
      ...prev,
    ]);
    setNewTaskText("");
  };

  const cycleTaskCol = (id: string) => {
    onUserInteract?.();
    setTasks((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextCol =
          item.col === "todo" ? "doing" : item.col === "doing" ? "done" : "todo";
        return { ...item, col: nextCol };
      }),
    );
  };

  const handleCreateZip = () => {
    onUserInteract?.();
    if (!shelfFiles.some((f) => f.name === "Achell_Shelf.zip")) {
      setShelfFiles((prev) => [
        ...prev,
        { name: "Achell_Shelf.zip", size: "5.4 MB", ext: "ZIP", color: "#F7D26A" },
      ]);
    }
    setZipDone(true);
    window.setTimeout(() => setZipDone(false), 1800);
  };

  const handleSendAi = (customPrompt?: string) => {
    const text = (customPrompt ?? aiInput).trim();
    if (!text) return;
    onUserInteract?.();
    setAiInput("");
    setAiMessages((prev) => [
      ...prev,
      { role: "You", text, isUser: true },
      {
        role: "Chell AI",
        text: isId
          ? `Diproses lokal via Ollama · "${text}" siap disalin ke papan klip.`
          : `Processed locally via Ollama · "${text}" ready to copy to clipboard.`,
      },
    ]);
  };

  const fmtMinSec = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  const breatheLabels = isId
    ? ["Tarik 4 dtk", "Tahan 4 dtk", "Hembus 4 dtk", "Tahan 4 dtk"]
    : ["Inhale 4s", "Hold 4s", "Exhale 4s", "Hold 4s"];

  const drive = DRIVES[driveIdx % DRIVES.length]!;

  return (
    <div className="relative z-30 flex w-full justify-center px-1 sm:px-2">
      {/* NotchHolder with Authentic Concave Ears (EarLeft + Island + EarRight) */}
      <div className="flex w-full max-w-[630px] items-start justify-center">
        {/* EarLeft concave fillet */}
        <svg
          width="11"
          height="11"
          viewBox="0 0 12 12"
          aria-hidden="true"
          className="-mr-[1px] shrink-0 transition-colors duration-200"
        >
          <path d="M0,0 H12 V12 A12,12 0 0 0 0,0 Z" fill={theme.shell} />
        </svg>

        {/* Main Morphing Dynamic Island Capsule */}
        <motion.div
          layout
          transition={SPRINGS.glide}
          style={{
            backgroundColor: theme.shell,
            borderColor: alert ? theme.accent : theme.borderStrong,
            color: theme.text1,
            width: expanded ? "100%" : alert ? 276 : 214,
            maxWidth: expanded ? 608 : "calc(100% - 22px)",
            borderRadius: expanded ? "0 0 20px 20px" : "0 0 15px 15px",
            transformOrigin: "top center",
          }}
          className="relative min-w-0 overflow-hidden border-x border-b shadow-[0_22px_54px_rgba(0,0,0,0.68)]"
        >
          {/* Edge highlight rim on alert */}
          <div
            aria-hidden="true"
            style={{
              opacity: alert ? 0.55 : 0,
              boxShadow: `inset 0 0 0 1px ${theme.accent}`,
            }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
          />

          <AnimatePresence mode="popLayout" initial={false}>
            {/* STATE 1: ALERT LAYER (compact HUD toast / volume meter) */}
            {!expanded && alert && (
              <motion.button
                key="alert-layer"
                type="button"
                onClick={() => {
                  onUserInteract?.();
                  onToggleExpand();
                }}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="flex h-[38px] w-full items-center gap-2.5 px-3 text-left"
              >
                <SiChellMascot
                  size={24}
                  mood="Wow"
                  extra="Sparks"
                  ink={theme.isDark ? "#F4EEE1" : "#1B2233"}
                />
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-[10.5px] font-semibold">{alert.title}</p>
                  <p style={{ color: theme.text2 }} className="truncate text-[9.5px]">
                    {alert.subtitle}
                  </p>
                </div>
                {typeof alert.meter === "number" && (
                  <div
                    style={{ backgroundColor: theme.inkMed }}
                    className="h-1.5 w-12 shrink-0 overflow-hidden rounded-full"
                  >
                    <div
                      style={{
                        width: `${alert.meter}%`,
                        backgroundColor: theme.accent,
                      }}
                      className="h-full rounded-full transition-[width] duration-150"
                    />
                  </div>
                )}
              </motion.button>
            )}

            {/* STATE 2: COLLAPSED AMBIENT PILL */}
            {!expanded && !alert && (
              <motion.button
                key="collapsed-pill"
                type="button"
                onClick={() => {
                  onUserInteract?.();
                  onToggleExpand();
                }}
                aria-label={isId ? "Buka Achell Dynamic Island" : "Expand Achell Dynamic Island"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex h-[30px] w-full items-center justify-between gap-2 px-3 text-left"
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  <SiChellMascot
                    size={24}
                    mood={chellMood}
                    extra={chellExtra}
                    ink={theme.isDark ? "#F4EEE1" : "#1B2233"}
                    autoLook
                  />
                  <span className="truncate text-[10.5px] font-semibold">
                    {isPlaying ? "Midnight City" : "Achell"}
                  </span>
                </div>

                {/* Authentic 3 Senja Coral/Gold WaveBars from IslandWindow.xaml */}
                <div className="flex items-center gap-1.5">
                  {isPlaying && (
                    <span className="flex h-2.5 items-end gap-[2px]" aria-hidden="true">
                      {[0.45, 0.95, 0.65].map((h, i) => (
                        <motion.span
                          key={i}
                          animate={{ scaleY: [h, 0.25, 1, h] }}
                          transition={{
                            duration: 0.72 + i * 0.12,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          style={{
                            transformOrigin: "bottom",
                            backgroundColor: i === 2 ? theme.accent2 : theme.accent,
                          }}
                          className="h-2.5 w-[2px] rounded-full"
                        />
                      ))}
                    </span>
                  )}
                  <span
                    style={{ backgroundColor: theme.accent }}
                    className="h-1.5 w-1.5 rounded-full"
                  />
                  <span
                    style={{ color: theme.text2 }}
                    className="text-[10px] font-medium tabular-nums"
                  >
                    14:15
                  </span>
                </div>
              </motion.button>
            )}

            {/* STATE 3: FULL EXPANDED ISLAND (Responsive Top Rail on Mobile / Left Nav Rail on Desktop + Active WPF Module) */}
            {expanded && (
              <motion.div
                key="expanded-panel"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="flex min-w-0 flex-col sm:grid sm:min-h-[246px] sm:grid-cols-[104px_1fr]"
              >
                {/* Navigation Rail: horizontal scroll strip on mobile, authentic 104px vertical rail on desktop */}
                <div
                  style={{
                    backgroundColor: theme.sidebar,
                    borderColor: theme.border,
                  }}
                  className="flex flex-row gap-1 overflow-x-auto border-b px-2 py-1.5 sm:flex-col sm:gap-[2px] sm:overflow-visible sm:border-r sm:border-b-0 sm:px-1.5 sm:py-2"
                  role="tablist"
                  aria-label="Achell Island Modules"
                >
                  {TAB_META.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => {
                          onUserInteract?.();
                          onSelectTab(tab.id);
                        }}
                        style={{
                          backgroundColor: isActive ? theme.card : "transparent",
                          color: isActive ? theme.text1 : theme.text2,
                          borderColor: isActive ? theme.border : "transparent",
                        }}
                        className="tactile-press relative flex shrink-0 items-center gap-1.5 rounded-[7px] border px-2 py-1 text-left text-[10px] font-medium transition-colors hover:opacity-100 sm:shrink sm:py-[3.5px]"
                      >
                        {isActive && (
                          <motion.span
                            layoutId="island-rail-indicator"
                            transition={SPRINGS.snap}
                            style={{ backgroundColor: theme.accent }}
                            className="hidden sm:block sm:absolute sm:left-0.5 sm:h-3 sm:w-[2.5px] sm:rounded-full"
                          />
                        )}
                        <svg
                          aria-hidden="true"
                          className="h-3 w-3 shrink-0"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke={isActive ? theme.accent : "currentColor"}
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d={tab.icon} />
                        </svg>
                        <span className="truncate">
                          {isId ? tab.labelId : tab.labelEn}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Right Content Area (Header + Active Page) */}
                <div className="flex min-w-0 flex-col">
                  {/* Island Header Row */}
                  <div className="flex h-8 items-center justify-between px-3 pt-1">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <SiChellMascot
                        size={22}
                        mood={chellMood}
                        extra={chellExtra}
                        ink={theme.isDark ? "#F4EEE1" : "#1B2233"}
                        autoLook
                      />
                      <span className="truncate text-[11px] font-semibold">
                        {isId ? currentTabMeta.labelId : currentTabMeta.labelEn}
                      </span>
                      <span
                        style={{ color: theme.text2 }}
                        className="text-[10px] tabular-nums"
                      >
                        14:15
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onUserInteract?.();
                          onTriggerAlert?.({
                            title: isId ? "Design Review · 15m lagi" : "Design Review · in 15m",
                            subtitle: "Google Calendar · Studio Meet",
                            kind: "calendar",
                          });
                        }}
                        aria-label={isId ? "Notifikasi" : "Notifications"}
                        style={{ backgroundColor: theme.inkSoft, color: theme.text1 }}
                        className="tactile-press relative flex h-6 w-6 items-center justify-center rounded-[7px]"
                      >
                        <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0v1a3 3 0 1 1-6 0v-1m6 0H9" />
                        </svg>
                        <span
                          style={{ backgroundColor: theme.accent }}
                          className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUserInteract?.();
                          onToggleExpand();
                        }}
                        aria-label={isId ? "Tutup panel" : "Collapse panel"}
                        style={{ backgroundColor: theme.inkSoft, color: theme.text1 }}
                        className="tactile-press flex h-6 w-6 items-center justify-center rounded-[7px]"
                      >
                        <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m18 15-6-6-6 6" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Dynamic Page Host */}
                  <div className="flex-1 px-3 pt-1 pb-2.5">
                    <AnimatePresence mode="wait" initial={false}>
                      {/* 1. NOW PAGE (Media + Scrub + Lyrics / 7-Day Calendar) */}
                      {activeTab === "Now" && (
                        <motion.div
                          key="page-now"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -3 }}
                          transition={{ duration: 0.16 }}
                          className="grid h-full grid-cols-1 gap-3 sm:grid-cols-[1.18fr_1px_1fr]"
                        >
                          {/* Media Column */}
                          <div className="flex flex-col justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              {/* Album Art with radial ambient glow */}
                              <div className="relative shrink-0">
                                <div
                                  aria-hidden="true"
                                  style={{ backgroundColor: theme.accent }}
                                  className="absolute -inset-1.5 rounded-full opacity-25 blur-md"
                                />
                                <div
                                  style={{
                                    background: `linear-gradient(135deg, ${theme.accent} 0%, #24304F 100%)`,
                                    borderColor: theme.borderStrong,
                                  }}
                                  className="relative flex h-12 w-12 items-center justify-center rounded-[10px] border text-[#F4EEE1] shadow-sm"
                                >
                                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6Z" />
                                  </svg>
                                </div>
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                  <p className="truncate text-[12px] font-semibold">
                                    Midnight City
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onUserInteract?.();
                                      setShowLyrics((v) => !v);
                                    }}
                                    title={isId ? "Lirik Sinkron LRCLIB" : "LRCLIB Synced Lyrics"}
                                    style={{
                                      backgroundColor: showLyrics ? theme.accent : theme.inkSoft,
                                      color: showLyrics ? "#0B0E18" : theme.text2,
                                    }}
                                    className="tactile-press shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-semibold"
                                  >
                                    {isId ? "Lirik" : "Lyrics"}
                                  </button>
                                </div>
                                <p style={{ color: theme.text2 }} className="truncate text-[10.5px]">
                                  M83 · Hurry Up, We're Dreaming
                                </p>
                                <p style={{ color: theme.text3 }} className="text-[9px]">
                                  Spotify · Windows SMTC
                                </p>
                              </div>
                            </div>

                            {/* Interactive Seek Bar */}
                            <div className="flex items-center gap-2">
                              <span style={{ color: theme.text2 }} className="w-7 text-[9.5px] tabular-nums">
                                1:{String(Math.floor((progress / 100) * 59)).padStart(2, "0")}
                              </span>
                              <input
                                type="range"
                                min={0}
                                max={100}
                                value={Math.round(progress)}
                                onChange={(e) => {
                                  onUserInteract?.();
                                  setProgress(Number(e.target.value));
                                }}
                                aria-label="Seek track position"
                                style={{ accentColor: theme.accent }}
                                className="h-1 flex-1 cursor-pointer rounded-full"
                              />
                              <span style={{ color: theme.text2 }} className="w-7 text-right text-[9.5px] tabular-nums">
                                -2:19
                              </span>
                            </div>

                            {/* Transport Buttons */}
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onUserInteract?.();
                                  setShuffleOn((s) => !s);
                                }}
                                aria-label="Shuffle"
                                style={{
                                  color: shuffleOn ? theme.accent : theme.text2,
                                  backgroundColor: shuffleOn ? theme.inkSoft : "transparent",
                                }}
                                className="tactile-press flex h-6 w-6 items-center justify-center rounded-md"
                              >
                                <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onUserInteract?.();
                                  setProgress(12);
                                }}
                                aria-label="Previous"
                                style={{ color: theme.text1 }}
                                className="tactile-press flex h-7 w-7 items-center justify-center rounded-md hover:bg-white/[0.08]"
                              >
                                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onUserInteract?.();
                                  setIsPlaying((p) => !p);
                                }}
                                aria-label={isPlaying ? "Pause" : "Play"}
                                style={{
                                  backgroundColor: theme.inkMed,
                                  color: theme.text1,
                                }}
                                className="tactile-press flex h-8 w-8 items-center justify-center rounded-full"
                              >
                                {isPlaying ? (
                                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                                  </svg>
                                ) : (
                                  <svg className="h-3.5 w-3.5 translate-x-0.5" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M8 5v14l11-7z" />
                                  </svg>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onUserInteract?.();
                                  setProgress(68);
                                }}
                                aria-label="Next"
                                style={{ color: theme.text1 }}
                                className="tactile-press flex h-7 w-7 items-center justify-center rounded-md hover:bg-white/[0.08]"
                              >
                                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                                </svg>
                              </button>
                            </div>
                          </div>

                          {/* Hairline Divider */}
                          <div
                            aria-hidden="true"
                            style={{ backgroundColor: theme.border }}
                            className="hidden sm:block"
                          />

                          {/* Right Column: 7-Day Calendar OR Synced Lyrics (LRCLIB) */}
                          <div className="hidden flex-col justify-between sm:flex">
                            {showLyrics ? (
                              <div className="flex h-full flex-col justify-between">
                                <div className="flex items-center justify-between">
                                  <span
                                    style={{ color: theme.text3 }}
                                    className="text-[9px] font-semibold tracking-wider uppercase"
                                  >
                                    {isId ? "LIRIK SINKRON · LRCLIB" : "SYNCED LYRICS · LRCLIB"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setShowLyrics(false)}
                                    style={{ color: theme.text2 }}
                                    className="text-[10px] hover:opacity-100"
                                  >
                                    ✕
                                  </button>
                                </div>
                                <div className="my-auto space-y-2 py-2">
                                  <p className="text-[12px] font-bold leading-snug">
                                    {LYRIC_LINES[lyricIdx]}
                                  </p>
                                  <p style={{ color: theme.text2 }} className="text-[10.5px] leading-snug">
                                    {LYRIC_LINES[(lyricIdx + 1) % LYRIC_LINES.length]}
                                  </p>
                                </div>
                                <span style={{ color: theme.accent }} className="text-[9px] font-medium">
                                  ● {isPlaying ? "Live sync" : "Paused"}
                                </span>
                              </div>
                            ) : (
                              <div className="flex h-full flex-col justify-between gap-1.5">
                                <div className="flex items-center justify-between">
                                  <span
                                    style={{ color: theme.text2 }}
                                    className="text-[9.5px] font-semibold tracking-wider uppercase"
                                  >
                                    {isId ? "DESEMBER 2026" : "DECEMBER 2026"}
                                  </span>
                                  <span style={{ color: theme.accent }} className="text-[9px] font-semibold">
                                    Google Cal
                                  </span>
                                </div>

                                {/* 7-Day Strip */}
                                <div className="grid grid-cols-7 gap-0.5 text-center">
                                  {CALENDAR_DAYS.map((day) => {
                                    const active = selectedDay === day.num;
                                    return (
                                      <button
                                        key={day.num}
                                        type="button"
                                        onClick={() => {
                                          onUserInteract?.();
                                          setSelectedDay(day.num);
                                        }}
                                        style={{
                                          backgroundColor: active ? theme.accent : "transparent",
                                          color: active ? "#0B0E18" : theme.text1,
                                        }}
                                        className="tactile-press flex flex-col items-center rounded-md py-1"
                                      >
                                        <span className="text-[8px] opacity-75">{day.d[0]}</span>
                                        <span className="text-[10px] font-semibold tabular-nums">
                                          {day.num}
                                        </span>
                                        <span
                                          style={{
                                            backgroundColor: active ? "#0B0E18" : theme.accent,
                                            opacity: day.dot ? 1 : 0,
                                          }}
                                          className="mt-0.5 h-1 w-1 rounded-full"
                                        />
                                      </button>
                                    );
                                  })}
                                </div>

                                {/* Events for Selected Day */}
                                <div className="space-y-1">
                                  <div
                                    style={{ backgroundColor: theme.card, borderColor: theme.border }}
                                    className="flex items-center justify-between rounded-lg border px-2 py-1"
                                  >
                                    <div className="min-w-0">
                                      <p className="truncate text-[10px] font-semibold">
                                        {selectedDay === 14
                                          ? "Design Review"
                                          : selectedDay === 15
                                            ? "MSIX Store Release"
                                            : "Deep Work Block"}
                                      </p>
                                      <p style={{ color: theme.text2 }} className="text-[8.5px] tabular-nums">
                                        14:30 – 15:15 · Studio Meet
                                      </p>
                                    </div>
                                    <span
                                      style={{ backgroundColor: theme.accent }}
                                      className="h-4 w-1 shrink-0 rounded-full"
                                    />
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}

                      {/* 2. DASHBOARD PAGE (Weather · Quick Actions · Prayer/Schedule · Day Progress) */}
                      {activeTab === "Dashboard" && (
                        <motion.div
                          key="page-dashboard"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -3 }}
                          transition={{ duration: 0.16 }}
                          className="grid h-full grid-cols-2 gap-2 sm:grid-cols-4"
                        >
                          {/* Weather */}
                          <div
                            style={{
                              background: "linear-gradient(145deg, #1A3558 0%, #294E7C 100%)",
                              borderColor: theme.borderStrong,
                            }}
                            className="flex flex-col justify-between rounded-[11px] border p-2.5 text-[#F4EEE1]"
                          >
                            <span className="text-[9.5px] font-semibold opacity-85">Jakarta</span>
                            <span className="font-display text-2xl font-bold tabular-nums">28°C</span>
                            <span className="text-[9.5px] opacity-85">
                              {isId ? "Cerah Berawan" : "Partly Cloudy"}
                            </span>
                          </div>

                          {/* Quick Actions */}
                          <div
                            style={{ backgroundColor: theme.card, borderColor: theme.border }}
                            className="flex flex-col justify-between gap-1 rounded-[11px] border p-1.5"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                onUserInteract?.();
                                setKeepAwake((v) => !v);
                              }}
                              style={{
                                backgroundColor: keepAwake ? theme.inkMed : "transparent",
                              }}
                              className="tactile-press flex items-center justify-between rounded-md px-2 py-1.5 text-[10px] font-medium"
                            >
                              <span>{isId ? "Layar Aktif" : "Keep Awake"}</span>
                              <span
                                style={{ backgroundColor: keepAwake ? "#FBBF24" : theme.text3 }}
                                className="h-1.5 w-1.5 rounded-full"
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onUserInteract?.();
                                setMicMuted((v) => !v);
                              }}
                              style={{
                                backgroundColor: micMuted ? "rgba(248,113,113,0.18)" : "transparent",
                              }}
                              className="tactile-press flex items-center justify-between rounded-md px-2 py-1.5 text-[10px] font-medium"
                            >
                              <span>{isId ? "Mikrofon" : "Mic"}</span>
                              <span
                                style={{ color: micMuted ? "#F87171" : "#34D399" }}
                                className="text-[9px] font-semibold"
                              >
                                {micMuted ? "Muted" : "Live"}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onTriggerAlert?.({
                                  title: isId ? "Layar terkunci (Simulasi)" : "Lock PC (Simulated)",
                                  subtitle: "Win + L",
                                })
                              }
                              className="tactile-press flex items-center justify-between rounded-md px-2 py-1.5 text-[10px] font-medium hover:bg-white/[0.06]"
                            >
                              <span>{isId ? "Kunci PC" : "Lock PC"}</span>
                              <span style={{ color: theme.text3 }} className="text-[9px]">
                                Win+L
                              </span>
                            </button>
                          </div>

                          {/* Prayer / Next Milestone */}
                          <div
                            style={{ backgroundColor: theme.card, borderColor: theme.border }}
                            className="flex flex-col justify-between rounded-[11px] border p-2.5"
                          >
                            <span style={{ color: theme.text3 }} className="text-[9px] font-semibold uppercase">
                              {isId ? "SHOLAT" : "SCHEDULE"}
                            </span>
                            <div>
                              <p className="text-[10.5px] font-bold text-[#34D399]">
                                {isId ? "Ashar" : "Asr Prayer"}
                              </p>
                              <p className="font-display text-lg font-bold tabular-nums leading-tight">
                                15:18
                              </p>
                            </div>
                            <span style={{ color: theme.text2 }} className="text-[9.5px]">
                              {isId ? "1 jam 3 mnt lagi" : "In 1h 03m"}
                            </span>
                          </div>

                          {/* Day Progress */}
                          <div
                            style={{ backgroundColor: theme.card, borderColor: theme.border }}
                            className="flex flex-col justify-between rounded-[11px] border p-2.5"
                          >
                            <span style={{ color: theme.text3 }} className="text-[9px] font-semibold uppercase">
                              {isId ? "PROGRES HARI" : "DAY PROGRESS"}
                            </span>
                            <span className="font-display text-xl font-bold tabular-nums">63%</span>
                            <div>
                              <div
                                style={{ backgroundColor: theme.inkMed }}
                                className="h-1.5 w-full overflow-hidden rounded-full"
                              >
                                <div
                                  style={{
                                    width: "63%",
                                    background: "linear-gradient(90deg, #E8735F 0%, #34D399 60%, #60A5FA 100%)",
                                  }}
                                  className="h-full rounded-full"
                                />
                              </div>
                              <p style={{ color: theme.text2 }} className="mt-1 text-[9px] tabular-nums">
                                {isId ? "Layar 4j 12m" : "Screen 4h 12m"}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {/* 3. CONTROL PAGE (6 Toggle Tiles + Volume/Brightness + Output/Power) */}
                      {activeTab === "Control" && (
                        <motion.div
                          key="page-control"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -3 }}
                          transition={{ duration: 0.16 }}
                          className="grid h-full grid-cols-1 gap-2 sm:grid-cols-[1.35fr_1fr]"
                        >
                          {/* 2x3 Quick Toggle Grid */}
                          <div className="grid grid-cols-2 gap-1.5">
                            {(
                              [
                                ["wifi", "Wi-Fi", toggles.wifi ? "Studio 5G" : "Off"],
                                ["bt", "Bluetooth", toggles.bt ? "AirPods Pro" : "Off"],
                                ["dnd", isId ? "Fokus" : "Focus", toggles.dnd ? "On" : "Off"],
                                ["night", isId ? "Malam" : "Night Light", toggles.night ? "Warm" : "Off"],
                                ["awake", isId ? "Tetap Aktif" : "Keep Awake", toggles.awake ? "Active" : "Off"],
                                ["airplane", isId ? "Pesawat" : "Airplane", toggles.airplane ? "On" : "Off"],
                              ] as const
                            ).map(([key, label, sub]) => {
                              const on = toggles[key];
                              return (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() => {
                                    onUserInteract?.();
                                    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
                                  }}
                                  style={{
                                    backgroundColor: on
                                      ? theme.isDark
                                        ? "rgba(232, 115, 95, 0.2)"
                                        : "rgba(194, 69, 47, 0.14)"
                                      : theme.card,
                                    borderColor: on ? theme.accent : theme.border,
                                  }}
                                  className="tactile-press flex items-center justify-between rounded-[9px] border px-2.5 py-1.5 text-left"
                                >
                                  <div className="min-w-0">
                                    <p className="truncate text-[10.5px] font-semibold">{label}</p>
                                    <p style={{ color: theme.text2 }} className="truncate text-[9px]">
                                      {sub}
                                    </p>
                                  </div>
                                  <span
                                    style={{
                                      backgroundColor: on ? theme.accent : theme.inkMed,
                                    }}
                                    className="h-2 w-2 shrink-0 rounded-full"
                                  />
                                </button>
                              );
                            })}
                          </div>

                          {/* Sliders & Output/Power Card */}
                          <div
                            style={{ backgroundColor: theme.card, borderColor: theme.border }}
                            className="flex flex-col justify-between rounded-[11px] border p-2.5"
                          >
                            <div className="space-y-2">
                              <div>
                                <div className="mb-1 flex items-center justify-between text-[9.5px]">
                                  <span style={{ color: theme.text2 }}>Volume</span>
                                  <span className="font-semibold tabular-nums">{volume}%</span>
                                </div>
                                <input
                                  type="range"
                                  min={0}
                                  max={100}
                                  value={volume}
                                  onChange={(e) => {
                                    onUserInteract?.();
                                    setVolume(Number(e.target.value));
                                  }}
                                  aria-label="Master Volume"
                                  style={{ accentColor: theme.accent }}
                                  className="h-1.5 w-full cursor-pointer"
                                />
                              </div>

                              <div>
                                <div className="mb-1 flex items-center justify-between text-[9.5px]">
                                  <span style={{ color: theme.text2 }}>
                                    {isId ? "Kecerahan" : "Brightness"}
                                  </span>
                                  <span className="font-semibold tabular-nums">{brightness}%</span>
                                </div>
                                <input
                                  type="range"
                                  min={20}
                                  max={100}
                                  value={brightness}
                                  onChange={(e) => {
                                    onUserInteract?.();
                                    setBrightness(Number(e.target.value));
                                  }}
                                  aria-label="Screen Brightness"
                                  style={{ accentColor: theme.accent2 }}
                                  className="h-1.5 w-full cursor-pointer"
                                />
                              </div>
                            </div>

                            <div className="mt-2 grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onUserInteract?.();
                                  setAudioIdx((i) => (i + 1) % audioOutputs.length);
                                }}
                                style={{ backgroundColor: theme.inkSoft, borderColor: theme.border }}
                                className="tactile-press truncate rounded-md border px-2 py-1 text-[9.5px] font-medium"
                              >
                                {audioOutputs[audioIdx]}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onUserInteract?.();
                                  setPowerIdx((i) => (i + 1) % powerModes.length);
                                }}
                                style={{ backgroundColor: theme.inkSoft, borderColor: theme.border }}
                                className="tactile-press truncate rounded-md border px-2 py-1 text-[9.5px] font-medium"
                              >
                                {powerModes[powerIdx]}
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {/* 4. FOCUS PAGE (Ring + Pomodoro/Timer/Stopwatch/Breathe + Water + EyeCare) */}
                      {activeTab === "Focus" && (
                        <motion.div
                          key="page-focus"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -3 }}
                          transition={{ duration: 0.16 }}
                          className="flex h-full items-center gap-3.5"
                        >
                          {/* Circular Progress Ring */}
                          <div className="relative flex h-[96px] w-[96px] shrink-0 items-center justify-center">
                            <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                              <circle
                                cx="50"
                                cy="50"
                                r="42"
                                fill="none"
                                stroke={theme.inkMed}
                                strokeWidth="6"
                              />
                              <motion.circle
                                cx="50"
                                cy="50"
                                r="42"
                                fill="none"
                                stroke={focusMode === "Breathe" ? "#34D399" : theme.accent}
                                strokeWidth="6"
                                strokeLinecap="round"
                                strokeDasharray={264}
                                animate={{
                                  strokeDashoffset:
                                    focusMode === "Breathe"
                                      ? breatheStep === 0 || breatheStep === 1
                                        ? 40
                                        : 200
                                      : 264 - (264 * (focusSec % 1500)) / 1500,
                                }}
                                transition={SPRINGS.glide}
                              />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                              <span className="font-display text-[17px] font-bold tabular-nums leading-none">
                                {focusMode === "Breathe" ? "4-4-4-4" : fmtMinSec(focusSec)}
                              </span>
                              <span style={{ color: theme.text2 }} className="mt-1 text-[9px]">
                                {focusMode === "Breathe"
                                  ? breatheLabels[breatheStep]
                                  : focusMode}
                              </span>
                            </div>
                          </div>

                          {/* Controls & Wellness */}
                          <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                            <div className="flex flex-wrap items-center justify-between gap-1">
                              <div className="flex flex-wrap gap-1">
                                {(["Pomodoro", "Timer", "Stopwatch", "Breathe"] as const).map((m) => (
                                  <button
                                    key={m}
                                    type="button"
                                    onClick={() => {
                                      onUserInteract?.();
                                      setFocusMode(m);
                                      if (m === "Pomodoro") setFocusSec(25 * 60);
                                      if (m === "Timer") setFocusSec(10 * 60);
                                      if (m === "Stopwatch") setFocusSec(0);
                                    }}
                                    style={{
                                      backgroundColor: focusMode === m ? theme.accent : theme.inkSoft,
                                      color: focusMode === m ? "#0B0E18" : theme.text2,
                                    }}
                                    className="tactile-press rounded-md px-2 py-0.5 text-[9.5px] font-semibold"
                                  >
                                    {m === "Breathe" && isId ? "Napas" : m}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-[10px]">
                              <div
                                style={{ backgroundColor: theme.card, borderColor: theme.border }}
                                className="inline-flex items-center gap-1.5 rounded-md border px-2 py-1"
                              >
                                <svg
                                  aria-hidden="true"
                                  className="h-3 w-3 text-[#60A5FA]"
                                  viewBox="0 0 24 24"
                                  fill="currentColor"
                                >
                                  <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                                </svg>
                                <span className="tabular-nums font-semibold">{waterGlasses}/8</span>
                                <button
                                  type="button"
                                  onClick={() => setWaterGlasses((g) => Math.max(0, g - 1))}
                                  aria-label="Remove water glass"
                                  className="px-1 opacity-75 hover:opacity-100"
                                >
                                  −
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setWaterGlasses((g) => Math.min(12, g + 1))}
                                  aria-label="Add water glass"
                                  className="px-1 text-[#60A5FA] hover:opacity-100"
                                >
                                  +
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => setEyeCare((v) => !v)}
                                style={{
                                  backgroundColor: eyeCare ? "rgba(52,211,153,0.16)" : theme.inkSoft,
                                  color: eyeCare ? "#34D399" : theme.text2,
                                }}
                                className="tactile-press rounded-md px-2 py-1 text-[9.5px] font-semibold"
                              >
                                20-20-20 {eyeCare ? "ON" : "OFF"}
                              </button>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onUserInteract?.();
                                  setFocusRunning((r) => !r);
                                }}
                                style={{ backgroundColor: theme.accent, color: "#0B0E18" }}
                                className="tactile-press rounded-md px-3.5 py-1.5 text-[10.5px] font-bold"
                              >
                                {focusRunning
                                  ? isId
                                    ? "Jeda"
                                    : "Pause"
                                  : isId
                                    ? "Mulai"
                                    : "Start"}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onUserInteract?.();
                                  setFocusRunning(false);
                                  setFocusSec(25 * 60);
                                }}
                                style={{ backgroundColor: theme.inkSoft, color: theme.text1 }}
                                className="tactile-press rounded-md px-3 py-1.5 text-[10.5px] font-medium"
                              >
                                Reset
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {/* 5. TASKS PAGE (Real 3-Column Kanban Board: Belum · Dikerjakan · Selesai) */}
                      {activeTab === "Tasks" && (
                        <motion.div
                          key="page-tasks"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -3 }}
                          transition={{ duration: 0.16 }}
                          className="flex h-full flex-col gap-2"
                        >
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={newTaskText}
                              onChange={(e) => setNewTaskText(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleAddTask();
                              }}
                              placeholder={
                                isId
                                  ? "Kartu baru… mis. Rapat 15:00"
                                  : "Add card… e.g. Sprint Sync 15:00"
                              }
                              style={{
                                backgroundColor: theme.field,
                                borderColor: theme.border,
                                color: theme.text1,
                              }}
                              className="h-7 flex-1 rounded-md border px-2.5 text-[10.5px] outline-none placeholder:opacity-50"
                            />
                            <button
                              type="button"
                              onClick={handleAddTask}
                              style={{ backgroundColor: theme.accent, color: "#0B0E18" }}
                              className="tactile-press h-7 rounded-md px-2.5 text-[10px] font-bold"
                            >
                              +
                            </button>
                          </div>

                          <div className="grid flex-1 grid-cols-3 gap-1.5">
                            {(
                              [
                                ["todo", isId ? "Belum" : "To Do", theme.text3],
                                ["doing", isId ? "Dikerjakan" : "Doing", theme.accent],
                                ["done", isId ? "Selesai" : "Done", "#34D399"],
                              ] as const
                            ).map(([colKey, colLabel, dotColor]) => {
                              const colItems = tasks.filter((t) => t.col === colKey);
                              return (
                                <div
                                  key={colKey}
                                  style={{ backgroundColor: theme.inkSoft }}
                                  className="flex flex-col rounded-[8px] p-1.5"
                                >
                                  <div className="mb-1.5 flex items-center gap-1">
                                    <span
                                      style={{ backgroundColor: dotColor }}
                                      className="h-1.5 w-1.5 rounded-full"
                                    />
                                    <span className="text-[9.5px] font-semibold">{colLabel}</span>
                                    <span style={{ color: theme.text3 }} className="text-[9px] tabular-nums">
                                      {colItems.length}
                                    </span>
                                  </div>
                                  <div className="space-y-1">
                                    {colItems.map((card) => (
                                      <button
                                        key={card.id}
                                        type="button"
                                        onClick={() => cycleTaskCol(card.id)}
                                        title={isId ? "Klik untuk geser kolom" : "Click to move column"}
                                        style={{
                                          backgroundColor: theme.card,
                                          borderColor: theme.border,
                                          opacity: card.col === "done" ? 0.72 : 1,
                                        }}
                                        className="tactile-press w-full rounded-[6px] border p-1.5 text-left"
                                      >
                                        <p
                                          className={`text-[9.5px] font-medium leading-tight ${
                                            card.col === "done" ? "line-through opacity-70" : ""
                                          }`}
                                        >
                                          {card.text}
                                        </p>
                                        {card.due && (
                                          <span
                                            style={{ color: theme.text2 }}
                                            className="mt-1 inline-block text-[8.5px] tabular-nums"
                                          >
                                            {card.due}
                                          </span>
                                        )}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}

                      {/* 6. NOTES PAGE (Quick Notes & Interactive Flashcards) */}
                      {activeTab === "Notes" && (
                        <motion.div
                          key="page-notes"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -3 }}
                          transition={{ duration: 0.16 }}
                          className="flex h-full flex-col gap-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span style={{ color: theme.text2 }} className="text-[10px]">
                              {isId
                                ? "Klik kartu untuk membalik flashcard"
                                : "Click any card to flip flashcard"}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                onUserInteract?.();
                                const allFlipped = flashcards.every((f) => flippedIds[f.id]);
                                const next: Record<string, boolean> = {};
                                flashcards.forEach((f) => {
                                  next[f.id] = !allFlipped;
                                });
                                setFlippedIds(next);
                              }}
                              style={{ backgroundColor: theme.inkSoft, color: theme.text1 }}
                              className="tactile-press rounded-md px-2 py-0.5 text-[9.5px] font-semibold"
                            >
                              {isId ? "Balik Semua" : "Flip All"}
                            </button>
                          </div>
                          <div className="space-y-1.5">
                            {flashcards.map((card) => {
                              const flipped = Boolean(flippedIds[card.id]);
                              return (
                                <button
                                  key={card.id}
                                  type="button"
                                  onClick={() => {
                                    onUserInteract?.();
                                    setFlippedIds((prev) => ({
                                      ...prev,
                                      [card.id]: !prev[card.id],
                                    }));
                                  }}
                                  style={{ backgroundColor: theme.card, borderColor: theme.border }}
                                  className="tactile-press flex w-full items-center justify-between gap-2 rounded-[8px] border px-2.5 py-2 text-left"
                                >
                                  <span
                                    style={{ color: flipped ? "#34D399" : theme.text1 }}
                                    className="truncate text-[10.5px] font-medium"
                                  >
                                    {flipped ? card.a : card.q}
                                  </span>
                                  <span
                                    style={{ backgroundColor: theme.inkSoft, color: theme.text2 }}
                                    className="shrink-0 rounded px-1.5 py-0.5 text-[8.5px] font-semibold"
                                  >
                                    {flipped ? (isId ? "Jawab" : "Answer") : card.badge}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}

                      {/* 7. SHELF & CLIPBOARD PAGE */}
                      {activeTab === "Shelf" && (
                        <motion.div
                          key="page-shelf"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -3 }}
                          transition={{ duration: 0.16 }}
                          className="grid h-full grid-cols-[1fr_92px] gap-2"
                        >
                          {shelfSubTab === "shelf" ? (
                            <div className="flex flex-wrap content-start gap-1.5">
                              {shelfFiles.map((file) => (
                                <div
                                  key={file.name}
                                  style={{ backgroundColor: theme.card, borderColor: theme.border }}
                                  className="flex w-[76px] flex-col items-center rounded-[9px] border p-2 text-center"
                                >
                                  <span
                                    style={{ backgroundColor: file.color }}
                                    className="flex h-7 w-7 items-center justify-center rounded-md text-[9px] font-bold text-[#0B0E18]"
                                  >
                                    {file.ext}
                                  </span>
                                  <span className="mt-1.5 w-full truncate text-[9.5px] font-medium">
                                    {file.name}
                                  </span>
                                  <span style={{ color: theme.text3 }} className="text-[8.5px]">
                                    {file.size}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="space-y-1.5">
                              {clipItems.map((clip) => (
                                <button
                                  key={clip.id}
                                  type="button"
                                  onClick={() => {
                                    onUserInteract?.();
                                    setCopiedClipId(clip.id);
                                    window.setTimeout(() => setCopiedClipId(null), 1200);
                                  }}
                                  style={{ backgroundColor: theme.card, borderColor: theme.border }}
                                  className="tactile-press flex w-full items-center justify-between gap-2 rounded-[8px] border px-2 py-1.5 text-left"
                                >
                                  <span className="truncate text-[10px] font-medium">
                                    {copiedClipId === clip.id
                                      ? isId
                                        ? "Disalin ulang!"
                                        : "Copied!"
                                      : clip.text}
                                  </span>
                                  <span style={{ color: clip.pinned ? theme.accent : theme.text3 }} className="shrink-0 text-[9px]">
                                    {clip.age}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}

                          {/* Right Switcher & Create ZIP */}
                          <div className="flex flex-col justify-between gap-1.5">
                            <div
                              style={{ backgroundColor: theme.inkSoft }}
                              className="grid grid-cols-2 rounded-[7px] p-0.5"
                            >
                              {(["shelf", "clip"] as const).map((sub) => (
                                <button
                                  key={sub}
                                  type="button"
                                  onClick={() => {
                                    onUserInteract?.();
                                    setShelfSubTab(sub);
                                  }}
                                  style={{
                                    backgroundColor: shelfSubTab === sub ? theme.card : "transparent",
                                    color: shelfSubTab === sub ? theme.text1 : theme.text2,
                                  }}
                                  className="rounded-[5px] py-1 text-[9.5px] font-semibold"
                                >
                                  {sub === "shelf"
                                    ? isId
                                      ? "Rak"
                                      : "Shelf"
                                    : isId
                                      ? "Klip"
                                      : "Clip"}
                                </button>
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={handleCreateZip}
                              style={{
                                borderColor: zipDone ? "#34D399" : theme.borderStrong,
                                backgroundColor: zipDone ? "rgba(52,211,153,0.16)" : "transparent",
                              }}
                              className="tactile-press flex flex-1 flex-col items-center justify-center rounded-[9px] border border-dashed p-2 text-center"
                            >
                              <span className="text-[10px] font-semibold">
                                {zipDone
                                  ? "ZIP Ready"
                                  : isId
                                    ? "Buat .ZIP"
                                    : "Create .ZIP"}
                              </span>
                              <span style={{ color: theme.text3 }} className="text-[8.5px]">
                                {shelfFiles.length} files
                              </span>
                            </button>
                          </div>
                        </motion.div>
                      )}

                      {/* 8. STATS PAGE (CPU · RAM · NET · STORAGE DRIVE CYCLER) */}
                      {activeTab === "Stats" && (
                        <motion.div
                          key="page-stats"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -3 }}
                          transition={{ duration: 0.16 }}
                          className="grid h-full grid-cols-2 gap-2 sm:grid-cols-4"
                        >
                          {[
                            { label: "CPU", val: "14%", sub: isId ? "Beban Sistem" : "System Load", pct: 14, color: "#60A5FA" },
                            { label: isId ? "MEMORI" : "MEMORY", val: "42%", sub: "6.7 / 16 GB", pct: 42, color: "#34D399" },
                            { label: isId ? "JARINGAN" : "NETWORK", val: "12.4", sub: "MB/s ↓ · 2.1 ↑", pct: 56, color: theme.accent },
                          ].map((stat) => (
                            <div
                              key={stat.label}
                              style={{ backgroundColor: theme.card, borderColor: theme.border }}
                              className="flex flex-col justify-between rounded-[11px] border p-2.5"
                            >
                              <span style={{ color: theme.text3 }} className="text-[8.5px] font-semibold">
                                {stat.label}
                              </span>
                              <span className="font-display text-lg font-bold tabular-nums">
                                {stat.val}
                              </span>
                              <div>
                                <p style={{ color: theme.text2 }} className="mb-1 text-[8.5px]">
                                  {stat.sub}
                                </p>
                                <div
                                  style={{ backgroundColor: theme.inkMed }}
                                  className="h-1.5 w-full overflow-hidden rounded-full"
                                >
                                  <div
                                    style={{ width: `${stat.pct}%`, backgroundColor: stat.color }}
                                    className="h-full rounded-full"
                                  />
                                </div>
                              </div>
                            </div>
                          ))}

                          {/* Clickable Storage Drive Cycler */}
                          <button
                            type="button"
                            onClick={() => {
                              onUserInteract?.();
                              setDriveIdx((i) => i + 1);
                            }}
                            style={{ backgroundColor: theme.card, borderColor: theme.border }}
                            className="tactile-press flex flex-col justify-between rounded-[11px] border p-2.5 text-left"
                          >
                            <div className="flex items-center justify-between">
                              <span style={{ color: theme.text3 }} className="text-[8.5px] font-semibold">
                                {isId ? "DISK" : "STORAGE"}
                              </span>
                              <span style={{ color: theme.accent }} className="text-[8.5px]">↻</span>
                            </div>
                            <span className="font-display text-lg font-bold tabular-nums">
                              {drive.pct}%
                            </span>
                            <div>
                              <p style={{ color: theme.text2 }} className="mb-1 truncate text-[8.5px]">
                                {drive.label}
                              </p>
                              <div
                                style={{ backgroundColor: theme.inkMed }}
                                className="h-1.5 w-full overflow-hidden rounded-full"
                              >
                                <div
                                  style={{ width: `${drive.pct}%`, backgroundColor: theme.accent2 }}
                                  className="h-full rounded-full transition-[width] duration-200"
                                />
                              </div>
                            </div>
                          </button>
                        </motion.div>
                      )}

                      {/* 9. AI PAGE (Local Ollama / CLI / BYOK + Translate Clip) */}
                      {activeTab === "Ai" && (
                        <motion.div
                          key="page-ai"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -3 }}
                          transition={{ duration: 0.16 }}
                          className="flex h-full flex-col gap-1.5"
                        >
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={aiInput}
                              onChange={(e) => setAiInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleSendAi();
                              }}
                              placeholder={
                                isId
                                  ? "Tanya AI apa saja… (Ollama / BYOK)"
                                  : "Ask AI anything… (Ollama / BYOK)"
                              }
                              style={{
                                backgroundColor: theme.field,
                                borderColor: theme.border,
                                color: theme.text1,
                              }}
                              className="h-7 flex-1 rounded-md border px-2.5 text-[10.5px] outline-none placeholder:opacity-50"
                            />
                            <button
                              type="button"
                              onClick={() => handleSendAi()}
                              style={{ backgroundColor: theme.accent, color: "#0B0E18" }}
                              className="tactile-press h-7 rounded-md px-2.5 text-[10px] font-bold"
                            >
                              →
                            </button>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleSendAi(
                                  isId ? "Terjemahkan isi klip terakhir" : "Translate latest clipboard",
                                )
                              }
                              style={{ backgroundColor: theme.inkSoft, color: theme.text1 }}
                              className="tactile-press rounded-md px-2 py-0.5 text-[9.5px] font-medium"
                            >
                              {isId ? "Terjemah Klip" : "Translate Clip"}
                            </button>
                            <span style={{ color: theme.text3 }} className="text-[9px]">
                              Ollama · CLI · BYOK · MCP
                            </span>
                          </div>

                          <div className="flex-1 space-y-1 overflow-y-auto">
                            {aiMessages.slice(-2).map((msg, idx) => (
                              <div
                                key={idx}
                                style={{ backgroundColor: theme.card, borderColor: theme.border }}
                                className="flex gap-2 rounded-[8px] border px-2 py-1.5 text-[10px]"
                              >
                                <span
                                  style={{ color: msg.isUser ? theme.text2 : theme.accent }}
                                  className="w-12 shrink-0 font-bold"
                                >
                                  {msg.role}
                                </span>
                                <span className="leading-snug">{msg.text}</span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      {/* 10. DEV PAGE (GitHub PR & CI Monitor) */}
                      {activeTab === "Dev" && (
                        <motion.div
                          key="page-dev"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -3 }}
                          transition={{ duration: 0.16 }}
                          className="flex h-full flex-col gap-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <span className="rounded px-1.5 py-0.5 text-[9px] font-semibold bg-[#34D399]/15 text-[#34D399]">
                                2 Passing
                              </span>
                              <span className="rounded px-1.5 py-0.5 text-[9px] font-semibold bg-[#60A5FA]/15 text-[#60A5FA]">
                                1 Review
                              </span>
                            </div>
                            <span style={{ color: theme.text3 }} className="text-[9px]">
                              achell-desktop
                            </span>
                          </div>

                          <div className="space-y-1">
                            {[
                              { title: "feat(island): concave ear fillets & SpringEase", ref: "#142 · CI Passing · @aziz", badge: "Approved", dot: "#34D399", badgeColor: "#34D399" },
                              { title: "fix(dock): SHAppBarMessage multimon inset", ref: "#139 · Running checks · @maya", badge: "Review", dot: "#FBBF24", badgeColor: "#60A5FA" },
                              { title: "chore(msix): ReadyToRun ARM64 bundle", ref: "#135 · CI Passing · @raka", badge: "Merged", dot: "#34D399", badgeColor: theme.text2 },
                            ].map((pr) => (
                              <div
                                key={pr.title}
                                style={{ backgroundColor: theme.card, borderColor: theme.border }}
                                className="flex items-center justify-between gap-2 rounded-[8px] border px-2.5 py-1.5"
                              >
                                <div className="flex min-w-0 items-center gap-2">
                                  <span
                                    style={{ backgroundColor: pr.dot }}
                                    className="h-2 w-2 shrink-0 rounded-full"
                                  />
                                  <div className="min-w-0">
                                    <p className="truncate text-[10px] font-semibold">{pr.title}</p>
                                    <p style={{ color: theme.text2 }} className="truncate text-[8.5px]">
                                      {pr.ref}
                                    </p>
                                  </div>
                                </div>
                                <span
                                  style={{ backgroundColor: theme.inkSoft, color: pr.badgeColor }}
                                  className="shrink-0 rounded px-1.5 py-0.5 text-[8.5px] font-semibold"
                                >
                                  {pr.badge}
                                </span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* EarRight concave fillet */}
        <svg
          width="11"
          height="11"
          viewBox="0 0 12 12"
          aria-hidden="true"
          className="-ml-[1px] shrink-0 transition-colors duration-200"
        >
          <path d="M0,0 H12 A12,12 0 0 0 0,12 Z" fill={theme.shell} />
        </svg>
      </div>
    </div>
  );
}
