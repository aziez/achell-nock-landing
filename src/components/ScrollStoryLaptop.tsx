import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionConfig } from "motion/react";
import { ACHELL_THEMES, type AchellThemeId } from "@/lib/motion";
import { initMaskedReveals } from "@/lib/maskedReveal";
import type { IslandAlertData, IslandTabId } from "./achell/AchellIslandUI";
import type { DockMode } from "./achell/ChellDockUI";
import { LaptopStageFrame, type WallpaperId } from "./achell/LaptopStageFrame";

interface StoryChapter {
  readonly id: string;
  readonly num: string;
  readonly tab: IslandTabId;
  readonly title: string;
  readonly desc: string;
}

interface StoryCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  takeControlBadge: string;
  resumeTour: string;
  playTour: string;
  stopTour: string;
  fullscreenCta: string;
  toolbar: {
    theme: string;
    wallpaper: string;
    notch: string;
    notchOpen: string;
    notchClosed: string;
    dock: string;
    dockBar: string;
    dockFloat: string;
    notify: string;
    dropPdf: string;
  };
  wallpapers: {
    obsidian: string;
    senja: string;
    paper: string;
  };
  chapters: ReadonlyArray<StoryChapter>;
}

interface ScrollStoryLaptopProps {
  locale: "en" | "id";
  copy: StoryCopy;
  laptopHref?: string;
  standalone?: boolean;
}

const TOUR_STEPS: Array<{
  tab: IslandTabId;
  expanded: boolean;
  launcher: boolean;
  dock: DockMode;
  cursor: { x: number; y: number; labelEn: string; labelId: string };
}> = [
  {
    tab: "Now",
    expanded: true,
    launcher: false,
    dock: "bar",
    cursor: { x: 50, y: 12, labelEn: "Expand Notch", labelId: "Buka Notch" },
  },
  {
    tab: "Control",
    expanded: true,
    launcher: false,
    dock: "bar",
    cursor: { x: 24, y: 20, labelEn: "Quick Controls", labelId: "Kontrol Cepat" },
  },
  {
    tab: "Focus",
    expanded: true,
    launcher: false,
    dock: "floating",
    cursor: { x: 24, y: 27, labelEn: "Focus & Breathe", labelId: "Fokus & Napas" },
  },
  {
    tab: "Tasks",
    expanded: true,
    launcher: false,
    dock: "floating",
    cursor: { x: 24, y: 33, labelEn: "Kanban Board", labelId: "Papan Kanban" },
  },
  {
    tab: "Shelf",
    expanded: true,
    launcher: false,
    dock: "floating",
    cursor: { x: 24, y: 46, labelEn: "File Shelf & ZIP", labelId: "Rak File & ZIP" },
  },
  {
    tab: "Dashboard",
    expanded: false,
    launcher: true,
    dock: "bar",
    cursor: { x: 40, y: 92, labelEn: "Instant Launcher", labelId: "Launcher Instan" },
  },
];

