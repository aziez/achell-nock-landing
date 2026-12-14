import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  MotionConfig,
  type MotionValue,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { SPRINGS } from "@/lib/motion";
import { initMaskedReveals } from "@/lib/maskedReveal";
import { SiChellMascot } from "./achell/SiChellMascot";

interface DockSectionCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  modeBar: string;
  modeFloat: string;
  magnifyLabel: string;
  attentionBtn: string;
  hint: string;
  stateActive: string;
  stateRunning: string;
  statePinned: string;
  stateAttention: string;
}

interface PlaygroundApp {
  id: string;
  name: string;
  short: string;
  bg: string;
  state: "active" | "running" | "pinned" | "attention";
}

const INITIAL_APPS: PlaygroundApp[] = [
  { id: "vscode", name: "VS Code", short: "VS", bg: "#2265A8", state: "active" },
  { id: "terminal", name: "Terminal", short: ">_", bg: "#2A3346", state: "running" },
  { id: "spotify", name: "Spotify", short: "SP", bg: "#1D8F4B", state: "running" },
  { id: "figma", name: "Figma", short: "FG", bg: "#B5482B", state: "pinned" },
  { id: "explorer", name: "Explorer", short: "FL", bg: "#C28226", state: "running" },
  { id: "edge", name: "Edge", short: "ED", bg: "#1E7B8F", state: "pinned" },
];

