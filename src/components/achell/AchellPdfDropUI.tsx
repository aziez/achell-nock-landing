import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SPRINGS, type AchellThemeTokens } from "@/lib/motion";

export type PdfSampleKind = "multiPdf" | "singlePdf" | "images";
export type CompressPreset = "lossless" | "balanced" | "strong";

export type PdfToolKey =
  | "Merge"
  | "Split"
  | "Compress"
  | "Protect"
  | "Unlock"
  | "Rotate"
  | "ToImages"
  | "Watermark"
  | "PageNumbers"
  | "ExtractPages"
  | "DeletePages"
  | "ExtractText"
  | "Repair"
  | "ImagesToPdf";

export interface PdfToolDef {
  key: PdfToolKey;
  labelEn: string;
  labelId: string;
  icon: string;
  promptEn?: string;
  promptId?: string;
  defaultInput?: string;
  forImages?: boolean;
  needsMultiPdf?: boolean;
  secret?: boolean;
}

/** Exact 14 offline tools from Achell/Services/PdfTools.cs */
export const PDF_TOOLS: PdfToolDef[] = [
  { key: "Merge", labelEn: "Merge", labelId: "Gabung", icon: "M8 7h8M8 12h8m-8 5h5M5 3h10l4 4v14H5V3Z", needsMultiPdf: true },
  { key: "Split", labelEn: "Split", labelId: "Pisah", icon: "M12 3v18M4 7h5v10H4V7Zm11 0h5v10h-5V7Z", promptEn: "Page ranges (blank = every page)", promptId: "Rentang halaman (kosong = tiap halaman)", defaultInput: "1-3, 4-6" },
  { key: "Compress", labelEn: "Compress", labelId: "Kompres", icon: "M4 12h16M12 4v5m0 0-3-3m3 3 3-3M12 20v-5m0 0-3 3m3-3 3 3" },
  { key: "Protect", labelEn: "Protect", labelId: "Kunci", icon: "M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5V11Z", promptEn: "Set PDF password", promptId: "Buat kata sandi PDF", defaultInput: "achell2026", secret: true },
  { key: "Unlock", labelEn: "Unlock", labelId: "Buka kunci", icon: "M7 11V7a5 5 0 0 1 9.5-2M5 11h14v10H5V11Z", promptEn: "Current password (blank if none)", promptId: "Kata sandi PDF (kosong bila tidak ada)", defaultInput: "••••••", secret: true },
  { key: "Rotate", labelEn: "Rotate 90°", labelId: "Putar 90°", icon: "M21 12a9 9 0 1 1-2.64-6.36L21 8m0-5v5h-5" },
  { key: "ToImages", labelEn: "PDF to JPG", labelId: "PDF ke JPG", icon: "M4 5h16v14H4V5Zm4 9 3-3 3 3 2-2 4 4M9 9.5a1 1 0 1 0 0 .01" },
  { key: "Watermark", labelEn: "Watermark", labelId: "Watermark", icon: "M4 7V5h16v2M12 5v14m-4 0h8", promptEn: "Watermark text", promptId: "Teks watermark", defaultInput: "CONFIDENTIAL" },
  { key: "PageNumbers", labelEn: "Page #", labelId: "Nomor hlm", icon: "M7 8h10M7 12h6m-6 4h4M17 14v5m-1.5-1.5H18" },
  { key: "ExtractPages", labelEn: "Extract", labelId: "Ambil hlm", icon: "M14 3h7v7m-9 4L21 3M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5", promptEn: "Pages to extract", promptId: "Halaman yang diambil", defaultInput: "1, 3-5" },
  { key: "DeletePages", labelEn: "Delete pg", labelId: "Hapus hlm", icon: "M4 7h16M9 7V4h6v3m-7 4v6m4-6v6m4-6v6M6 7l1 13h10l1-13", promptEn: "Pages to remove", promptId: "Halaman yang dihapus", defaultInput: "2, 7" },
  { key: "ExtractText", labelEn: "To Text (OCR)", labelId: "Ke Teks (OCR)", icon: "M4 6h16M4 12h12M4 18h8M17 15l2 2 3-3" },
  { key: "Repair", labelEn: "Repair", labelId: "Perbaiki", icon: "M14.7 6.3a4 4 0 0 0-5.4 5.4l-5.3 5.3 2.5 2.5 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.3 2.3-2.5-2.5 2.3-2.3Z" },
  { key: "ImagesToPdf", labelEn: "Images → PDF", labelId: "Gambar ke PDF", icon: "M4 6h10v12H4V6Zm10 2 6 2v8l-6 2", forImages: true },
];

export const SAMPLE_BUNDLES: Record<
  PdfSampleKind,
  { files: Array<{ name: string; size: string; kind: "pdf" | "img" }>; pdfCount: number; imgCount: number }
