import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { SPRINGS } from "@/lib/motion";
import { mountFlashlightController } from "@/lib/flashlight";
import { initMaskedReveals } from "@/lib/maskedReveal";
import {
  SiChellMascot,
  type ChellExtra,
  type ChellMood,
} from "./achell/SiChellMascot";

interface CardCopy {
  tag: string;
  title: string;
  desc: string;
}

interface ShowcaseCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  cards: {
    lyrics: CardCopy;
    chell: CardCopy;
    breathe: CardCopy;
    kanban: CardCopy;
    glass: CardCopy;
    devAi: CardCopy;
  };
}

function FlashlightCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <article
      data-flashlight-card
      className={`flashlight-card card-lift flex flex-col justify-between overflow-hidden p-6 sm:p-7 ${className}`}
    >
      <div className="flashlight-overlay" aria-hidden="true" />
      <div className="relative z-10 flex h-full flex-col justify-between gap-6">
        {children}
      </div>
    </article>
  );
}

/** Interactive Draggable Liquid-Glass Loupe (refract-liquid-glass skill) */
function LiquidGlassDemo({ locale }: { locale: "en" | "id" }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const grabRef = useRef({ startX: 0, startY: 0, baseX: 0, baseY: 0 });

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    grabRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      baseX: offset.x,
      baseY: offset.y,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = Math.max(-72, Math.min(72, grabRef.current.baseX + (e.clientX - grabRef.current.startX)));
    const dy = Math.max(-24, Math.min(24, grabRef.current.baseY + (e.clientY - grabRef.current.startY)));
    setOffset({ x: dx, y: dy });
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
  };

  return (
    <div
      ref={stageRef}
      className="relative flex h-40 w-full items-center justify-center overflow-hidden rounded-lg border border-[#F4EEE1]/10 bg-[#0B0E18]"
    >
      {/* Visual Refraction Test Target: diagonal coral rule + crisp typography + high-contrast dark/light seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute inset-y-0 left-0 w-1/2 bg-[#0E1220]" />
        <div className="absolute inset-y-0 right-0 w-1/2 bg-[#1D2538]" />
        <div className="absolute -top-10 left-1/2 h-64 w-1.5 -translate-x-1/2 rotate-[26deg] bg-[#E8735F]" />
        <div className="absolute -top-10 left-[58%] h-64 w-0.5 -translate-x-1/2 rotate-[26deg] bg-[#F7D26A]/70" />
        <div className="absolute inset-x-4 top-3 flex justify-between font-mono text-[10px] text-[#AEB5C8]/65">
          <span>SHELL_0E1220</span>
          <span>CARD_1E2638</span>
        </div>
        <div className="absolute inset-x-4 bottom-3 flex justify-between font-mono text-[10px] text-[#AEB5C8]/65">
          <span>IOR 1.46</span>
          <span>REDUCED_TRANSPARENCY SAFE</span>
        </div>
      </div>

      {/* Draggable Liquid-Glass HUD Surface */}
      <motion.div
        role="group"
        aria-label={
          locale === "id"
            ? "Panel kaca translusen bisa digeser"
            : "Draggable translucent glass surface"
        }
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        animate={{
          x: offset.x,
          y: offset.y,
          scale: dragging ? 1.02 : 1,
        }}
        transition={dragging ? { duration: 0 } : SPRINGS.glide}
        className="liquid-glass relative z-10 flex cursor-grab items-center gap-3 rounded-xl px-4 py-2.5 active:cursor-grabbing"
      >
        {/* Grazing specular rim */}
        <span
          aria-hidden="true"
          style={{
            background: `linear-gradient(${115 + offset.x * 0.45}deg, rgba(244,238,225,0.28) 0%, transparent 45%, rgba(232,115,95,0.26) 100%)`,
          }}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
        />
        <span className="relative h-2.5 w-2.5 rounded-full bg-[#E8735F]" />
        <div className="relative leading-tight">
          <p className="text-xs font-semibold text-[#F4EEE1]">
            {locale === "id" ? "Geser permukaan kaca" : "Drag glass HUD"}
          </p>
          <p className="text-[10px] text-[#AEB5C8]">
            backdrop-blur · rim-lit
          </p>
        </div>
        {(offset.x !== 0 || offset.y !== 0) && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setOffset({ x: 0, y: 0 })}
            className="relative rounded bg-[#F4EEE1]/12 px-1.5 py-0.5 text-[10px] font-medium text-[#F4EEE1] hover:bg-[#F4EEE1]/20"
          >
            Reset
          </button>
        )}
      </motion.div>
    </div>
  );
}

