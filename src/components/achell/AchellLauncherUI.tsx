import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { SPRINGS, type AchellThemeTokens } from "@/lib/motion";

interface AchellLauncherUIProps {
  theme: AchellThemeTokens;
  locale: "en" | "id";
  onLaunchApp?: (appName: string) => void;
  onClose?: () => void;
}

const APPS = [
  { name: "VS Code", badge: "VS", bg: "#2265A8" },
  { name: "Terminal", badge: ">_", bg: "#2B3242" },
  { name: "Spotify", badge: "SP", bg: "#1D8F4B" },
  { name: "Figma", badge: "FG", bg: "#B5482B" },
  { name: "Explorer", badge: "FL", bg: "#C28226" },
  { name: "Edge", badge: "ED", bg: "#1F788C" },
  { name: "Settings", badge: "ST", bg: "#475569" },
  { name: "Obsidian", badge: "MD", bg: "#3B4A6B" },
];

/** Safe arithmetic parser for instant calculator (=150*1.1, 480/12, etc.) */
function evaluateSafeExpression(raw: string): string | null {
  const cleaned = raw.trim().replace(/^=/, "").replace(/\s+/g, "");
  if (!cleaned || !/^[0-9+\-*/().]+$/.test(cleaned)) return null;
  if (!/[+\-*/]/.test(cleaned)) return null;

  try {
    // Recursive descent parser — zero eval / Function
    let pos = 0;
    const parseExpr = (): number => {
      let left = parseTerm();
      while (pos < cleaned.length && (cleaned[pos] === "+" || cleaned[pos] === "-")) {
        const op = cleaned[pos++];
        const right = parseTerm();
        left = op === "+" ? left + right : left - right;
      }
      return left;
    };
    const parseTerm = (): number => {
      let left = parseFactor();
      while (pos < cleaned.length && (cleaned[pos] === "*" || cleaned[pos] === "/")) {
        const op = cleaned[pos++];
        const right = parseFactor();
        left = op === "*" ? left * right : right === 0 ? NaN : left / right;
      }
      return left;
    };
    const parseFactor = (): number => {
      if (cleaned[pos] === "(") {
        pos++;
        const val = parseExpr();
        if (cleaned[pos] === ")") pos++;
        return val;
      }
      if (cleaned[pos] === "-") {
        pos++;
        return -parseFactor();
      }
      const start = pos;
      while (pos < cleaned.length && /[0-9.]/.test(cleaned[pos] ?? "")) pos++;
      return Number(cleaned.slice(start, pos));
    };

    const result = parseExpr();
    if (!Number.isFinite(result) || pos !== cleaned.length) return null;
    return Number(result.toFixed(4)).toLocaleString("en-US");
  } catch {
    return null;
  }
}

/**
 * Authentic Achell Launcher (ported from Achell/UI/LauncherWindow.xaml)
 * Features instant search, live safe calculator (=150*1.1), 4-col app grid, and power actions.
 */
