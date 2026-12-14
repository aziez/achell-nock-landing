import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export type ChellMood = "Happy" | "Joy" | "Thinking" | "Worried" | "Sleep" | "Wow";
export type ChellExtra = "None" | "Rain" | "Sun" | "Headphones" | "Sparks";

interface SiChellMascotProps {
  mood?: ChellMood;
  extra?: ChellExtra;
  ink?: string;
  bodyColor?: string;
  hoverJoy?: boolean;
  trackPointer?: boolean;
  autoLook?: boolean;
  size?: number;
  className?: string;
}

const BROWS: Partial<Record<ChellMood, string>> = {
  Happy: "M60 47q7-4 14 0M90 47q7-4 14 0",
  Joy: "M60 42q7-5 14 0M90 42q7-5 14 0",
  Wow: "M60 40q7-6 14 0M90 40q7-6 14 0",
  Worried: "M60 45l13 5M104 45l-13 5",
  Thinking: "M60 48h13M90 41q7-6 14 0",
};

/**
 * Si Chell — Achell's authentic coral cloud mascot.
 * Ported 1:1 from Achell/UI/SiChell.cs (viewBox 0 -6 168 134):
 * - Eye pupils, specular shines & brows glide with parallax toward the pointer
 * - Natural random blinking & hover-joy (^ ^) expression
 * - Strictly honors prefers-reduced-motion
 */
