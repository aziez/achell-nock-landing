import { useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { SPRINGS } from "@/lib/motion";
import { initMaskedReveals } from "@/lib/maskedReveal";
import { HeroThreeBackdrop } from "./HeroThreeBackdrop";
import { SiChellMascot } from "./achell/SiChellMascot";

interface HeroCopy {
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  primaryCta: string;
  secondaryCta: string;
  factStrip: ReadonlyArray<string>;
  pillHint: string;
}

type HeroPillMode = "media" | "focus" | "controls" | "alert";

const PILL_ORDER: HeroPillMode[] = ["media", "focus", "controls", "alert"];

export function HeroSection({
  copy,
  storeUrl,
}: {
  copy: HeroCopy;
  storeUrl: string;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const [pillMode, setPillMode] = useState<HeroPillMode>("media");

  useLayoutEffect(() => {
    if (!rootRef.current) return;
    return initMaskedReveals(rootRef.current, "[data-masked-reveal]");
  }, []);

  const cyclePill = () => {
    const idx = PILL_ORDER.indexOf(pillMode);
    setPillMode(PILL_ORDER[(idx + 1) % PILL_ORDER.length]!);
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* OVERRIDE: canonical motion limit → 400ms [craft tier §5] for hero keynote choreography */}
      <section
        ref={rootRef}
        className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden border-b border-[#F4EEE1]/[0.08]"
      >
        <HeroThreeBackdrop />

        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 pt-10 pb-14 text-center sm:px-6 lg:pt-14 lg:pb-16">
          {/* Decoration / Tactile Signature Teaser: Real Achell Collapsed Notch Pill with Si Chell */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="mb-8 flex flex-col items-center gap-2"
          >
            <motion.button
              type="button"
              layout
              transition={SPRINGS.glide}
              onClick={cyclePill}
              aria-label="Cycle live Achell Notch preview state"
              className="tactile-press flex min-h-[44px] items-center justify-center gap-3 overflow-hidden rounded-full border border-[#F4EEE1]/18 bg-[#0E1220] px-4 py-2 text-left shadow-[0_18px_48px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(244,238,225,0.16)] hover:border-[#E8735F]/50"
            >
              <AnimatePresence mode="wait" initial={false}>
                {pillMode === "media" && (
                  <motion.div
                    key="media"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={SPRINGS.snap}
                    className="flex items-center gap-3"
                  >
                    <SiChellMascot
                      size={30}
                      mood="Happy"
                      extra="Headphones"
                      trackPointer
                    />
                    <div className="leading-tight">
                      <p className="text-xs font-semibold text-[#F4EEE1]">
                        Midnight City
                      </p>
                      <p className="text-[11px] text-[#AEB5C8]">
                        M83 · Spotify SMTC
                      </p>
                    </div>
                    <span className="flex h-3.5 items-end gap-[2.5px] pl-1" aria-hidden="true">
                      {[0.45, 1, 0.65].map((h, i) => (
                        <motion.span
                          key={i}
                          animate={{ scaleY: [h, 0.25, 0.95, h] }}
                          transition={{
                            duration: 0.75 + i * 0.12,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          style={{
                            transformOrigin: "bottom",
                            backgroundColor: i === 2 ? "#F7D26A" : "#E8735F",
                          }}
                          className="h-3.5 w-[2.5px] rounded-full"
                        />
                      ))}
                    </span>
                  </motion.div>
                )}

                {pillMode === "focus" && (
                  <motion.div
                    key="focus"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={SPRINGS.snap}
                    className="flex items-center gap-3 px-1"
                  >
                    <SiChellMascot size={28} mood="Thinking" trackPointer />
                    <span className="text-xs font-semibold text-[#34D399]">
                      Pomodoro
                    </span>
                    <span className="font-display text-sm font-bold tabular-nums text-[#F4EEE1]">
                      24:18
                    </span>
                    <span className="text-[11px] text-[#AEB5C8]">4-4-4-4</span>
                  </motion.div>
                )}

                {pillMode === "controls" && (
                  <motion.div
                    key="controls"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={SPRINGS.snap}
                    className="flex items-center gap-2.5 px-1 text-xs"
                  >
                    <SiChellMascot size={28} mood="Happy" extra="Sun" trackPointer />
                    <span className="font-semibold text-[#F4EEE1]">Wi-Fi 5G</span>
                    <span className="text-[#8D96AE]">·</span>
                    <span className="text-[#AEB5C8]">AirPods Pro</span>
                    <span className="text-[#8D96AE]">·</span>
                    <span className="font-semibold tabular-nums text-[#E8735F]">
                      72%
                    </span>
                  </motion.div>
                )}

                {pillMode === "alert" && (
                  <motion.div
                    key="alert"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={SPRINGS.snap}
                    className="flex items-center gap-2.5 px-1 text-xs"
                  >
                    <SiChellMascot size={28} mood="Wow" extra="Sparks" trackPointer />
                    <span className="font-semibold text-[#F4EEE1]">
                      Design Review · 15m
                    </span>
                    <span className="rounded-sm bg-[#E8735F]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#E8735F]">
                      Calendar
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
            <span className="text-[11px] text-[#8D96AE]">{copy.pillHint}</span>
          </motion.div>

          {/* Eyebrow hard fact */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="text-xs font-semibold tracking-[0.16em] text-[#E8735F] uppercase"
          >
            {copy.eyebrow}
          </motion.p>

          {/* LEAD: Masked-Reveal Solid Display Headline (zero gradient text!) */}
          <h1 className="type-display mx-auto mt-4 max-w-5xl text-[clamp(2.35rem,5.2vw,4.35rem)] font-bold text-[#F4EEE1]">
            <span data-masked-reveal="immediate" data-reveal-delay="0.02" className="block">
              {copy.titleLine1}
            </span>
            <span
              data-masked-reveal="immediate"
              data-reveal-delay="0.12"
              className="block text-[#AEB5C8]"
            >
              {copy.titleLine2}
            </span>
          </h1>

          {/* SUPPORT 1 (80ms): Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRINGS.flow, delay: 0.09 }}
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#AEB5C8] sm:text-lg"
          >
            {copy.subtitle}
          </motion.p>

          {/* SUPPORT 2 (140ms): Primary & Secondary Actions (structured rounded-md, instant press) */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRINGS.flow, delay: 0.14 }}
            className="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row"
          >
            <a
              href={storeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tactile-press inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-md bg-[#E8735F] px-6 py-3 text-sm font-semibold text-[#0B0E18] shadow-[0_14px_36px_-10px_rgba(232,115,95,0.55)] hover:bg-[#EE826F] sm:w-auto"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M3 3h8.5v8.5H3V3zm9.5 0H21v8.5h-8.5V3zM3 12.5h8.5V21H3v-8.5zm9.5 0H21V21h-8.5v-8.5z" />
              </svg>
              <span>{copy.primaryCta}</span>
            </a>

            <a
              href="#experience"
              className="tactile-press inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md border border-[#F4EEE1]/18 bg-[#151B2A]/80 px-6 py-3 text-sm font-semibold text-[#F4EEE1] hover:border-[#F4EEE1]/35 hover:bg-[#1E2638] sm:w-auto"
            >
              <span>{copy.secondaryCta}</span>
              <svg
                aria-hidden="true"
                className="h-4 w-4 text-[#AEB5C8]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
              </svg>
            </a>
          </motion.div>

          {/* Clean Factual Spec Ledger (no generic pill soup) */}
          <motion.dl
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="mt-12 grid w-full max-w-3xl grid-cols-2 gap-4 border-t border-[#F4EEE1]/[0.09] pt-6 text-left sm:grid-cols-4"
          >
            {copy.factStrip.map((fact, idx) => (
              <div key={fact} className="space-y-1">
                <dt className="font-mono text-[10px] font-semibold tracking-wider text-[#E8735F]">
                  0{idx + 1}
                </dt>
                <dd className="text-xs font-medium text-[#F4EEE1]/90">{fact}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </section>
    </MotionConfig>
  );
}