export function FeatureShowcase({
  locale,
  copy,
}: {
  locale: "en" | "id";
  copy: ShowcaseCopy;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const isId = locale === "id";

  // Card 1: Live Synced Lyrics interaction
  const [lyricIdx, setLyricIdx] = useState(1);
  const lyrics = [
    "Waiting in a car, waiting for a ride in the dark",
    "The night city grows, look at the horizon glow",
    "Waiting in a car, waiting for the right time",
  ];

  // Card 2: Si Chell interactive mood & extra state
  const [mood, setMood] = useState<ChellMood>("Happy");
  const [extra, setExtra] = useState<ChellExtra>("Headphones");

  // Card 3: 4-4-4-4 Breathing ring
  const [breathing, setBreathing] = useState(false);
  const [phase, setPhase] = useState(0);
  const phases = isId
    ? ["Tarik 4s", "Tahan 4s", "Hembus 4s", "Tahan 4s"]
    : ["Inhale 4s", "Hold 4s", "Exhale 4s", "Hold 4s"];

  // Card 4: Product-shot Kanban card completion
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({
    k1: false,
    k2: true,
    k3: false,
  });

  // Card 6: AI / GitHub tab
  const [devMode, setDevMode] = useState<"pr" | "ai">("pr");

  useEffect(() => {
    return mountFlashlightController(280);
  }, []);

  useLayoutEffect(() => {
    if (!sectionRef.current) return;
    return initMaskedReveals(sectionRef.current);
  }, []);

  useEffect(() => {
    if (!breathing) return;
    const id = window.setInterval(() => {
      setPhase((p) => (p + 1) % 4);
    }, 3200);
    return () => window.clearInterval(id);
  }, [breathing]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="modules"
        ref={sectionRef}
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
      >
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

        {/* Asymmetric 12-col Editorial Bento (7/5, 5/7, 6/6) with gutter-spanning Flashlight borders */}
        <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* 1. Synced Lyrics & SMTC Media (7 cols) */}
          <FlashlightCard className="lg:col-span-7">
            <div>
              <span className="font-mono text-[11px] font-semibold tracking-wider text-[#E8735F] uppercase">
                {copy.cards.lyrics.tag}
              </span>
              <h3 className="mt-2.5 text-xl font-bold text-[#F4EEE1] sm:text-2xl">
                {copy.cards.lyrics.title}
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#AEB5C8]">
                {copy.cards.lyrics.desc}
              </p>
            </div>

            {/* Cropped Product-Shot Fragment of NowPage Lyrics */}
            <div className="film-grain relative overflow-hidden rounded-lg border border-[#F4EEE1]/10 bg-[#0E1220] p-4">
              <div className="flex items-center justify-between border-b border-[#F4EEE1]/[0.08] pb-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[linear-gradient(135deg,#E8735F_0%,#24304F_100%)] text-[#F4EEE1]">
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6Z" />
                    </svg>
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#F4EEE1]">
                      Midnight City — M83
                    </p>
                    <p className="text-[11px] text-[#8D96AE]">
                      Spotify Desktop · LRCLIB Synced
                    </p>
                  </div>
                </div>
                <span className="rounded-sm bg-[#E8735F]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#E8735F]">
                  LIVE SYNC
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {lyrics.map((line, idx) => {
                  const active = idx === lyricIdx;
                  return (
                    <button
                      key={line}
                      type="button"
                      onClick={() => setLyricIdx(idx)}
                      className={`block w-full rounded-md px-2.5 py-1.5 text-left transition-colors ${
                        active
                          ? "bg-[#1E2638] text-sm font-semibold text-[#F4EEE1]"
                          : "text-xs text-[#8D96AE] hover:text-[#AEB5C8]"
                      }`}
                    >
                      {line}
                    </button>
                  );
                })}
              </div>
            </div>
          </FlashlightCard>

          {/* 2. Si Chell Companion Playground (5 cols) */}
          <FlashlightCard className="lg:col-span-5">
            <div>
              <span className="font-mono text-[11px] font-semibold tracking-wider text-[#F7D26A] uppercase">
                {copy.cards.chell.tag}
              </span>
              <h3 className="mt-2.5 text-xl font-bold text-[#F4EEE1] sm:text-2xl">
                {copy.cards.chell.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#AEB5C8]">
                {copy.cards.chell.desc}
              </p>
            </div>

            <div className="flex flex-col items-center gap-4 rounded-lg border border-[#F4EEE1]/10 bg-[#0E1220] p-4">
              <SiChellMascot
                size={96}
                mood={mood}
                extra={extra}
                trackPointer
                hoverJoy
              />
              <div className="flex flex-wrap justify-center gap-1.5">
                {(["Happy", "Joy", "Thinking", "Wow", "Sleep"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMood(m)}
                    className={`tactile-press min-h-[32px] rounded-md border px-2.5 text-[11px] font-medium ${
                      mood === m
                        ? "border-[#E8735F] bg-[#E8735F]/20 text-[#F4EEE1]"
                        : "border-[#F4EEE1]/10 bg-[#151B2A] text-[#AEB5C8] hover:text-[#F4EEE1]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap justify-center gap-1.5">
                {(["Headphones", "Sun", "Rain", "Sparks", "None"] as const).map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => setExtra(ex)}
                    className={`tactile-press min-h-[28px] rounded-md px-2 text-[10.5px] font-medium ${
                      extra === ex
                        ? "bg-[#F4EEE1] text-[#0B0E18]"
                        : "bg-[#151B2A] text-[#8D96AE] hover:text-[#F4EEE1]"
                    }`}
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          </FlashlightCard>

          {/* 3. 4-4-4-4 Box Breathing & Wellness (5 cols) */}
          <FlashlightCard className="lg:col-span-5">
            <div>
              <span className="font-mono text-[11px] font-semibold tracking-wider text-[#34D399] uppercase">
                {copy.cards.breathe.tag}
              </span>
              <h3 className="mt-2.5 text-xl font-bold text-[#F4EEE1] sm:text-2xl">
                {copy.cards.breathe.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#AEB5C8]">
                {copy.cards.breathe.desc}
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-lg border border-[#F4EEE1]/10 bg-[#0E1220] p-4">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                <motion.div
                  animate={{
                    scale: breathing ? (phase === 0 || phase === 1 ? 1.14 : 0.86) : 1,
                    opacity: breathing ? 0.28 : 0.14,
                  }}
                  transition={SPRINGS.flow}
                  className="absolute inset-0 rounded-full bg-[#34D399]"
                />
                <div className="relative flex h-18 w-18 flex-col items-center justify-center rounded-full border border-[#34D399]/50 bg-[#151B2A] text-center">
                  <span className="font-display text-sm font-bold tabular-nums text-[#F4EEE1]">
                    4-4-4-4
                  </span>
                  <span className="text-[10px] text-[#34D399]">
                    {breathing ? phases[phase] : isId ? "Siap" : "Ready"}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-2">
                <p className="text-xs font-medium text-[#F4EEE1]">
                  {isId ? "Latihan Napas Kotak" : "Box Breathing Cadence"}
                </p>
                <p className="text-[11px] text-[#8D96AE]">
                  {isId
                    ? "Plus catat gelas air & istirahat mata 20-20-20."
                    : "Plus hydration tracking & 20-20-20 eye rest."}
                </p>
                <button
                  type="button"
                  onClick={() => setBreathing((b) => !b)}
                  className="tactile-press mt-1 inline-flex min-h-[36px] w-fit items-center rounded-md bg-[#34D399] px-3.5 text-xs font-semibold text-[#0B0E18] hover:bg-[#4ADE80]"
                >
                  {breathing
                    ? isId
                      ? "Hentikan"
                      : "Stop cadence"
                    : isId
                      ? "Mulai napas"
                      : "Start breathing"}
                </button>
              </div>
            </div>
          </FlashlightCard>

          {/* 4. Product-Shot Laid-Back Kanban + Calendar (7 cols) */}
          <FlashlightCard className="lg:col-span-7">
            <div>
              <span className="font-mono text-[11px] font-semibold tracking-wider text-[#E8735F] uppercase">
                {copy.cards.kanban.tag}
              </span>
              <h3 className="mt-2.5 text-xl font-bold text-[#F4EEE1] sm:text-2xl">
                {copy.cards.kanban.title}
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#AEB5C8]">
                {copy.cards.kanban.desc}
              </p>
            </div>

            {/* Product-shot depth surface with sharp focal card & subtle tilt */}
            <div className="relative overflow-hidden rounded-lg border border-[#F4EEE1]/10 bg-[#0E1220] p-4">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {[
                  { id: "k1", col: isId ? "Belum" : "To Do", dot: "#8D96AE", title: isId ? "Review desain notch" : "Notch design review", time: "14:30 · Meet" },
                  { id: "k2", col: isId ? "Dikerjakan" : "Doing", dot: "#E8735F", title: isId ? "Build paket MSIX" : "Ship MSIX release", time: "16:00" },
                  { id: "k3", col: isId ? "Selesai" : "Done", dot: "#34D399", title: isId ? "Audit aksesibilitas" : "A11y contrast audit", time: "Done" },
                ].map((item) => {
                  const checked = Boolean(doneMap[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setDoneMap((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className="tactile-press flex flex-col justify-between rounded-lg border border-[#F4EEE1]/10 bg-[#182032] p-3 text-left transition-colors hover:border-[#E8735F]/45"
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[10px] font-semibold text-[#AEB5C8]">
                          <span
                            style={{ backgroundColor: item.dot }}
                            className="h-1.5 w-1.5 rounded-full"
                          />
                          {item.col}
                        </span>
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full border text-[9px] font-bold ${
                            checked
                              ? "border-[#34D399] bg-[#34D399] text-[#0B0E18]"
                              : "border-[#F4EEE1]/30 text-transparent"
                          }`}
                        >
                          ✓
                        </span>
                      </div>
                      <p
                        className={`mt-2.5 text-xs font-semibold ${
                          checked ? "text-[#8D96AE] line-through" : "text-[#F4EEE1]"
                        }`}
                      >
                        {item.title}
                      </p>
                      <span className="mt-2 font-mono text-[10px] text-[#E8735F]">
                        {item.time}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </FlashlightCard>

          {/* 5. Refract Liquid Glass Interactive Material (6 cols) */}
          <FlashlightCard className="lg:col-span-6">
            <div>
              <span className="font-mono text-[11px] font-semibold tracking-wider text-[#F7D26A] uppercase">
                {copy.cards.glass.tag}
              </span>
              <h3 className="mt-2.5 text-xl font-bold text-[#F4EEE1] sm:text-2xl">
                {copy.cards.glass.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#AEB5C8]">
                {copy.cards.glass.desc}
              </p>
            </div>

            <LiquidGlassDemo locale={locale} />
          </FlashlightCard>

          {/* 6. Local AI, MCP & GitHub PR/CI (6 cols) */}
          <FlashlightCard className="lg:col-span-6">
            <div>
              <span className="font-mono text-[11px] font-semibold tracking-wider text-[#60A5FA] uppercase">
                {copy.cards.devAi.tag}
              </span>
              <h3 className="mt-2.5 text-xl font-bold text-[#F4EEE1] sm:text-2xl">
                {copy.cards.devAi.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#AEB5C8]">
                {copy.cards.devAi.desc}
              </p>
            </div>

            <div className="rounded-lg border border-[#F4EEE1]/10 bg-[#0E1220] p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex rounded-md border border-[#F4EEE1]/10 bg-[#151B2A] p-0.5">
                  <button
                    type="button"
                    onClick={() => setDevMode("pr")}
                    className={`rounded-[5px] px-2.5 py-1 text-[11px] font-semibold ${
                      devMode === "pr"
                        ? "bg-[#F4EEE1] text-[#0B0E18]"
                        : "text-[#AEB5C8] hover:text-[#F4EEE1]"
                    }`}
                  >
                    GitHub PR &amp; CI
                  </button>
                  <button
                    type="button"
                    onClick={() => setDevMode("ai")}
                    className={`rounded-[5px] px-2.5 py-1 text-[11px] font-semibold ${
                      devMode === "ai"
                        ? "bg-[#F4EEE1] text-[#0B0E18]"
                        : "text-[#AEB5C8] hover:text-[#F4EEE1]"
                    }`}
                  >
                    AI + MCP
                  </button>
                </div>
                <span className="font-mono text-[10px] text-[#8D96AE]">
                  {devMode === "pr" ? "achell-desktop" : "Ollama · BYOK"}
                </span>
              </div>

              {devMode === "pr" ? (
                <div className="space-y-2">
                  {[
                    { title: "feat(island): concave fillets", meta: "#142 · CI Passing", status: "Approved", color: "#34D399" },
                    { title: "fix(dock): SHAppBarMessage", meta: "#139 · Running", status: "Review", color: "#FBBF24" },
                  ].map((pr) => (
                    <div
                      key={pr.title}
                      className="flex items-center justify-between rounded-md border border-[#F4EEE1]/[0.08] bg-[#151B2A] px-3 py-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          style={{ backgroundColor: pr.color }}
                          className="h-2 w-2 rounded-full"
                        />
                        <div>
                          <p className="text-xs font-semibold text-[#F4EEE1]">{pr.title}</p>
                          <p className="text-[10.5px] text-[#8D96AE]">{pr.meta}</p>
                        </div>
                      </div>
                      <span
                        style={{ color: pr.color }}
                        className="text-[10.5px] font-semibold"
                      >
                        {pr.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="rounded-md border border-[#F4EEE1]/[0.08] bg-[#151B2A] px-3 py-2 text-xs text-[#F4EEE1]">
                    <span className="mr-2 font-mono text-[10.5px] font-bold text-[#E8735F]">
                      MCP
                    </span>
                    {isId
                      ? "Kirim prompt langsung ke Ollama, Claude, ChatGPT, atau Antigravity."
                      : "Route prompts directly to Ollama, Claude, ChatGPT, or Antigravity."}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {["Ollama Local", "Claude", "ChatGPT", "Antigravity", "Translate Clip"].map(
                      (chip) => (
                        <span
                          key={chip}
                          className="rounded-sm border border-[#F4EEE1]/12 bg-[#151B2A] px-2 py-0.5 text-[10.5px] font-medium text-[#AEB5C8]"
                        >
                          {chip}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              )}
            </div>
          </FlashlightCard>
        </div>
      </section>
    </MotionConfig>
  );
}
