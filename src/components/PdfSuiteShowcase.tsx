import { useLayoutEffect, useRef, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { ACHELL_THEMES, SPRINGS } from "@/lib/motion";
import { initMaskedReveals } from "@/lib/maskedReveal";
import { SiChellMascot } from "./achell/SiChellMascot";
import {
  AchellPdfDropUI,
  PDF_TOOLS,
  SAMPLE_BUNDLES,
  type CompressPreset,
  type PdfSampleKind,
  type PdfToolKey,
} from "./achell/AchellPdfDropUI";

interface PdfSuiteCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  radialTitle: string;
  radialSub: string;
  panelTitle: string;
  presetLabel: string;
  presets: {
    lossless: string;
    balanced: string;
    strong: string;
  };
  sampleLabel: string;
  samples: {
    multiPdf: string;
    singlePdf: string;
    images: string;
  };
  processing: string;
  doneTitle: string;
  runAnother: string;
  cancel: string;
  run: string;
  offlineBadge: string;
}

const RADIAL_PRIORITY: PdfToolKey[] = [
  "Merge",
  "Compress",
  "ImagesToPdf",
  "Split",
  "ToImages",
  "Protect",
  "Rotate",
  "Watermark",
];

/**
 * Dedicated Offline PDF & Image Document Suite Showcase (#pdf-suite)
 * Left: Sample file bundles + Interactive Radial Drawer ("Laci Bulat Si Chell")
 * Right: Full 14-tool interactive PdfDropWindow replica
 */