function subscribeFinePointer(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getFinePointerSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

function MagnifiableDockButton({
  mouseX,
  magnify,
  finePointer,
  app,
  onClick,
  onHover,
}: {
  mouseX: MotionValue<number>;
  magnify: boolean;
  finePointer: boolean;
  app: PlaygroundApp;
  onClick: () => void;
  onHover: (name: string | null) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const sizeSync = useTransform(distance, [-135, 0, 135], [46, 66, 46]);
  const springSize = useSpring(sizeSync, {
    mass: 0.14,
    stiffness: 250,
    damping: 20,
  });

  const isActive = app.state === "active";
  const isAttention = app.state === "attention";

  return (
    <motion.button
      ref={ref}
      type="button"
      style={magnify && finePointer ? { width: springSize, height: springSize } : undefined}
      whileTap={{ scale: 0.92 }}
      onClick={onClick}
      onMouseEnter={() => onHover(app.name)}
      onMouseLeave={() => onHover(null)}
      aria-label={`${app.name} (${app.state})`}
      className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border transition-colors duration-150 sm:h-[46px] sm:w-[46px] sm:rounded-[10px] ${
        isAttention
          ? "border-[#E8735F] bg-[#E8735F]/20"
          : isActive
            ? "border-[#F4EEE1]/18 bg-[#F4EEE1]/[0.09]"
            : "border-transparent bg-transparent hover:border-[#F4EEE1]/12 hover:bg-[#F4EEE1]/[0.06]"
      }`}
    >
      <span
        style={{ backgroundColor: app.bg }}
        className="flex h-6 w-6 items-center justify-center rounded-[6px] text-[10px] font-bold text-white shadow-sm sm:h-8 sm:w-8 sm:rounded-[7px] sm:text-xs"
      >
        {app.short}
      </span>

      {/* Honest Windows 11 + Achell coral active/running/attention indicator */}
      {app.state !== "pinned" && (
        <motion.span
          layout
          transition={SPRINGS.snap}
          style={{
            backgroundColor: isActive || isAttention ? "#E8735F" : "#AEB5C8",
            width: isActive ? 18 : isAttention ? 14 : 6,
          }}
          className="absolute bottom-1 h-[3px] rounded-full"
        />
      )}
    </motion.button>
  );
}

export function DockPreview({ copy }: { copy: DockSectionCopy }) {
  const sectionRef = useRef<HTMLElement>(null);
  const mouseX = useMotionValue(Infinity);

  const [dockMode, setDockMode] = useState<"bar" | "floating">("floating");
  const [magnify, setMagnify] = useState(true);
  const [apps, setApps] = useState<PlaygroundApp[]>(INITIAL_APPS);
  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const finePointer = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    () => false,
  );

  useLayoutEffect(() => {
    if (!sectionRef.current) return;
    return initMaskedReveals(sectionRef.current);
  }, []);

  const handleClickApp = (id: string) => {
    setApps((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          return { ...a, state: a.state === "active" ? "running" : "active" };
        }
        return a.state === "active" ? { ...a, state: "running" } : a;
      }),
    );
  };

  const triggerAttention = () => {
    setApps((prev) =>
      prev.map((a) => (a.id === "terminal" ? { ...a, state: "attention" } : a)),
    );
  };

  const activeApp = apps.find((a) => a.state === "active");

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="dock"
        ref={sectionRef}
        className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="rounded-2xl border border-[#F4EEE1]/10 bg-[#121726] p-6 sm:p-10 lg:p-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#E8735F] uppercase">
                {copy.eyebrow}
              </p>
              <h2
                data-masked-reveal
                className="type-headline mt-3 text-3xl font-bold text-[#F4EEE1] sm:text-4xl"
              >
                {copy.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#AEB5C8] sm:text-base">
                {copy.subtitle}
              </p>
            </div>

            {/* Interactive Mode Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-md border border-[#F4EEE1]/12 bg-[#0B0E18] p-0.5">
                <button
                  type="button"
                  onClick={() => setDockMode("bar")}
                  className={`tactile-press min-h-[36px] rounded-[5px] px-3 text-xs font-semibold ${
                    dockMode === "bar"
                      ? "bg-[#F4EEE1] text-[#0B0E18]"
                      : "text-[#AEB5C8] hover:text-[#F4EEE1]"
                  }`}
                >
                  {copy.modeBar}
                </button>
                <button
                  type="button"
                  onClick={() => setDockMode("floating")}
                  className={`tactile-press min-h-[36px] rounded-[5px] px-3 text-xs font-semibold ${
                    dockMode === "floating"
                      ? "bg-[#F4EEE1] text-[#0B0E18]"
                      : "text-[#AEB5C8] hover:text-[#F4EEE1]"
                  }`}
                >
                  {copy.modeFloat}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setMagnify((m) => !m)}
                aria-pressed={magnify}
                className={`tactile-press min-h-[38px] rounded-md border px-3 text-xs font-semibold ${
                  magnify
                    ? "border-[#E8735F]/50 bg-[#E8735F]/15 text-[#F4EEE1]"
                    : "border-[#F4EEE1]/12 bg-[#0B0E18] text-[#AEB5C8]"
                }`}
              >
                {copy.magnifyLabel}: {magnify ? "ON" : "OFF"}
              </button>

              <button
                type="button"
                onClick={triggerAttention}
                className="tactile-press min-h-[38px] rounded-md border border-[#F4EEE1]/12 bg-[#0B0E18] px-3 text-xs font-medium text-[#F4EEE1] hover:border-[#E8735F]/50"
              >
                {copy.attentionBtn}
              </button>
            </div>
          </div>

          {/* Live Interactive Chell Dock Surface */}
          <div className="mt-10 flex flex-col items-center">
            <div className="mb-2 h-6">
              {hoveredName && (
                <span className="inline-block rounded-md border border-[#F4EEE1]/15 bg-[#1E2638] px-2.5 py-1 text-xs font-medium text-[#F4EEE1] shadow-md">
                  {hoveredName}
                </span>
              )}
            </div>

            <motion.div
              layout
              transition={SPRINGS.glide}
              onPointerMove={(e) => {
                if (e.pointerType !== "touch") mouseX.set(e.clientX);
              }}
              onPointerLeave={() => mouseX.set(Infinity)}
              className={`flex min-h-[68px] items-end justify-between gap-1.5 overflow-x-auto transition-colors sm:min-h-[72px] sm:gap-2 ${
                dockMode === "floating"
                  ? "liquid-glass max-w-full rounded-2xl px-2.5 py-2 sm:px-4 sm:py-2.5"
                  : "w-full rounded-lg border border-[#F4EEE1]/12 bg-[#0E1220] px-2.5 py-2 sm:px-4 sm:py-2.5"
              }`}
            >
              {/* Left Glance (Bar Mode) */}
              {dockMode === "bar" && (
                <div className="hidden items-center gap-2.5 self-center lg:flex">
                  <SiChellMascot size={28} mood="Happy" hoverJoy />
                  <div className="leading-tight">
                    <p className="text-xs font-semibold text-[#F4EEE1]">
                      Design Review
                    </p>
                    <p className="text-[11px] text-[#AEB5C8]">14:30 · Meet</p>
                  </div>
                </div>
              )}

              {/* Center Si Chell Start + App Icons */}
              <div className="mx-auto flex items-end gap-0.5 sm:gap-2">
                <button
                  type="button"
                  onMouseEnter={() => setHoveredName("Achell Start")}
                  onMouseLeave={() => setHoveredName(null)}
                  aria-label="Achell Start"
                  className="tactile-press flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] hover:bg-[#F4EEE1]/[0.07] sm:h-[46px] sm:w-[46px] sm:rounded-[10px]"
                >
                  <SiChellMascot size={24} mood="Happy" hoverJoy />
                </button>

                <span
                  aria-hidden="true"
                  className="mx-0.5 mb-2 h-5 w-px bg-[#F4EEE1]/14 sm:mb-2.5 sm:h-6"
                />

                {apps.map((app) => (
                  <MagnifiableDockButton
                    key={app.id}
                    mouseX={mouseX}
                    magnify={magnify}
                    finePointer={finePointer}
                    app={app}
                    onClick={() => handleClickApp(app.id)}
                    onHover={setHoveredName}
                  />
                ))}
              </div>

              {/* Right System Cluster (Bar Mode) */}
              {dockMode === "bar" && (
                <div className="hidden items-center gap-3 self-center text-right lg:flex">
                  <span className="text-xs font-medium tabular-nums text-[#AEB5C8]">
                    Wi-Fi · 88%
                  </span>
                  <div className="leading-tight">
                    <p className="text-xs font-semibold tabular-nums text-[#F4EEE1]">
                      14:15
                    </p>
                    <p className="text-[10.5px] tabular-nums text-[#8D96AE]">
                      14/12/2026
                    </p>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Indicator Legend */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#AEB5C8]">
              <span className="inline-flex items-center gap-2">
                <span className="h-[3px] w-4 rounded-full bg-[#E8735F]" />
                {copy.stateActive}:{" "}
                <strong className="font-semibold text-[#F4EEE1]">
                  {activeApp ? activeApp.name : "None"}
                </strong>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-[3px] w-2 rounded-full bg-[#AEB5C8]" />
                {copy.stateRunning}
              </span>
              <span className="text-[#8D96AE]">{copy.hint}</span>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
