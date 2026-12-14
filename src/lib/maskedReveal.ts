import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

function ensureGsap() {
  if (!registered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
}

function escapeHTML(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Splits a plain text heading into word-mask spans while keeping aria-label intact
 * for screen readers (masked-reveal skill pattern, no paid SplitText needed).
 */
export function splitMaskedReveal(element: HTMLElement): HTMLElement[] {
  if (element.dataset.maskedRevealReady === "true") {
    return Array.from(element.querySelectorAll<HTMLElement>(".mr-word"));
  }

  const text = (element.textContent ?? "").trim();
  if (!text) return [];

  element.setAttribute("aria-label", text);
  const parts = text.split(/(\s+)/);
  element.textContent = "";

  const wordNodes: HTMLElement[] = [];
  for (const part of parts) {
    if (!part.trim()) {
      element.appendChild(document.createTextNode(part));
      continue;
    }
    const mask = document.createElement("span");
    mask.className = "mr-mask";
    mask.setAttribute("aria-hidden", "true");

    const word = document.createElement("span");
    word.className = "mr-word";
    word.textContent = part;

    mask.appendChild(word);
    element.appendChild(mask);
    wordNodes.push(word);
  }

  element.dataset.maskedRevealReady = "true";
  element.classList.add("is-split");
  return wordNodes;
}

/**
 * Initializes GSAP ScrollTrigger masked reveals for all [data-masked-reveal] headings
 * inside a scope. Honors prefers-reduced-motion cleanly.
 */
export function initMaskedReveals(
  scope: HTMLElement | Document = document,
  immediateSelector?: string,
): () => void {
  if (typeof window === "undefined") return () => {};
  ensureGsap();

  const elements = Array.from(
    scope.querySelectorAll<HTMLElement>("[data-masked-reveal]"),
  );
  if (!elements.length) return () => {};

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (const el of elements) {
      el.style.visibility = "visible";
      el.style.opacity = "1";
    }
    return () => {};
  }

  const ctx = gsap.context(() => {
    for (const el of elements) {
      const words = splitMaskedReveal(el);
      if (!words.length) continue;

      const isImmediate =
        (immediateSelector && el.matches(immediateSelector)) ||
        el.dataset.maskedReveal === "immediate";

      gsap.set(el, { autoAlpha: 1 });

      if (isImmediate) {
        gsap.fromTo(
          words,
          { yPercent: 112 },
          {
            yPercent: 0,
            duration: 0.72,
            ease: "power3.out",
            stagger: 0.032,
            delay: Number(el.dataset.revealDelay ?? 0.04),
            clearProps: "willChange",
          },
        );
      } else {
        gsap.fromTo(
          words,
          { yPercent: 112 },
          {
            yPercent: 0,
            duration: 0.75,
            ease: "power3.out",
            stagger: 0.03,
            clearProps: "willChange",
            scrollTrigger: {
              trigger: el,
              start: "top 84%",
              once: true,
            },
          },
        );
      }
    }
  }, scope instanceof HTMLElement ? scope : undefined);

  return () => {
    ctx.revert();
    void escapeHTML;
  };
}