export function AchellLauncherUI({
  theme,
  locale,
  onLaunchApp,
  onClose,
}: AchellLauncherUIProps) {
  const [query, setQuery] = useState("=150*1.1");
  const [copied, setCopied] = useState(false);

  const calcResult = useMemo(() => evaluateSafeExpression(query), [query]);

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || q.startsWith("=")) return APPS;
    return APPS.filter((a) => a.name.toLowerCase().includes(q));
  }, [query]);

  const handleCopyCalc = () => {
    if (!calcResult) return;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(calcResult).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.97 }}
      transition={SPRINGS.glide}
      style={{
        backgroundColor: theme.isDark ? "rgba(19, 22, 33, 0.95)" : "rgba(251, 248, 242, 0.97)",
        borderColor: theme.borderStrong,
        color: theme.text1,
        transformOrigin: "bottom center",
      }}
      className="w-[90%] max-w-[380px] rounded-[16px] border p-3 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl"
    >
      {/* Search & Calculator Input */}
      <div
        style={{ backgroundColor: theme.inkSoft, borderColor: theme.border }}
        className="flex items-center gap-2 rounded-[10px] border px-2.5 py-1.5"
      >
        <svg
          className="h-3.5 w-3.5 shrink-0 opacity-75"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        >
          <circle cx="11" cy="11" r="7" />
          <path strokeLinecap="round" d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={
            locale === "id"
              ? "Cari aplikasi atau hitung cepat"
              : "Search apps or calculate"
          }
          placeholder={
            locale === "id"
              ? "Cari aplikasi atau hitung (=150*1.1)..."
              : "Search apps or calculate (=150*1.1)..."
          }
          style={{ color: theme.text1 }}
          className="w-full bg-transparent text-[11.5px] outline-none placeholder:opacity-50"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            style={{ color: theme.text2 }}
            className="tactile-press rounded px-1 text-[10px] hover:opacity-100"
          >
            ✕
          </button>
        )}
      </div>

      {/* Live Calculator Result Banner */}
      {calcResult && (
        <button
          type="button"
          onClick={handleCopyCalc}
          style={{ backgroundColor: theme.card, borderColor: theme.border }}
          className="tactile-press mt-2 flex w-full items-center justify-between rounded-[10px] border px-2.5 py-1.5 text-left"
        >
          <div>
            <p style={{ color: theme.text2 }} className="text-[9.5px] tabular-nums">
              {query.replace(/^=/, "")}
            </p>
            <p
              style={{ color: theme.accent }}
              className="font-display text-[15px] font-bold tabular-nums leading-tight"
            >
              = {calcResult}
            </p>
          </div>
          <span
            style={{ backgroundColor: theme.inkSoft, color: theme.text2 }}
            className="rounded-md px-2 py-0.5 text-[9.5px] font-medium"
          >
            {copied
              ? locale === "id"
                ? "Disalin"
                : "Copied"
              : locale === "id"
                ? "Enter · Salin"
                : "Enter · Copy"}
          </span>
        </button>
      )}

      {/* Apps Grid */}
      <div className="mt-2.5">
        <div className="mb-1.5 flex items-center justify-between">
          <span
            style={{ color: theme.text3 }}
            className="text-[9px] font-semibold tracking-wider uppercase"
          >
            {locale === "id" ? "SEMUA APLIKASI" : "ALL APPS"}
          </span>
          <button
            type="button"
            onClick={() => setQuery(query === "=150*1.1" ? "" : "=150*1.1")}
            style={{ color: theme.accent }}
            className="text-[9.5px] font-medium hover:underline"
          >
            {query === "=150*1.1"
              ? locale === "id"
                ? "Bersihkan"
                : "Clear"
              : "=150*1.1"}
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {filteredApps.map((app) => (
            <button
              key={app.name}
              type="button"
              onClick={() => {
                onLaunchApp?.(app.name);
                onClose?.();
              }}
              style={{ backgroundColor: theme.inkSoft }}
              className="tactile-press flex flex-col items-center gap-1 rounded-lg px-1 py-1.5 text-center transition-colors hover:brightness-125"
            >
              <span
                style={{ backgroundColor: app.bg }}
                className="flex h-6 w-6 items-center justify-center rounded-md text-[9px] font-bold text-white shadow-xs"
              >
                {app.badge}
              </span>
              <span
                style={{ color: theme.text1 }}
                className="w-full truncate text-[9.5px] font-medium"
              >
                {app.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Footer Power Controls */}
      <div
        style={{ borderColor: theme.border }}
        className="mt-2.5 flex items-center justify-between border-t pt-2"
      >
        <span style={{ color: theme.text3 }} className="text-[9px]">
          {locale === "id" ? "Panah navigasi · Esc tutup" : "Arrows navigate · Esc close"}
        </span>
        <div className="flex items-center gap-1">
          {[
            locale === "id" ? "Kunci" : "Lock",
            locale === "id" ? "Tidur" : "Sleep",
          ].map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => onClose?.()}
              style={{ backgroundColor: theme.inkSoft, color: theme.text2 }}
              className="tactile-press rounded-md px-2 py-0.5 text-[9.5px] font-medium hover:opacity-100"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