export function PdfSuiteShowcase({
  locale,
  copy,
}: {
  locale: "en" | "id";
  copy: PdfSuiteCopy;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const isId = locale === "id";
  const theme = ACHELL_THEMES.dark;

  const [sample, setSample] = useState<PdfSampleKind>("multiPdf");
  const [preset, setPreset] = useState<CompressPreset>("balanced");
  const [radialOpen, setRadialOpen] = useState(true);
  const [hoveredOrb, setHoveredOrb] = useState<string | null>(null);
  const [trigger, setTrigger] = useState<{ tool: PdfToolKey; seq: number } | null>(null);

  useLayoutEffect(() => {
    if (!sectionRef.current) return;
    return initMaskedReveals(sectionRef.current);
  }, []);

  const bundle = SAMPLE_BUNDLES[sample];

  const radialTools = RADIAL_PRIORITY.map((key) =>
    PDF_TOOLS.find((t) => t.key === key),
  ).filter((t): t is (typeof PDF_TOOLS)[number] => Boolean(t));

  const triggerFromRadial = (toolKey: PdfToolKey) => {
    if (toolKey === "ImagesToPdf" && sample !== "images") {
      setSample("images");
    } else if (toolKey === "Merge" && sample !== "multiPdf") {
      setSample("multiPdf");
    } else if (toolKey !== "ImagesToPdf" && sample === "images") {
      setSample("singlePdf");
    }
    setTrigger((prev) => ({ tool: toolKey, seq: (prev?.seq ?? 0) + 1 }));
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="pdf-suite"
        ref={sectionRef}
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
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

          <span className="inline-flex w-fit items-center gap-2 rounded-md border border-[#34D399]/30 bg-[#34D399]/10 px-3 py-1.5 font-mono text-[11px] font-semibold text-[#34D399]">
            <span className="h-2 w-2 rounded-full bg-[#34D399]" />
            {copy.offlineBadge}
          </span>
        </div>

        {/* Sample File Selector */}
        <div className="mt-8 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold tracking-wide text-[#8D96AE] uppercase">
            {copy.sampleLabel}:
          </span>
          {(
            [
              ["multiPdf", copy.samples.multiPdf],
              ["singlePdf", copy.samples.singlePdf],
              ["images", copy.samples.images],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSample(id)}
              className={`tactile-press min-h-[38px] rounded-md border px-3.5 text-xs font-semibold ${
                sample === id
                  ? "border-[#E8735F] bg-[#E8735F]/16 text-[#F4EEE1]"
                  : "border-[#F4EEE1]/12 bg-[#121726] text-[#AEB5C8] hover:border-[#F4EEE1]/25 hover:text-[#F4EEE1]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* 12-Col Split: Left Radial Drawer ("Laci Bulat") + Right Authentic 14-Tool PdfDropWindow */}
        <div className="mt-6 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Left: Authentic Radial Drawer ("Laci Chell" from RadialDrawerWindow.cs) */}
          <div
            data-flashlight-card
            className="flashlight-card flex flex-col justify-between p-6 lg:col-span-5"
          >
            <div className="flashlight-overlay" aria-hidden="true" />
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#F4EEE1]">
                  {copy.radialTitle}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#AEB5C8]">
                  {copy.radialSub}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRadialOpen((o) => !o)}
                className="tactile-press shrink-0 rounded-md border border-[#F4EEE1]/14 bg-[#0B0E18] px-2.5 py-1 text-[11px] font-semibold text-[#F4EEE1]"
              >
                {radialOpen ? (isId ? "Tutup Laci" : "Fold") : isId ? "Buka Laci" : "Open"}
              </button>
            </div>

            {/* Interactive Orbital Radial Disc */}
            <div className="relative z-10 my-5 flex h-[268px] items-center justify-center">
              {/* Outer translucent radial disc */}
              <motion.div
                animate={{
                  scale: radialOpen ? 1 : 0.32,
                  opacity: radialOpen ? 1 : 0,
                }}
                transition={SPRINGS.glide}
                className="pointer-events-none absolute h-[238px] w-[238px] rounded-full border border-[#F4EEE1]/14 bg-[#0E1220]/90 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
              />

              {/* 8 Priority Radial Action Orbs */}
              {radialTools.map((tool, idx) => {
                const angle = (idx / radialTools.length) * Math.PI * 2 - Math.PI / 2;
                const radius = 88;
                const tx = Math.cos(angle) * radius;
                const ty = Math.sin(angle) * radius;
                const label = isId ? tool.labelId : tool.labelEn;

                return (
                  <motion.button
                    key={tool.key}
                    type="button"
                    onClick={() => triggerFromRadial(tool.key)}
                    onMouseEnter={() => setHoveredOrb(label)}
                    onMouseLeave={() => setHoveredOrb(null)}
                    aria-label={label}
                    animate={{
                      x: radialOpen ? tx : 0,
                      y: radialOpen ? ty : 0,
                      scale: radialOpen ? 1 : 0.4,
                      opacity: radialOpen ? 1 : 0,
                    }}
                    transition={{
                      ...SPRINGS.pop,
                      delay: radialOpen ? idx * 0.024 : 0,
                    }}
                    className="tactile-press absolute flex h-12 w-12 items-center justify-center rounded-full border border-[#F4EEE1]/18 bg-[#1E2638] text-[#F4EEE1] shadow-md transition-colors hover:border-[#E8735F] hover:bg-[#28324A]"
                  >
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4 text-[#E8735F]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d={tool.icon} />
                    </svg>
                  </motion.button>
                );
              })}

              {/* Center Si Chell Hub Button */}
              <button
                type="button"
                onClick={() => setRadialOpen((o) => !o)}
                aria-label="Toggle Chell Radial Drawer"
                className="tactile-press relative z-10 flex h-16 w-16 items-center justify-center rounded-full border border-[#E8735F]/50 bg-[#151B2A] shadow-[0_10px_28px_rgba(0,0,0,0.55)]"
              >
                <SiChellMascot
                  size={44}
                  mood={radialOpen ? "Happy" : "Thinking"}
                  extra={hoveredOrb ? "Sparks" : "None"}
                  trackPointer
                />
              </button>
            </div>

            {/* Active Files & Hovered Action Readout */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#F4EEE1]/[0.08] pt-3">
              <div className="flex flex-wrap gap-1.5">
                {bundle.files.map((f) => (
                  <span
                    key={f.name}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-[#F4EEE1]/12 bg-[#0B0E18] px-2 py-0.5 font-mono text-[10.5px] text-[#AEB5C8]"
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        f.kind === "pdf" ? "bg-[#E8735F]" : "bg-[#34D399]"
                      }`}
                    />
                    {f.name}
                  </span>
                ))}
              </div>
              <span className="font-mono text-[11px] font-semibold text-[#F7D26A]">
                {hoveredOrb ?? (isId ? "Klik ikon melingkar" : "Click any radial orb")}
              </span>
            </div>
          </div>

          {/* Right: Full Interactive 14-Tool PdfDropWindow */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-7">
            <AchellPdfDropUI
              theme={theme}
              locale={locale}
              sample={sample}
              preset={preset}
              externalTrigger={trigger}
              onPresetChange={setPreset}
            />

            {/* Supported Formats & Capabilities Ledger */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                {
                  title: isId ? "Dokumen PDF" : "PDF Documents",
                  meta: "Merge · Split · Compress · Repair · Watermark · Page #",
                },
                {
                  title: isId ? "Konversi Gambar" : "Image Conversion",
                  meta: "PNG · JPG · WebP · BMP · GIF · TIFF · EXIF Auto-Orient",
                },
                {
                  title: isId ? "Keamanan & OCR" : "Security & OCR",
                  meta: "Password Lock/Unlock · Windows Native Offline OCR",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#F4EEE1]/[0.08] bg-[#121726]/80 p-3.5"
                >
                  <p className="font-display text-xs font-bold text-[#F4EEE1]">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#8D96AE]">
                    {item.meta}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