function subscribeReducedMotion(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function SiChellMascot({
  mood = "Happy",
  extra = "None",
  ink = "#F4EEE1",
  bodyColor = "#E8735F",
  hoverJoy = true,
  trackPointer = false,
  autoLook = false,
  size = 34,
  className = "",
}: SiChellMascotProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hovered, setHovered] = useState(false);
  const [blinking, setBlinking] = useState(false);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false,
  );

  // Natural blinking loop
  useEffect(() => {
    if (reduced) return;
    let timeoutId = 0;
    let blinkEndId = 0;

    const scheduleBlink = () => {
      timeoutId = window.setTimeout(() => {
        setBlinking(true);
        blinkEndId = window.setTimeout(() => {
          setBlinking(false);
          scheduleBlink();
        }, 120);
      }, 2400 + Math.random() * 2800);
    };

    scheduleBlink();
    return () => {
      window.clearTimeout(timeoutId);
      window.clearTimeout(blinkEndId);
    };
  }, [reduced]);

  // Auto-look glance loop
  useEffect(() => {
    if (!autoLook || trackPointer || reduced) return;
    const xs = [-0.85, -0.4, 0, 0.45, 0.85];
    const ys = [-0.6, 0, 0.45];
    const id = window.setInterval(() => {
      setLook({
        x: xs[Math.floor(Math.random() * xs.length)] ?? 0,
        y: ys[Math.floor(Math.random() * ys.length)] ?? 0,
      });
    }, 2400);
    return () => window.clearInterval(id);
  }, [autoLook, trackPointer, reduced]);

  // Pointer tracking (throttled via rAF)
  useEffect(() => {
    if (!trackPointer || reduced) return;
    let rafId = 0;
    let px = 0;
    let py = 0;

    const update = () => {
      rafId = 0;
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0) return;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const nx = Math.max(-1, Math.min(1, (px - cx) / 260));
      const ny = Math.max(-1, Math.min(1, (py - cy) / 200));
      setLook({ x: nx, y: ny });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      px = e.clientX;
      py = e.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
    };
  }, [trackPointer, reduced]);

  const effectiveMood: ChellMood =
    hovered && hoverJoy && mood !== "Sleep" ? "Joy" : mood;

  const ox = look.x * 7 + (effectiveMood === "Thinking" ? 3 : 0);
  const oy = look.y * 5 + (effectiveMood === "Thinking" ? -4 : 0);
  const eyeRy = effectiveMood === "Wow" ? 10.5 : 9.2;
  const fillBody = extra === "Rain" ? "#C98F86" : bodyColor;
  const height = Math.round((size * 128) / 168);

  return (
    <svg
      ref={svgRef}
      width={size}
      height={height}
      viewBox="0 -6 168 134"
      fill="none"
      aria-hidden="true"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`shrink-0 select-none ${className}`}
    >
      {/* Sun extra behind body */}
      {extra === "Sun" && (
        <g>
          <circle cx="134" cy="24" r="15" fill="#F7D26A" />
          <path
            d="M134 2v-4M156 24h5M150 8l3-3"
            stroke="#F7D26A"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Main cloud body + echo line */}
      <path
        d="M44 100c-14 0-24-9-24-21 0-10 7-18 17-20-1-15 11-27 26-26 6-10 17-15 29-13 11 2 19 10 21 20 12 0 22 9 22 21 9 3 14 10 14 18 0 12-10 21-23 21z"
        fill={fillBody}
        stroke={ink}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M47 103c-13 0-23-8-24-19"
        stroke={ink}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* Brows */}
      {BROWS[effectiveMood] && (
        <path
          d={BROWS[effectiveMood]}
          stroke="#24304F"
          strokeWidth="3"
          strokeLinecap="round"
          style={{
            transform: `translate(${(ox * 0.5).toFixed(1)}px, ${(oy * 0.6 + 4).toFixed(1)}px)`,
            transition: reduced ? "none" : "transform 160ms cubic-bezier(0.23, 1, 0.32, 1)",
          }}
        />
      )}

      {/* Open Eyes with specular shine parallax */}
      {effectiveMood !== "Sleep" && effectiveMood !== "Joy" && (
        <g
          style={{
            transformOrigin: "82px 66px",
            transform: blinking ? "scaleY(0.08)" : "scaleY(1)",
            transition: reduced ? "none" : "transform 90ms ease-out",
          }}
        >
          <g
            style={{
              transform: `translate(${ox.toFixed(1)}px, ${(oy + 4).toFixed(1)}px)`,
              transition: reduced ? "none" : "transform 160ms cubic-bezier(0.23, 1, 0.32, 1)",
            }}
          >
            <ellipse cx="68" cy="62" rx="7" ry={eyeRy} fill="#24304F" />
            <ellipse cx="96" cy="62" rx="7" ry={eyeRy} fill="#24304F" />
          </g>
          <g
            style={{
              transform: `translate(${(ox * 0.75).toFixed(1)}px, ${(oy * 0.75 + 4).toFixed(1)}px)`,
              transition: reduced ? "none" : "transform 160ms cubic-bezier(0.23, 1, 0.32, 1)",
            }}
          >
            <circle cx="70.5" cy="57.5" r="2.7" fill="#FFFFFF" />
            <circle cx="98.5" cy="57.5" r="2.7" fill="#FFFFFF" />
            <circle cx="65.5" cy="66" r="1.25" fill="#FFFFFF" />
            <circle cx="93.5" cy="66" r="1.25" fill="#FFFFFF" />
          </g>
        </g>
      )}

      {/* Joy eyes (^ ^) */}
      {effectiveMood === "Joy" && (
        <path
          d="M60 69q8-10 16 0M88 69q8-10 16 0"
          stroke="#24304F"
          strokeWidth="4"
          strokeLinecap="round"
        />
      )}

      {/* Sleep eyes */}
      {effectiveMood === "Sleep" && (
        <path
          d="M61 67q7 6 14 0M89 67q7 6 14 0"
          stroke="#24304F"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
      )}

      {/* Cheeks */}
      <ellipse
        cx="54"
        cy="81"
        rx="8"
        ry="4.5"
        fill="#F7B7AE"
        opacity={effectiveMood === "Joy" ? 1 : 0.75}
      />
      <ellipse
        cx="110"
        cy="81"
        rx="8"
        ry="4.5"
        fill="#F7B7AE"
        opacity={effectiveMood === "Joy" ? 1 : 0.75}
      />

      {/* Mouths */}
      {effectiveMood === "Happy" && (
        <path
          d="M70 80q12 13 24 0"
          stroke="#24304F"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      )}
      {effectiveMood === "Joy" && (
        <g>
          <path
            d="M68 79q14 20 28 0z"
            fill="#24304F"
            stroke="#24304F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse cx="82" cy="88" rx="6" ry="3.4" fill="#F28B8B" />
        </g>
      )}
      {effectiveMood === "Thinking" && (
        <path
          d="M72 85q4-3 8 0t8 0t8 0"
          stroke="#24304F"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      )}
      {effectiveMood === "Worried" && (
        <g>
          <path
            d="M71 89q11-10 22 0"
            stroke="#24304F"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path d="M121 42q-6 9 0 13q6-4 0-13z" fill="#8FB3E8" />
        </g>
      )}
      {(effectiveMood === "Wow" || effectiveMood === "Sleep") && (
        <ellipse
          cx="82"
          cy={effectiveMood === "Wow" ? 86 : 85}
          rx={effectiveMood === "Wow" ? 5.5 : 3}
          ry={effectiveMood === "Wow" ? 7 : 3}
          fill="#24304F"
        />
      )}

      {/* Headphones extra */}
      {extra === "Headphones" && (
        <g>
          <path
            d="M24 74C20 12 144 12 140 74"
            stroke="#2E4374"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect x="14" y="62" width="16" height="24" rx="6" fill="#2E4374" />
          <rect x="134" y="62" width="16" height="24" rx="6" fill="#2E4374" />
        </g>
      )}

      {/* Rain drops extra */}
      {extra === "Rain" && (
        <g stroke="#8FB3E8" strokeWidth="3.5" strokeLinecap="round">
          <path d="M58 108v8" />
          <path d="M84 110v8" />
          <path d="M110 108v8" />
        </g>
      )}

      {/* Sparks extra */}
      {(extra === "Sparks" || (hovered && hoverJoy)) && (
        <path
          d="M10 34l10 8M4 60h12M158 34l-10 8M164 60h-12"
          stroke="#F7D26A"
          strokeWidth="4"
          strokeLinecap="round"
        />
      )}

      {/* Sleep zzz */}
      {effectiveMood === "Sleep" && (
        <text
          x="138"
          y="22"
          fill={ink}
          fontSize="22"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
        >
          z
        </text>
      )}
    </svg>
  );
}
