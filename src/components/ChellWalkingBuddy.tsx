import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { SPRINGS } from "@/lib/motion";
import {
  SiChellMascot,
  type ChellExtra,
  type ChellMood,
} from "./achell/SiChellMascot";

export interface BuddyCopy {
  panelTitle: string;
  panelSub: string;
  placeholder: string;
  newsHeader: string;
  greetings: ReadonlyArray<string>;
  pokeQuotes: ReadonlyArray<string>;
  sectionTips: {
    experience: string;
    pdfSuite: string;
    modules: string;
    dock: string;
    faq: string;
  };
  actions: {
    laptop: string;
    pdf: string;
    dock: string;
    game: string;
    stopGame: string;
    sleep: string;
    wake: string;
    hide: string;
    summon: string;
  };
  news: ReadonlyArray<{
    readonly title: string;
    readonly sub: string;
    readonly href: string;
  }>;
}

type BuddyMode = "idle" | "walk" | "held" | "thrown" | "sleep" | "peeking";

function subscribeReduced(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Walking Personal Assistant Mascot ("Si Chell Jalan-Jalan")
 * Ported from Achell/UI/ChellBuddyWindow.cs & ChellAssistantWindow.cs:
 * - Walks naturally along the bottom viewport margin using GPU transform: translate3d
 * - Section-aware speech bubbles (only once per section, never spammy)
 * - Direct pointer grab, drag, and gravity toss with squash-and-stretch landing
 * - Click to open the real Chell Personal Assistant command panel
 * - Built-in Hide & Seek ("Petak Umpet") mini-game + Sleep + Hide/Summon
 * - Respects prefers-reduced-motion (parks calmly without walking)
 */
export function ChellWalkingBuddy({
  locale,
  copy,
}: {
  locale: "en" | "id";
  copy: BuddyCopy;
}) {
  const isId = locale === "id";
  const reduced = useSyncExternalStore(
    subscribeReduced,
    getReducedSnapshot,
    () => false,
  );

  const actorRef = useRef<HTMLDivElement>(null);
  const spriteRef = useRef<HTMLButtonElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);

  const [dismissed, setDismissed] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelAnchorX, setPanelAnchorX] = useState(24);
  const [sleeping, setSleeping] = useState(false);
  const [gameActive, setGameActive] = useState(false);
  const [gameScore, setGameScore] = useState(0);
  const [peekPose, setPeekPose] = useState<{
    visible: boolean;
    side: -1 | 1;
    topPct: number;
  }>({ visible: false, side: 1, topPct: 55 });

  const [mood, setMood] = useState<ChellMood>("Happy");
  const [extra, setExtra] = useState<ChellExtra>("None");
  const [bubble, setBubble] = useState<string | null>(null);

  // Assistant command box state
  const [cmdInput, setCmdInput] = useState("");
  const [reply, setReply] = useState<{ text: string; href?: string; label?: string } | null>(
    null,
  );

  const bubbleTimerRef = useRef<number | null>(null);
  const moodTimerRef = useRef<number | null>(null);
  const seenSectionsRef = useRef<Set<string>>(new Set());

  // Mutable physics state inside ref (zero React re-renders per frame → 60fps!)
  const physRef = useRef({
    mode: "idle" as BuddyMode,
    x: 40,
    y: 0, // vertical lift above bottom floor (<= 0 means elevated upward)
    vx: 0,
    vy: 0,
    targetX: 220,
    phase: 0,
    nextSwitchAt: 0,
    facing: 1,
    dragging: false,
    moved: false,
    startClientX: 0,
    startClientY: 0,
    startX: 0,
    startY: 0,
    lastSampleX: 0,
    lastSampleY: 0,
    lastSampleT: 0,
  });

  const panelOpenRef = useRef(panelOpen);
  const sleepingRef = useRef(sleeping);
  const gameActiveRef = useRef(gameActive);
  const dismissedRef = useRef(dismissed);
  const reducedRef = useRef(reduced);

  useEffect(() => {
    panelOpenRef.current = panelOpen;
  }, [panelOpen]);
  useEffect(() => {
    sleepingRef.current = sleeping;
  }, [sleeping]);
  useEffect(() => {
    gameActiveRef.current = gameActive;
  }, [gameActive]);
  useEffect(() => {
    dismissedRef.current = dismissed;
  }, [dismissed]);
  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  const showBubble = useCallback((text: string, ms = 3200) => {
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    setBubble(text);
    bubbleTimerRef.current = window.setTimeout(() => {
      setBubble(null);
    }, ms);
  }, []);

  const flashMood = useCallback(
    (nextMood: ChellMood, nextExtra: ChellExtra = "None", ms = 1800) => {
      if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
      setMood(nextMood);
      setExtra(nextExtra);
      moodTimerRef.current = window.setTimeout(() => {
        setMood(sleepingRef.current ? "Sleep" : "Happy");
        setExtra("None");
      }, ms);
    },
    [],
  );

  // Welcome greeting shortly after mount
  useEffect(() => {
    if (dismissed) return;
    const greetId = window.setTimeout(() => {
      if (!dismissedRef.current && !panelOpenRef.current) {
        const line = copy.greetings[0] ?? "Hai! Aku Si Chell~";
        showBubble(line, 3600);
        flashMood("Joy", "Sparks", 1600);
      }
    }, 1400);
    return () => window.clearTimeout(greetId);
  }, [dismissed, copy.greetings, showBubble, flashMood]);

  // Section-aware personal assistant tips
  useEffect(() => {
    if (typeof window === "undefined" || dismissed) return;
    const targets: Array<{ id: string; tip: string; mood: ChellMood; extra: ChellExtra }> = [
      { id: "experience", tip: copy.sectionTips.experience, mood: "Happy", extra: "Headphones" },
      { id: "pdf-suite", tip: copy.sectionTips.pdfSuite, mood: "Joy", extra: "Sparks" },
      { id: "modules", tip: copy.sectionTips.modules, mood: "Thinking", extra: "None" },
      { id: "dock", tip: copy.sectionTips.dock, mood: "Joy", extra: "Sun" },
      { id: "faq", tip: copy.sectionTips.faq, mood: "Happy", extra: "None" },
    ];

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id;
          if (
            seenSectionsRef.current.has(id) ||
            panelOpenRef.current ||
            sleepingRef.current ||
            gameActiveRef.current ||
            dismissedRef.current
          ) {
            continue;
          }
          const match = targets.find((t) => t.id === id);
          if (match) {
            seenSectionsRef.current.add(id);
            showBubble(match.tip, 3600);
            flashMood(match.mood, match.extra, 2200);
            break;
          }
        }
      },
      { threshold: 0.35 },
    );

    targets.forEach((t) => {
      const el = document.getElementById(t.id);
      if (el) io.observe(el);
    });

    return () => io.disconnect();
  }, [dismissed, copy.sectionTips, showBubble, flashMood]);

  // Main 60fps GPU-transform walking + gravity loop
  useEffect(() => {
    if (typeof window === "undefined" || dismissed) return;

    const buddyWidth = window.innerWidth < 640 ? 58 : 72;
    const minX = 16;
    const getMaxX = () => Math.max(minX + 20, window.innerWidth - buddyWidth - 20);

    // Start calmly on the right-lower side so she greets cleanly without covering hero CTA
    const p = physRef.current;
    p.x = Math.max(minX, Math.min(getMaxX(), window.innerWidth - buddyWidth - 28));
    p.y = 0;
    p.mode = reduced ? "idle" : "walk";
    p.targetX = Math.max(minX + 12, p.x - Math.min(240, window.innerWidth * 0.28));
    p.nextSwitchAt = performance.now() + 2600;

    const applyTransform = (x: number, y: number, hop: number, tilt: number) => {
      if (actorRef.current) {
        actorRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + hop).toFixed(1)}px, 0)`;
      }
      if (spriteRef.current) {
        spriteRef.current.style.transform = `rotate(${tilt.toFixed(1)}deg)`;
      }
      if (shadowRef.current) {
        const lift = Math.min(1, Math.abs(y + hop) / 90);
        const scaleX = 1 - lift * 0.42;
        const opacity = 0.52 - lift * 0.32;
        shadowRef.current.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) scaleX(${scaleX.toFixed(2)})`;
        shadowRef.current.style.opacity = `${Math.max(0.1, opacity).toFixed(2)}`;
      }
    };

    applyTransform(p.x, p.y, 0, 0);

    let rafId = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden || gameActiveRef.current) {
        lastNow = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      const maxX = getMaxX();

      if (reducedRef.current) {
        p.x = Math.min(maxX, p.x);
        applyTransform(p.x, 0, 0, 0);
        return;
      }

      if (p.mode === "held") {
        applyTransform(p.x, p.y, 0, Math.max(-14, Math.min(14, p.vx * 0.015)));
        return;
      }

      if (p.mode === "thrown") {
        p.vy += 2200 * dt; // Gravity downward
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // Bounce off left/right walls
        if (p.x < minX) {
          p.x = minX;
          p.vx = Math.abs(p.vx) * 0.55;
        } else if (p.x > maxX) {
          p.x = maxX;
          p.vx = -Math.abs(p.vx) * 0.55;
        }

        // Land on floor (y === 0)
        if (p.y >= 0) {
          p.y = 0;
          if (Math.abs(p.vy) > 220) {
            p.vy = -p.vy * 0.34;
            p.vx *= 0.65;
          } else {
            p.vy = 0;
            p.vx = 0;
            p.mode = "idle";
            p.nextSwitchAt = now + 2200;
          }
        }
        applyTransform(p.x, p.y, 0, Math.max(-18, Math.min(18, p.vx * 0.02)));
        return;
      }

      if (panelOpenRef.current || sleepingRef.current) {
        p.x = Math.max(minX, Math.min(maxX, p.x));
        const breathe = sleepingRef.current ? Math.sin(now * 0.002) * 1.4 : 0;
        applyTransform(p.x, 0, breathe, 0);
        return;
      }

      if (p.mode === "walk") {
        const dx = p.targetX - p.x;
        const speed = 58; // gentle unhurried walk (px/s)
        if (Math.abs(dx) < 4) {
          p.x = p.targetX;
          p.mode = "idle";
          p.nextSwitchAt = now + 2600 + Math.random() * 2800;
          applyTransform(p.x, 0, 0, 0);
        } else {
          const dir = dx > 0 ? 1 : -1;
          p.facing = dir;
          p.x = Math.max(minX, Math.min(maxX, p.x + dir * speed * dt));
          p.phase += dt * 7.8;
          const hop = -Math.abs(Math.sin(p.phase)) * 6.5;
          const tilt = Math.sin(p.phase) * 4.5;
          applyTransform(p.x, 0, hop, tilt);
        }
      } else {
        // Idle gentle breathing bob
        const idleBob = Math.sin(now * 0.003) * 1.6;
        applyTransform(p.x, 0, idleBob, 0);
        if (now >= p.nextSwitchAt) {
          // Pick a fresh destination comfortably across the viewport
          const span = maxX - minX;
          const step = Math.max(120, Math.min(360, span * 0.45));
          const goLeft = p.x > minX + span * 0.55 || (p.x > minX + 120 && Math.random() < 0.5);
          p.targetX = Math.max(
            minX,
            Math.min(maxX, p.x + (goLeft ? -1 : 1) * (step * (0.65 + Math.random() * 0.5))),
          );
          p.mode = "walk";
        }
      }
    };

    rafId = window.requestAnimationFrame(tick);

    const onResize = () => {
      p.x = Math.max(minX, Math.min(getMaxX(), p.x));
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, [dismissed, reduced]);

  // Hide & Seek ("Petak Umpet") loop
  useEffect(() => {
    if (!gameActive) {
      return;
    }
    let active = true;
    let t1 = 0;
    let t2 = 0;

    const cycle = () => {
      if (!active) return;
      const side: -1 | 1 = Math.random() < 0.5 ? -1 : 1;
      const topPct = 24 + Math.floor(Math.random() * 52);
      setPeekPose({ visible: true, side, topPct });

      t1 = window.setTimeout(() => {
        if (!active) return;
        setPeekPose((prev) => ({ ...prev, visible: false }));
        t2 = window.setTimeout(cycle, 900 + Math.random() * 700);
      }, 2100);
    };

    t2 = window.setTimeout(cycle, 600);
    return () => {
      active = false;
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [gameActive]);

  // Close assistant panel on Escape
  useEffect(() => {
    if (!panelOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanelOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panelOpen]);

  // Pointer drag/toss/click handlers on Si Chell
  const onBuddyPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = physRef.current;
    p.dragging = true;
    p.moved = false;
    p.startClientX = e.clientX;
    p.startClientY = e.clientY;
    p.startX = p.x;
    p.startY = p.y;
    p.lastSampleX = e.clientX;
    p.lastSampleY = e.clientY;
    p.lastSampleT = performance.now();
    p.vx = 0;
    p.vy = 0;
  };

  const onBuddyPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const p = physRef.current;
    if (!p.dragging) return;
    const dx = e.clientX - p.startClientX;
    const dy = e.clientY - p.startClientY;
    if (!p.moved && Math.hypot(dx, dy) > 8) {
      p.moved = true;
      p.mode = "held";
      setPanelOpen(false);
      setSleeping(false);
      setMood("Wow");
      setExtra("None");
    }
    if (!p.moved) return;

    const now = performance.now();
    const dt = Math.max(0.008, (now - p.lastSampleT) / 1000);
    p.vx = ((e.clientX - p.lastSampleX) / dt) * 0.65;
    p.vy = ((e.clientY - p.lastSampleY) / dt) * 0.65;
    p.lastSampleX = e.clientX;
    p.lastSampleY = e.clientY;
    p.lastSampleT = now;

    const maxX = Math.max(32, window.innerWidth - 88);
    p.x = Math.max(12, Math.min(maxX, p.startX + dx));
    p.y = Math.max(-window.innerHeight * 0.62, Math.min(0, p.startY + dy));
  };

  const onBuddyPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const p = physRef.current;
    if (!p.dragging) return;
    p.dragging = false;

    if (!p.moved) {
      // Clean click → open/toggle Personal Assistant Panel anchored above Si Chell
      const vw = window.innerWidth;
      const panelW = Math.min(340, vw - 24);
      const clampedLeft = Math.max(12, Math.min(vw - panelW - 12, p.x - panelW / 2 + 34));
      setPanelAnchorX(clampedLeft);
      setSleeping(false);
      setPanelOpen((open) => !open);
      flashMood("Joy", "Sparks", 1200);
      return;
    }

    // Released after dragging → gravity toss!
    p.mode = "thrown";
    const quote =
      copy.pokeQuotes[Math.floor(Math.random() * copy.pokeQuotes.length)] ?? "Boing!";
    showBubble(quote, 2200);
    flashMood("Joy", "Sparks", 1400);
  };

  const jumpTo = (hash: string) => {
    setPanelOpen(false);
    const el = document.querySelector(hash);
    if (el) {
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }
  };

  const handleCommand = (raw: string) => {
    const q = raw.trim().toLowerCase();
    if (!q) return;
    setCmdInput("");

    if (q.includes("pdf") || q.includes("gambar") || q.includes("image") || q.includes("kompres") || q.includes("ocr") || q.includes("gabung")) {
      setReply({
        text: isId
          ? "Achell punya 14 alat PDF & Gambar 100% offline: Gabung, Kompres (3 preset), Gambar ke PDF (EXIF), Watermark, Kunci, dan OCR Windows."
          : "Achell includes 14 offline PDF & Image tools: Merge, 3-preset Compress, Images to PDF (EXIF), Watermark, Protect, and Windows OCR.",
        href: "#pdf-suite",
        label: copy.actions.pdf,
      });
      flashMood("Joy", "Sparks", 1800);
      return;
    }
    if (q.includes("dock") || q.includes("taskbar")) {
      setReply({
        text: isId
          ? "Chell Dock mendukung mode Bar Windows 11 (AppBar) dan Kapsul Melayang tanpa mencuri fokus jendela aktif."
          : "Chell Dock supports Windows 11 Bar (AppBar) and Floating Capsule modes with zero focus stealing.",
        href: "#dock",
        label: copy.actions.dock,
      });
      return;
    }
    if (q.includes("tidur") || q.includes("sleep") || q.includes("nap")) {
      setSleeping(true);
      setMood("Sleep");
      setPanelOpen(false);
      showBubble(isId ? "Zzz… klik aku kalau butuh lagi~" : "Zzz… click me if you need me~", 2400);
      return;
    }
    if (q.includes("main") || q.includes("petak") || q.includes("game") || q.includes("hide")) {
      setGameScore(0);
      setGameActive(true);
      setPanelOpen(false);
      showBubble(
        isId ? "Petak umpet! Tangkap aku saat mengintip di tepi layar~" : "Hide & Seek! Catch me when I peek from the edges~",
        2800,
      );
      return;
    }
    if (q.includes("fokus") || q.includes("focus") || q.includes("musik") || q.includes("lirik") || q.includes("notch") || q.includes("laptop")) {
      setReply({
        text: isId
          ? "Kamu bisa langsung coba 10 modul Notch asli—termasuk Lirik LRCLIB, Kontrol Cepat, Napas 4-4-4-4, Kanban, dan AI—di laptop interaktif!"
          : "You can try all 10 real Notch modules—LRCLIB Lyrics, Quick Controls, 4-4-4-4 Breathing, Kanban, and AI—inside the live laptop!",
        href: "#experience",
        label: copy.actions.laptop,
      });
      return;
    }

    setReply({
      text: isId
        ? "Achell berjalan native di Windows 10 & 11 (.NET 10 WPF), gratis di Microsoft Store, tanpa telemetri, dengan tema Gelap/Terang/Hangat."
        : "Achell runs natively on Windows 10 & 11 (.NET 10 WPF), free on Microsoft Store, zero telemetry, with Dark/Light/Warm themes.",
      href: "#faq",
      label: "FAQ",
    });
  };

  // Quiet restore pill when hidden
  if (dismissed) {
    return (
      <div className="fixed right-4 bottom-4 z-40">
        <button
          type="button"
          onClick={() => {
            setDismissed(false);
            setSleeping(false);
            setGameActive(false);
          }}
          className="tactile-press inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#F4EEE1]/18 bg-[#121726]/95 px-3.5 py-1.5 text-xs font-semibold text-[#F4EEE1] shadow-[0_12px_32px_rgba(0,0,0,0.55)] backdrop-blur-md hover:border-[#E8735F]"
        >
          <SiChellMascot size={22} mood="Happy" hoverJoy={false} />
          <span>{copy.actions.summon}</span>
        </button>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      {/* Hide & Seek Peeking Actor (from ChellBuddyWindow.cs PeekFromEdge) */}
      <AnimatePresence>
        {gameActive && peekPose.visible && (
          <motion.button
            key={`peek-${peekPose.side}-${peekPose.topPct}`}
            type="button"
            initial={{ x: peekPose.side < 0 ? -70 : 70, opacity: 0 }}
            animate={{ x: peekPose.side < 0 ? -14 : 14, opacity: 1 }}
            exit={{ x: peekPose.side < 0 ? -70 : 70, opacity: 0 }}
            transition={SPRINGS.pop}
            onClick={() => {
              setGameScore((s) => s + 1);
              setPeekPose((p) => ({ ...p, visible: false }));
              showBubble(
                isId ? `Ketemu! Skor ${gameScore + 1}` : `Found me! Score ${gameScore + 1}`,
                1400,
              );
            }}
            style={{
              top: `${peekPose.topPct}%`,
              left: peekPose.side < 0 ? 0 : undefined,
              right: peekPose.side > 0 ? 0 : undefined,
              rotate: peekPose.side < 0 ? 18 : -18,
            }}
            aria-label={isId ? "Tangkap Si Chell!" : "Catch Si Chell!"}
            className="fixed z-50 cursor-pointer p-1"
          >
            <SiChellMascot size={64} mood="Joy" extra="Sparks" hoverJoy={false} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Hide & Seek HUD Banner */}
      <AnimatePresence>
        {gameActive && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={SPRINGS.snap}
            className="fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-xl border border-[#E8735F]/45 bg-[#151B2A]/95 px-4 py-2.5 text-xs text-[#F4EEE1] shadow-xl backdrop-blur-md"
          >
            <span className="font-display font-bold text-[#F7D26A] tabular-nums">
              {isId ? `Petak Umpet · Skor ${gameScore}` : `Hide & Seek · Score ${gameScore}`}
            </span>
            <button
              type="button"
              onClick={() => {
                setGameActive(false);
                setPeekPose((p) => ({ ...p, visible: false }));
                showBubble(
                  isId ? `Seru! Skor akhirmu ${gameScore}~` : `Fun! Final score: ${gameScore}~`,
                  2400,
                );
              }}
              className="tactile-press rounded-md bg-[#E8735F] px-2.5 py-1 text-[11px] font-bold text-[#0B0E18]"
            >
              {copy.actions.stopGame}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Walking Layer along bottom viewport edge (pointer-events-none track, pointer-events-auto on Si Chell) */}
      {!gameActive && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-0"
        >
          {/* Soft grounded shadow */}
          <div
            ref={shadowRef}
            aria-hidden="true"
            className="pointer-events-none fixed bottom-2 left-0 h-2.5 w-14 rounded-full bg-[#000000]/65 blur-[3px] will-change-transform sm:w-16"
          />

          {/* Walking / Draggable Si Chell Actor */}
          <div
            ref={actorRef}
            className="pointer-events-auto fixed bottom-2.5 left-0 flex flex-col items-center will-change-transform"
          >
            {/* Authentic Chell Cream Speech Bubble */}
            <AnimatePresence>
              {bubble && !panelOpen && (
                <motion.div
                  key={bubble}
                  initial={{ opacity: 0, y: 6, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.96 }}
                  transition={SPRINGS.snap}
                  className="pointer-events-none mb-1 flex flex-col items-center"
                >
                  <div className="max-w-[200px] rounded-xl border border-[#E8735F]/40 bg-[#F4EEE1] px-3 py-1.5 text-center text-[11.5px] font-semibold leading-snug text-[#0E1220] shadow-[0_8px_22px_rgba(0,0,0,0.35)]">
                    {bubble}
                  </div>
                  <svg
                    width="12"
                    height="7"
                    viewBox="0 0 14 8"
                    aria-hidden="true"
                    className="-mt-[1px]"
                  >
                    <path d="M0,0 L7,8 L14,0 Z" fill="#F4EEE1" />
                  </svg>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Draggable / Clickable Si Chell Sprite (real semantic <button>) */}
            <button
              ref={spriteRef}
              type="button"
              aria-label={
                isId
                  ? "Si Chell asisten pribadi — klik untuk membuka panel atau seret untuk menggendong"
                  : "Si Chell personal assistant — click to open panel or drag to pick up"
              }
              aria-expanded={panelOpen}
              onPointerDown={onBuddyPointerDown}
              onPointerMove={onBuddyPointerMove}
              onPointerUp={onBuddyPointerUp}
              onPointerCancel={onBuddyPointerUp}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  const vw = window.innerWidth;
                  const panelW = Math.min(340, vw - 24);
                  setPanelAnchorX(
                    Math.max(12, Math.min(vw - panelW - 12, physRef.current.x - panelW / 2 + 34)),
                  );
                  setPanelOpen((o) => !o);
                }
              }}
              className="cursor-grab touch-none rounded-xl bg-transparent p-1 focus-visible:ring-2 focus-visible:ring-[#E8735F] active:cursor-grabbing"
            >
              <SiChellMascot
                size={62}
                mood={sleeping ? "Sleep" : mood}
                extra={sleeping ? "None" : extra}
                trackPointer={!sleeping}
                hoverJoy={!sleeping}
                className="h-auto w-[54px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)] sm:w-[66px]"
              />
            </button>
          </div>
        </div>
      )}

      {/* Authentic ChellAssistantWindow Popover (opens directly above Si Chell) */}
      <AnimatePresence>
        {panelOpen && (
          <>
            <div
              aria-hidden="true"
              onClick={() => setPanelOpen(false)}
              className="fixed inset-0 z-40"
            />
            <motion.aside
              role="dialog"
              aria-label={copy.panelTitle}
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={SPRINGS.glide}
              style={{
                left: panelAnchorX,
                transformOrigin: "bottom center",
              }}
              className="fixed bottom-22 z-50 w-[min(340px,calc(100vw-24px))] rounded-[18px] border border-[#F4EEE1]/16 bg-[#151B2A]/96 p-4 text-[#F4EEE1] shadow-[0_24px_64px_rgba(0,0,0,0.72)] backdrop-blur-xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <SiChellMascot size={36} mood="Joy" hoverJoy={false} />
                  <div className="leading-tight">
                    <p className="font-display text-sm font-bold text-[#F4EEE1]">
                      {copy.panelTitle}
                    </p>
                    <p className="text-[11px] text-[#AEB5C8]">{copy.panelSub}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  aria-label="Close assistant"
                  className="tactile-press flex h-7 w-7 items-center justify-center rounded-md bg-[#F4EEE1]/[0.08] text-xs text-[#AEB5C8] hover:text-[#F4EEE1]"
                >
                  ✕
                </button>
              </div>

              {/* Quick Actions */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => jumpTo("#experience")}
                  className="tactile-press rounded-md border border-[#F4EEE1]/12 bg-[#1E2638] px-2.5 py-1 text-[11px] font-medium text-[#F4EEE1] hover:border-[#E8735F]/50"
                >
                  {copy.actions.laptop}
                </button>
                <button
                  type="button"
                  onClick={() => jumpTo("#pdf-suite")}
                  className="tactile-press rounded-md border border-[#E8735F]/40 bg-[#E8735F]/15 px-2.5 py-1 text-[11px] font-semibold text-[#F4EEE1] hover:bg-[#E8735F]/25"
                >
                  {copy.actions.pdf}
                </button>
                <button
                  type="button"
                  onClick={() => jumpTo("#dock")}
                  className="tactile-press rounded-md border border-[#F4EEE1]/12 bg-[#1E2638] px-2.5 py-1 text-[11px] font-medium text-[#F4EEE1] hover:border-[#E8735F]/50"
                >
                  {copy.actions.dock}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGameScore(0);
                    setGameActive(true);
                    setPanelOpen(false);
                  }}
                  className="tactile-press rounded-md border border-[#F7D26A]/35 bg-[#F7D26A]/12 px-2.5 py-1 text-[11px] font-semibold text-[#F7D26A]"
                >
                  {copy.actions.game}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSleeping((s) => !s);
                    setPanelOpen(false);
                  }}
                  className="tactile-press rounded-md border border-[#F4EEE1]/12 bg-[#0E1220] px-2.5 py-1 text-[11px] font-medium text-[#AEB5C8] hover:text-[#F4EEE1]"
                >
                  {sleeping ? copy.actions.wake : copy.actions.sleep}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPanelOpen(false);
                    setDismissed(true);
                  }}
                  className="tactile-press rounded-md border border-[#F4EEE1]/10 bg-[#0E1220] px-2.5 py-1 text-[11px] font-medium text-[#8D96AE] hover:text-[#F4EEE1]"
                >
                  {copy.actions.hide}
                </button>
              </div>

              {/* Natural-Language Command Input (ChellAssistantWindow.cs) */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCommand(cmdInput);
                }}
                className="mt-3 flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={cmdInput}
                  onChange={(e) => setCmdInput(e.target.value)}
                  placeholder={copy.placeholder}
                  aria-label={copy.placeholder}
                  className="h-9 flex-1 rounded-md border border-[#F4EEE1]/14 bg-[#0E1220] px-3 text-xs text-[#F4EEE1] outline-none placeholder:text-[#8D96AE] focus:border-[#E8735F]"
                />
                <button
                  type="submit"
                  aria-label="Send command"
                  className="tactile-press h-9 rounded-md bg-[#E8735F] px-3 text-xs font-bold text-[#0B0E18]"
                >
                  →
                </button>
              </form>

              {/* Assistant Reply Box */}
              {reply && (
                <div className="mt-2.5 rounded-lg border border-[#F4EEE1]/10 bg-[#0E1220] p-2.5 text-xs leading-relaxed text-[#F4EEE1]">
                  <p>{reply.text}</p>
                  {reply.href && (
                    <button
                      type="button"
                      onClick={() => jumpTo(reply.href!)}
                      className="mt-1.5 text-[11px] font-semibold text-[#E8735F] hover:underline"
                    >
                      {reply.label} →
                    </button>
                  )}
                </div>
              )}

              {/* KABAR DARI CHELL */}
              <div className="mt-3.5 border-t border-[#F4EEE1]/[0.08] pt-3">
                <p className="font-mono text-[10px] font-semibold tracking-wider text-[#8D96AE] uppercase">
                  {copy.newsHeader}
                </p>
                <div className="mt-2 space-y-1.5">
                  {copy.news.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => jumpTo(item.href)}
                      className="tactile-press flex w-full items-center justify-between gap-2 rounded-lg border border-[#F4EEE1]/[0.08] bg-[#1E2638]/75 px-2.5 py-2 text-left hover:border-[#E8735F]/45"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#F4EEE1]">
                          {item.title}
                        </p>
                        <p className="truncate text-[10.5px] text-[#AEB5C8]">
                          {item.sub}
                        </p>
                      </div>
                      <span aria-hidden="true" className="text-xs text-[#E8735F]">
                        →
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