export function ScrollStoryLaptop({
  locale,
  copy,
  laptopHref,
  standalone = false,
}: ScrollStoryLaptopProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const laptopTiltRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [chapterIdx, setChapterIdx] = useState(0);
  const [userTookControl, setUserTookControl] = useState(false);

  // Live Achell OS simulation state
  const [themeId, setThemeId] = useState<AchellThemeId>("dark");
  const [wallpaper, setWallpaper] = useState<WallpaperId>("obsidian");
  const [expanded, setExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState<IslandTabId>("Now");
  const [dockMode, setDockMode] = useState<DockMode>("bar");
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [pdfDropOpen, setPdfDropOpen] = useState(false);
  const [activeAppId, setActiveAppId] = useState("vscode");
  const [alert, setAlert] = useState<IslandAlertData | null>(null);
  const alertTimerRef = useRef<number | null>(null);

  // Optional Stageshow auto-tour cursor
  const [tourRunning, setTourRunning] = useState(false);
  const [tourCursor, setTourCursor] = useState<{
    x: number;
    y: number;
    visible: boolean;
    pressing?: boolean;
    label?: string;
  }>({ x: 50, y: 12, visible: false });

  const userTookControlRef = useRef(userTookControl);

  useEffect(() => {
    userTookControlRef.current = userTookControl;
  }, [userTookControl]);

  const triggerAlert = useCallback((nextAlert: IslandAlertData) => {
    if (alertTimerRef.current) window.clearTimeout(alertTimerRef.current);
    setExpanded(false);
    setAlert(nextAlert);
    alertTimerRef.current = window.setTimeout(() => {
      setAlert(null);
    }, 3000);
  }, []);

  const applyChapter = useCallback(
    (idx: number) => {
      const ch = copy.chapters[idx];
      if (!ch) return;
      setChapterIdx(idx);
      setAlert(null);
      setPdfDropOpen(false);
      if (ch.id === "dock") {
        setExpanded(false);
        setLauncherOpen(true);
        setDockMode("floating");
      } else {
        setLauncherOpen(false);
        setExpanded(true);
        setActiveTab(ch.tab);
        if (ch.id === "now") setDockMode("bar");
      }
    },
    [copy.chapters],
  );

  const handleUserInteract = useCallback(() => {
    setUserTookControl(true);
    setTourRunning(false);
    setTourCursor((c) => ({ ...c, visible: false }));
  }, []);

  // Guided auto-tour loop (stageshow choreography) — yields immediately on user click
  useEffect(() => {
    if (!tourRunning) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let stepIndex = 0;
    const runStep = () => {
      const step = TOUR_STEPS[stepIndex % TOUR_STEPS.length]!;
      setTourCursor({
        x: step.cursor.x,
        y: step.cursor.y,
        visible: true,
        pressing: false,
        label: locale === "id" ? step.cursor.labelId : step.cursor.labelEn,
      });

      window.setTimeout(() => {
        setTourCursor((prev) => ({ ...prev, pressing: true }));
        setExpanded(step.expanded);
        setActiveTab(step.tab);
        setLauncherOpen(step.launcher);
        setDockMode(step.dock);
        setChapterIdx(Math.min(stepIndex, copy.chapters.length - 1));
      }, 650);

      window.setTimeout(() => {
        setTourCursor((prev) => ({ ...prev, pressing: false }));
      }, 900);

      stepIndex += 1;
    };

    runStep();
    const id = window.setInterval(runStep, 2800);
    return () => {
      window.clearInterval(id);
      setTourCursor((c) => ({ ...c, visible: false }));
    };
  }, [tourRunning, locale, copy.chapters.length]);

  // GSAP ScrollTrigger Sticky Narrative Sync (Zero empty pin-spacer void, zero clipping!)
  useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const revealCleanup = sectionRef.current
      ? initMaskedReveals(sectionRef.current)
      : () => {};

    if (standalone || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => revealCleanup();
    }

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const tiltEl = laptopTiltRef.current;
      if (tiltEl) {
        gsap.fromTo(
          tiltEl,
          { rotateX: 7, scale: 0.95, y: 16 },
          {
            rotateX: 0,
            scale: 1,
            y: 0,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 82%",
              end: "top 20%",
              scrub: 0.55,
            },
          },
        );
      }

      chapterRefs.current.forEach((node, idx) => {
        if (!node) return;
        ScrollTrigger.create({
          trigger: node,
          start: "top 58%",
          end: "bottom 42%",
          onEnter: () => {
            if (!userTookControlRef.current) applyChapter(idx);
          },
          onEnterBack: () => {
            if (!userTookControlRef.current) applyChapter(idx);
          },
        });
      });
    });

    return () => {
      mm.revert();
      revealCleanup();
    };
  }, [standalone, applyChapter]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="experience"
        ref={sectionRef}
        className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        {/* Editorial Section Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#E8735F] uppercase">
              {copy.eyebrow}
            </p>
            <h2
              data-masked-reveal
              className="type-headline mt-3 text-3xl font-bold text-[#F4EEE1] sm:text-5xl"
            >
              {copy.title}
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#AEB5C8]">
              {copy.subtitle}
            </p>
          </div>

          {!standalone && laptopHref && (
            <a
              href={laptopHref}
              className="tactile-press inline-flex min-h-[40px] w-fit shrink-0 items-center gap-1.5 rounded-md border border-[#F4EEE1]/14 bg-[#151B2A] px-3.5 text-xs font-semibold text-[#F4EEE1] hover:border-[#F4EEE1]/30"
            >
              <span>{copy.fullscreenCta}</span>
              <span aria-hidden="true">→</span>
            </a>
          )}
        </div>

        {/* Sticky Narrative Split (Left scrolling chapters · Right sticky full-visible Laptop) */}
        <div
          className={`mt-10 grid grid-cols-1 items-start gap-8 ${
            standalone ? "mx-auto max-w-5xl" : "lg:grid-cols-[340px_1fr] lg:gap-10"
          }`}
        >
          {/* Chapter List */}
          <div
            className={
              standalone
                ? "grid grid-cols-2 gap-2 sm:grid-cols-5"
                : "order-2 flex flex-col gap-3 lg:order-1 lg:gap-6 lg:py-4"
            }
          >
            {copy.chapters.map((chapter, idx) => {
              const active = chapterIdx === idx;
              return (
                <button
                  key={chapter.id}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => {
                    handleUserInteract();
                    applyChapter(idx);
                  }}
                  className={`tactile-press group w-full rounded-xl border text-left transition-colors duration-150 ${
                    standalone ? "p-3" : "p-4 lg:p-5"
                  } ${
                    active
                      ? "border-[#E8735F]/55 bg-[#151B2A] shadow-[0_12px_32px_-12px_rgba(0,0,0,0.6)]"
                      : "border-[#F4EEE1]/[0.08] bg-[#101524]/70 hover:border-[#F4EEE1]/18 hover:bg-[#151B2A]/85"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[11px] font-bold tabular-nums ${
                        active ? "text-[#E8735F]" : "text-[#8D96AE]"
                      }`}
                    >
                      {chapter.num}
                    </span>
                    {active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#E8735F]" />
                    )}
                  </div>
                  <h3
                    className={`mt-2 font-display text-sm font-bold leading-snug sm:text-[15px] ${
                      active ? "text-[#F4EEE1]" : "text-[#AEB5C8] group-hover:text-[#F4EEE1]"
                    }`}
                  >
                    {chapter.title}
                  </h3>
                  {!standalone && (
                    <p
                      className={`mt-2 text-xs leading-relaxed ${
                        active ? "text-[#AEB5C8]" : "text-[#8D96AE]"
                      }`}
                    >
                      {chapter.desc}
                    </p>
                  )}
                </button>
              );
            })}

            {userTookControl && !standalone && (
              <button
                type="button"
                onClick={() => setUserTookControl(false)}
                className="w-fit text-xs font-semibold text-[#E8735F] hover:underline"
              >
                ↺ {copy.takeControlBadge} · Sync scroll
              </button>
            )}
          </div>

          {/* Right: Native Sticky Full-Visible Laptop + Direct Hardware Controls */}
          <div className={standalone ? "w-full" : "order-1 lg:order-2 lg:sticky lg:top-22"}>
            {/* Compact Hardware & OS Controls attached directly above Laptop */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F4EEE1]/[0.09] bg-[#121726]/90 px-3 py-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {/* Real Achell Theme Switcher (ThemePalette.cs) */}
                <div
                  role="group"
                  aria-label={copy.toolbar.theme}
                  className="flex items-center rounded-md border border-[#F4EEE1]/10 bg-[#0B0E18] p-0.5"
                >
                  {(["dark", "light", "warm"] as const).map((id) => {
                    const t = ACHELL_THEMES[id];
                    const active = themeId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          handleUserInteract();
                          setThemeId(id);
                        }}
                        className={`tactile-press flex min-h-[30px] items-center gap-1.5 rounded-[5px] px-2 text-[11px] font-medium ${
                          active
                            ? "bg-[#F4EEE1] text-[#0B0E18]"
                            : "text-[#AEB5C8] hover:text-[#F4EEE1]"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: t.shell, borderColor: t.accent }}
                          className="h-2 w-2 rounded-full border"
                        />
                        <span>{locale === "id" ? t.nameId : t.nameEn}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Desktop Wallpaper Switcher */}
                <div
                  role="group"
                  aria-label={copy.toolbar.wallpaper}
                  className="flex items-center rounded-md border border-[#F4EEE1]/10 bg-[#0B0E18] p-0.5"
                >
                  {(
                    [
                      ["obsidian", copy.wallpapers.obsidian],
                      ["senja", copy.wallpapers.senja],
                      ["paper", copy.wallpapers.paper],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        handleUserInteract();
                        setWallpaper(id);
                      }}
                      className={`tactile-press min-h-[30px] rounded-[5px] px-2 text-[11px] font-medium ${
                        wallpaper === id
                          ? "bg-[#1E2638] text-[#F4EEE1]"
                          : "text-[#AEB5C8] hover:text-[#F4EEE1]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Quick Actions */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    handleUserInteract();
                    setExpanded((v) => !v);
                    setAlert(null);
                  }}
                  className="tactile-press min-h-[32px] rounded-md border border-[#F4EEE1]/12 bg-[#151B2A] px-2.5 text-[11px] font-medium text-[#F4EEE1] hover:border-[#F4EEE1]/25"
                >
                  {copy.toolbar.notch}:{" "}
                  <span className="text-[#E8735F]">
                    {expanded ? copy.toolbar.notchOpen : copy.toolbar.notchClosed}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleUserInteract();
                    setDockMode((m) => (m === "bar" ? "floating" : "bar"));
                  }}
                  className="tactile-press min-h-[32px] rounded-md border border-[#F4EEE1]/12 bg-[#151B2A] px-2.5 text-[11px] font-medium text-[#F4EEE1] hover:border-[#F4EEE1]/25"
                >
                  {copy.toolbar.dock}:{" "}
                  <span className="text-[#F7D26A]">
                    {dockMode === "bar" ? copy.toolbar.dockBar : copy.toolbar.dockFloat}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleUserInteract();
                    setLauncherOpen(false);
                    setExpanded(false);
                    setAlert(null);
                    setPdfDropOpen((v) => !v);
                  }}
                  className={`tactile-press min-h-[32px] rounded-md border px-2.5 text-[11px] font-semibold ${
                    pdfDropOpen
                      ? "border-[#E8735F] bg-[#E8735F] text-[#0B0E18]"
                      : "border-[#F4EEE1]/15 bg-[#151B2A] text-[#F4EEE1] hover:border-[#E8735F]/50"
                  }`}
                >
                  {copy.toolbar.dropPdf}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleUserInteract();
                    triggerAlert({
                      title:
                        locale === "id"
                          ? "Design Review · 10 menit lagi"
                          : "Design Review · in 10 min",
                      subtitle: "Google Calendar · Studio Meet",
                      meter: 78,
                      kind: "calendar",
                    });
                  }}
                  className="tactile-press min-h-[32px] rounded-md border border-[#E8735F]/45 bg-[#E8735F]/15 px-2.5 text-[11px] font-semibold text-[#F4EEE1] hover:bg-[#E8735F]/25"
                >
                  {copy.toolbar.notify}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (tourRunning) {
                      setTourRunning(false);
                    } else if (
                      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
                    ) {
                      setUserTookControl(false);
                      setTourRunning(true);
                    }
                  }}
                  className="tactile-press min-h-[32px] rounded-md border border-[#F4EEE1]/16 bg-[#F4EEE1]/[0.06] px-2.5 text-[11px] font-semibold text-[#F4EEE1] hover:bg-[#F4EEE1]/12"
                >
                  {tourRunning ? copy.stopTour : copy.playTour}
                </button>
              </div>
            </div>

            {/* Machined Aluminum Laptop Frame */}
            <div className="w-full [perspective:1500px]">
              <div ref={laptopTiltRef} className="will-change-transform">
                <LaptopStageFrame
                  locale={locale}
                  themeId={themeId}
                  wallpaper={wallpaper}
                  expanded={expanded}
                  activeTab={activeTab}
                  dockMode={dockMode}
                  launcherOpen={launcherOpen}
                  pdfDropOpen={pdfDropOpen}
                  activeAppId={activeAppId}
                  alert={alert}
                  tourCursor={tourCursor}
                  onToggleExpand={() => {
                    handleUserInteract();
                    setAlert(null);
                    setPdfDropOpen(false);
                    setExpanded((v) => !v);
                  }}
                  onSelectTab={(tab) => {
                    handleUserInteract();
                    setAlert(null);
                    setPdfDropOpen(false);
                    setLauncherOpen(false);
                    setActiveTab(tab);
                    if (!expanded) setExpanded(true);
                  }}
                  onToggleLauncher={() => {
                    handleUserInteract();
                    setPdfDropOpen(false);
                    setLauncherOpen((v) => !v);
                  }}
                  onClosePdfDrop={() => setPdfDropOpen(false)}
                  onSelectApp={(id) => {
                    handleUserInteract();
                    setActiveAppId(id);
                  }}
                  onTriggerAlert={triggerAlert}
                  onUserInteract={handleUserInteract}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