> = {
  multiPdf: {
    files: [
      { name: "Proposal_Q4.pdf", size: "4.6 MB", kind: "pdf" },
      { name: "Lampiran_Biaya.pdf", size: "2.2 MB", kind: "pdf" },
    ],
    pdfCount: 2,
    imgCount: 0,
  },
  singlePdf: {
    files: [{ name: "Kontrak_Kerja_2026.pdf", size: "3.4 MB", kind: "pdf" }],
    pdfCount: 1,
    imgCount: 0,
  },
  images: {
    files: [
      { name: "Mockup_Hero.png", size: "2.1 MB", kind: "img" },
      { name: "Invoice_Scan.jpg", size: "1.4 MB", kind: "img" },
      { name: "Architecture.webp", size: "680 KB", kind: "img" },
    ],
    pdfCount: 0,
    imgCount: 3,
  },
};

function buildResultSummary(
  tool: PdfToolKey,
  sample: PdfSampleKind,
  preset: CompressPreset,
  inputVal: string,
  isId: boolean,
): { outFile: string; summary: string; detail: string } {
  if (tool === "Merge") {
    return {
      outFile: "Proposal_Q4_gabung.pdf",
      summary: isId ? "2 PDF digabung menjadi 1 berkas (18 hlm)" : "2 PDFs merged into 1 document (18 pages)",
      detail: "6.8 MB · Local PdfSharp",
    };
  }
  if (tool === "Compress") {
    const ratio =
      preset === "strong"
        ? { out: "1.9 MB", pct: "−72%" }
        : preset === "balanced"
          ? { out: "3.1 MB", pct: "−54%" }
          : { out: "5.4 MB", pct: "−21%" };
    return {
      outFile: sample === "multiPdf" ? "Proposal_Q4_kompres.pdf" : "Kontrak_Kerja_kompres.pdf",
      summary: isId
        ? `Ukuran diperkecil ${ratio.pct} → ${ratio.out}`
        : `Reduced ${ratio.pct} → ${ratio.out}`,
      detail: `Preset: ${preset}`,
    };
  }
  if (tool === "ImagesToPdf") {
    return {
      outFile: "Mockup_Hero_gambar.pdf",
      summary: isId
        ? "3 gambar → 1 PDF (EXIF otomatis tegak)"
        : "3 images → 1 PDF (EXIF auto-oriented)",
      detail: "PNG · JPG · WebP · 3 pages",
    };
  }
  if (tool === "ToImages") {
    return {
      outFile: "Kontrak_Kerja_pages/page-01.jpg",
      summary: isId
        ? "8 halaman diekspor ke JPG resolusi tajam"
        : "8 pages exported to crisp JPG images",
      detail: "Windows.Data.Pdf · 200 DPI",
    };
  }
  if (tool === "ExtractText") {
    return {
      outFile: "Kontrak_Kerja_ocr.txt",
      summary: isId
        ? "Teks diekstrak dengan Windows Native OCR"
        : "Text extracted via Windows Native OCR",
      detail: `"Achell Native .NET 10 — Perjanjian Lisensi…"`,
    };
  }
  if (tool === "Watermark") {
    const wm = inputVal.trim() || "RAHASIA";
    return {
      outFile: "Kontrak_Kerja_watermark.pdf",
      summary: isId ? `Watermark "${wm}" dipasang di tiap halaman` : `Watermark "${wm}" stamped across pages`,
      detail: "Diagonal 45° · Vector overlay",
    };
  }
  if (tool === "Protect") {
    return {
      outFile: "Kontrak_Kerja_terkunci.pdf",
      summary: isId ? "PDF dienkripsi dengan kata sandi" : "PDF encrypted with password protection",
      detail: "AES local encryption · 0 bytes uploaded",
    };
  }
  if (tool === "Split") {
    return {
      outFile: "Proposal_Q4_pisah/part-01.pdf",
      summary: isId
        ? `Dipecah sesuai rentang (${inputVal.trim() || "tiap halaman"})`
        : `Split by range (${inputVal.trim() || "every page"})`,
      detail: "2 output files saved locally",
    };
  }
  return {
    outFile: `Kontrak_Kerja_${tool.toLowerCase()}.pdf`,
    summary: isId ? `Operasi ${tool} selesai secara lokal` : `${tool} completed locally`,
    detail: "Saved beside source file",
  };
}

interface AchellPdfDropUIProps {
  theme: AchellThemeTokens;
  locale: "en" | "id";
  sample: PdfSampleKind;
  preset: CompressPreset;
  externalTrigger?: { tool: PdfToolKey; seq: number } | null;
  compact?: boolean;
  onPresetChange: (preset: CompressPreset) => void;
  onClose?: () => void;
}

