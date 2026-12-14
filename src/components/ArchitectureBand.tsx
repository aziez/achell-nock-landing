import { useLayoutEffect, useRef } from "react";
import { ACHELL_THEMES } from "@/lib/motion";
import { initMaskedReveals } from "@/lib/maskedReveal";
import { SiChellMascot } from "./achell/SiChellMascot";

interface ArchitectureCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  stepsTitle: string;
  steps: ReadonlyArray<{
    readonly num: string;
    readonly title: string;
    readonly desc: string;
  }>;
  specs: ReadonlyArray<{
    readonly label: string;
    readonly value: string;
  }>;
  themesTitle: string;
}

/**
 * Full-bleed Warm Paper Editorial Break — uses Achell's authentic ThemePalette.Light
 * (#FBF8F2 shell, #F3EEE4 surface, #1B2233 ink [15.4:1 contrast], #C2452F coral accent [5.3:1]).
 */
export function ArchitectureBand({
  locale,
  copy,
}: {
  locale: "en" | "id";
  copy: ArchitectureCopy;
}) {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (!sectionRef.current) return;
    return initMaskedReveals(sectionRef.current);
  }, []);

  const palettes = [ACHELL_THEMES.dark, ACHELL_THEMES.light, ACHELL_THEMES.warm];

  return (
    <section
      ref={sectionRef}
      className="border-y border-[#1B2233]/10 bg-[#FBF8F2] text-[#1B2233]"
    >
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        {/* Top Editorial Split */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#C2452F] uppercase">
              {copy.eyebrow}
            </p>
            <h2
              data-masked-reveal
              className="type-headline mt-3 text-3xl font-bold text-[#1B2233] sm:text-5xl"
            >
              {copy.title}
            </h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-[#555F74]">
              {copy.subtitle}
            </p>

            {/* Native Spec Ledger */}
            <dl className="mt-8 divide-y divide-[#1B2233]/12 border-y border-[#1B2233]/12">
              {copy.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-baseline"
                >
                  <dt className="text-xs font-semibold tracking-wide text-[#555F74] uppercase">
                    {spec.label}
                  </dt>
                  <dd className="font-mono text-xs font-semibold text-[#1B2233]">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right: 3-Step Vertical Editorial Flow + Real Theme Triad */}
          <div className="flex flex-col justify-between gap-10 lg:col-span-7">
            <div>
              <h3 className="font-display text-xl font-bold text-[#1B2233] sm:text-2xl">
                {copy.stepsTitle}
              </h3>
              <ol className="mt-6 divide-y divide-[#1B2233]/12 border-t border-[#1B2233]/12">
                {copy.steps.map((step) => (
                  <li
                    key={step.num}
                    className="grid grid-cols-[40px_1fr] gap-4 py-5"
                  >
                    <span className="font-mono text-sm font-bold text-[#C2452F]">
                      {step.num}
                    </span>
                    <div>
                      <h4 className="font-display text-lg font-bold text-[#1B2233]">
                        {step.title}
                      </h4>
                      <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#555F74]">
                        {step.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Authentic 3-Theme Strip from ThemePalette.cs */}
            <div className="rounded-xl border border-[#1B2233]/12 bg-[#F3EEE4] p-5">
              <p className="text-xs font-semibold tracking-wider text-[#555F74] uppercase">
                {copy.themesTitle}
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {palettes.map((pal) => (
                  <div
                    key={pal.id}
                    style={{
                      backgroundColor: pal.shell,
                      borderColor: pal.borderStrong,
                      color: pal.text1,
                    }}
                    className="flex flex-col justify-between gap-3 rounded-lg border p-3.5 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-bold">
                        {locale === "id" ? pal.nameId : pal.nameEn}
                      </span>
                      <span
                        style={{ backgroundColor: pal.accent }}
                        className="h-2.5 w-2.5 rounded-full"
                      />
                    </div>
                    <div
                      style={{
                        backgroundColor: pal.card,
                        borderColor: pal.border,
                      }}
                      className="flex items-center gap-2 rounded-md border px-2.5 py-1.5"
                    >
                      <SiChellMascot
                        size={24}
                        mood="Happy"
                        bodyColor={pal.accent}
                        ink={pal.isDark ? pal.text1 : "#1B2233"}
                        hoverJoy={false}
                      />
                      <div className="min-w-0 leading-tight">
                        <p className="truncate text-[10.5px] font-semibold">
                          Achell Island
                        </p>
                        <p
                          style={{ color: pal.text2 }}
                          className="font-mono text-[9px]"
                        >
                          {pal.shell}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