/**
 * Authentic Achell PdfDropWindow replica (ported from Achell/UI/PdfDropWindow.xaml & PdfTools.cs)
 */
export function AchellPdfDropUI({
  theme,
  locale,
  sample,
  preset,
  externalTrigger,
  compact = false,
  onPresetChange,
  onClose,
}: AchellPdfDropUIProps) {
  const isId = locale === "id";
  const bundle = SAMPLE_BUNDLES[sample];

  const [pendingTool, setPendingTool] = useState<PdfToolDef | null>(null);
  const [promptVal, setPromptVal] = useState("");
  const [busyText, setBusyText] = useState<string | null>(null);
  const [result, setResult] = useState<{
    tool: PdfToolKey;
    outFile: string;
    summary: string;
    detail: string;
  } | null>(null);

  const timerRef = useRef<number | null>(null);
  const lastSeqRef = useRef<number>(0);

  const visibleTools = PDF_TOOLS.filter((t) => {
    const imagesOnly = bundle.pdfCount === 0 && bundle.imgCount > 0;
    if (t.needsMultiPdf && bundle.pdfCount < 2) return false;
    if (t.forImages && bundle.imgCount === 0) return false;
    if (imagesOnly && !t.forImages) return false;
    return true;
  });

  const executeTool = (tool: PdfToolDef, inputStr: string) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setPendingTool(null);
    setResult(null);
    setBusyText(
      isId
        ? `Memproses ${tool.labelId} secara offline…`
        : `Running ${tool.labelEn} locally…`,
    );

    timerRef.current = window.setTimeout(() => {
      setBusyText(null);
      const res = buildResultSummary(tool.key, sample, preset, inputStr, isId);
      setResult({ tool: tool.key, ...res });
    }, 680);
  };

  const selectTool = (tool: PdfToolDef) => {
    if (tool.promptEn) {
      setResult(null);
      setBusyText(null);
      setPendingTool(tool);
      setPromptVal(tool.defaultInput ?? "");
    } else {
      executeTool(tool, "");
    }
  };

  // Support clicking a Radial Drawer orb to trigger a tool immediately
  useEffect(() => {
    if (!externalTrigger || externalTrigger.seq === lastSeqRef.current) return;
    lastSeqRef.current = externalTrigger.seq;
    const found = PDF_TOOLS.find((t) => t.key === externalTrigger.tool);
    if (!found) return;
    const runId = window.setTimeout(() => {
      executeTool(found, found.defaultInput ?? "");
    }, 0);
    return () => window.clearTimeout(runId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalTrigger]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const resetToGrid = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setPendingTool(null);
    setBusyText(null);
    setResult(null);
  };

  const fileInfoLabel =
    bundle.files.length === 1
      ? bundle.files[0]!.name
      : isId
        ? `${bundle.files.length} berkas (${bundle.pdfCount} PDF, ${bundle.imgCount} gambar)`
        : `${bundle.files.length} files (${bundle.pdfCount} PDF, ${bundle.imgCount} images)`;

  return (
    <div
      style={{
        backgroundColor: theme.shell,
        borderColor: theme.borderStrong,
        color: theme.text1,
      }}
      className={`w-full rounded-[16px] border shadow-[0_24px_60px_rgba(0,0,0,0.58)] ${
        compact ? "p-3" : "p-4 sm:p-5"
      }`}
    >
      {/* Header (PdfDropWindow.xaml) */}
      <div className="flex items-center justify-between gap-2 pb-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            style={{ backgroundColor: "rgba(232,115,95,0.16)", color: theme.accent }}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm0 0v6h6" />
            </svg>
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate font-display text-[13.5px] font-bold">
              {isId ? "Alat Cepat PDF & Gambar" : "Quick PDF & Image Suite"}
            </p>
            <p style={{ color: theme.text2 }} className="truncate text-[11px]">
              {fileInfoLabel}
            </p>
          </div>
        </div>

        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label={isId ? "Tutup Alat PDF" : "Close PDF Suite"}
            style={{ backgroundColor: theme.inkSoft, color: theme.text1 }}
            className="tactile-press flex h-7 w-7 items-center justify-center rounded-md text-xs"
          >
            ✕
          </button>
        ) : (
          <span className="hidden rounded-sm border border-[#34D399]/30 bg-[#34D399]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#34D399] sm:inline-block">
            OFFLINE
          </span>
        )}
      </div>

      {/* Inline Compression Preset Bar (when PDFs present) */}
      {bundle.pdfCount > 0 && (
        <div
          style={{ borderColor: theme.border }}
          className="mb-3 flex flex-wrap items-center justify-between gap-2 border-y py-2"
        >
          <span style={{ color: theme.text2 }} className="text-[11px] font-medium">
            {isId ? "Preset Kompresi:" : "Compression Preset:"}
          </span>
          <div className="flex items-center gap-1">
            {(
              [
                ["lossless", "Lossless"],
                ["balanced", isId ? "Seimbang" : "Balanced"],
                ["strong", isId ? "Kuat" : "Strong"],
              ] as const
            ).map(([key, label]) => {
              const active = preset === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onPresetChange(key)}
                  style={{
                    backgroundColor: active ? theme.accent : theme.inkSoft,
                    color: active ? "#0B0E18" : theme.text2,
                  }}
                  className="tactile-press rounded-md px-2.5 py-1 text-[10.5px] font-semibold"
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Dynamic Body: Grid -> Prompt -> Busy -> Result */}
      <AnimatePresence mode="wait" initial={false}>
        {busyText && (
          <motion.div
            key="busy"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={SPRINGS.snap}
            className="space-y-2.5 py-4"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium">{busyText}</span>
              <button
                type="button"
                onClick={resetToGrid}
                style={{ backgroundColor: theme.inkSoft, color: theme.text2 }}
                className="rounded-md px-2.5 py-1 text-[10.5px] font-medium"
              >
                {isId ? "Batalkan" : "Cancel"}
              </button>
            </div>
            <div
              style={{ backgroundColor: theme.inkMed }}
              className="h-1.5 w-full overflow-hidden rounded-full"
            >
              <motion.div
                initial={{ x: "-60%" }}
                animate={{ x: "110%" }}
                transition={{ duration: 0.7, repeat: Infinity, ease: "easeInOut" }}
                style={{ backgroundColor: theme.accent }}
                className="h-full w-1/2 rounded-full"
              />
            </div>
          </motion.div>
        )}

        {!busyText && pendingTool && (
          <motion.div
            key="prompt"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={SPRINGS.snap}
            className="space-y-2.5 py-2"
          >
            <p style={{ color: theme.text2 }} className="text-xs">
              {isId ? pendingTool.promptId : pendingTool.promptEn}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type={pendingTool.secret ? "password" : "text"}
                value={promptVal}
                onChange={(e) => setPromptVal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") executeTool(pendingTool, promptVal);
                  if (e.key === "Escape") resetToGrid();
                }}
                aria-label={isId ? pendingTool.labelId : pendingTool.labelEn}
                style={{
                  backgroundColor: theme.field,
                  borderColor: theme.borderStrong,
                  color: theme.text1,
                }}
                className="h-9 min-w-[160px] flex-1 rounded-md border px-3 text-xs outline-none"
              />
              <button
                type="button"
                onClick={resetToGrid}
                style={{ backgroundColor: theme.inkSoft, color: theme.text2 }}
                className="tactile-press h-9 rounded-md px-3 text-xs font-medium"
              >
                {isId ? "Batal" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={() => executeTool(pendingTool, promptVal)}
                style={{ backgroundColor: theme.accent, color: "#0B0E18" }}
                className="tactile-press h-9 rounded-md px-4 text-xs font-bold"
              >
                {isId ? "Proses" : "Run"}
              </button>
            </div>
          </motion.div>
        )}

        {!busyText && !pendingTool && result && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={SPRINGS.glide}
            style={{ backgroundColor: theme.card, borderColor: theme.border }}
            className="flex flex-col justify-between gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#34D399]/20 text-[11px] font-bold text-[#34D399]">
                ✓
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">{result.outFile}</p>
                <p className="mt-0.5 text-[11.5px] text-[#34D399]">{result.summary}</p>
                <p style={{ color: theme.text3 }} className="mt-0.5 font-mono text-[10px]">
                  {result.detail}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={resetToGrid}
              style={{ backgroundColor: theme.inkSoft, color: theme.text1 }}
              className="tactile-press shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold hover:brightness-110"
            >
              {isId ? "Alat Lain" : "Another tool"}
            </button>
          </motion.div>
        )}

        {!busyText && !pendingTool && !result && (
          <motion.div
            key={`grid-${sample}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className={`grid gap-1.5 ${
              visibleTools.length === 1
                ? "grid-cols-1"
                : compact
                  ? "grid-cols-3"
                  : "grid-cols-2 sm:grid-cols-3"
            }`}
          >
            {visibleTools.slice(0, compact ? 9 : visibleTools.length).map((tool) => (
              <button
                key={tool.key}
                type="button"
                onClick={() => selectTool(tool)}
                style={{
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                }}
                className="tactile-press group flex items-center gap-2 rounded-[9px] border px-2.5 py-2 text-left transition-colors hover:border-[#E8735F]/55"
              >
                <svg
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-[#E8735F]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={tool.icon} />
                </svg>
                <span className="truncate text-[11px] font-semibold">
                  {isId ? tool.labelId : tool.labelEn}
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
