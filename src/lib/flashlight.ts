/*
 * Unified Document-Level Gradient Border Flashlight
 * Implements the exact gradient-border-flashlight technique:
 * - Single pointermove listener on document, coalesced to 1 rAF
 * - IntersectionObserver tracks visible [data-flashlight-card] surfaces
 * - Writes unclamped x/y CSS px so adjacent cards across a gutter catch the same beam
 * - Automatically disabled on coarse pointers, forced-colors, and prefers-reduced-motion
 */

let activeControllerCount = 0;
let cleanupFn: (() => void) | null = null;

export function mountFlashlightController(radius = 280): () => void {
  if (typeof window === "undefined") return () => {};

  activeControllerCount += 1;
  if (cleanupFn) {
    return () => {
      activeControllerCount = Math.max(0, activeControllerCount - 1);
      if (activeControllerCount === 0 && cleanupFn) {
        cleanupFn();
        cleanupFn = null;
      }
    };
  }

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const forcedColors = window.matchMedia("(forced-colors: active)");

  if (!finePointer.matches || reducedMotion.matches || forcedColors.matches) {
    return () => {
      activeControllerCount = Math.max(0, activeControllerCount - 1);
    };
  }

  const visibleCards = new Set<HTMLElement>();
  let pointerX = -9999;
  let pointerY = -9999;
  let pointerActive = false;
  let rafId = 0;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) {
          visibleCards.add(el);
        } else {
          visibleCards.delete(el);
          el.dataset.flashlightLit = "false";
        }
      }
    },
    { rootMargin: "120px" },
  );

  const registerAll = () => {
    document
      .querySelectorAll<HTMLElement>("[data-flashlight-card]")
      .forEach((el) => observer.observe(el));
  };

  registerAll();

  const mutationObserver = new MutationObserver(() => {
    registerAll();
  });
  mutationObserver.observe(document.body, { childList: true, subtree: true });

  const paint = () => {
    rafId = 0;
    if (!pointerActive) {
      visibleCards.forEach((el) => {
        el.dataset.flashlightLit = "false";
      });
      return;
    }

    // Batch read rects first to avoid layout thrashing
    const measurements: Array<{ el: HTMLElement; rect: DOMRect }> = [];
    visibleCards.forEach((el) => {
      measurements.push({ el, rect: el.getBoundingClientRect() });
    });

    // Then batch write CSS variables
    for (const { el, rect } of measurements) {
      const x = pointerX - rect.left;
      const y = pointerY - rect.top;
      const dx = Math.max(0, -x, x - rect.width);
      const dy = Math.max(0, -y, y - rect.height);
      const lit = Math.hypot(dx, dy) < radius;

      if (lit) {
        el.style.setProperty("--fl-x", `${x.toFixed(1)}px`);
        el.style.setProperty("--fl-y", `${y.toFixed(1)}px`);
        el.dataset.flashlightLit = "true";
      } else if (el.dataset.flashlightLit === "true") {
        el.dataset.flashlightLit = "false";
      }
    }
  };

  const schedulePaint = () => {
    if (!rafId) {
      rafId = window.requestAnimationFrame(paint);
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    pointerX = e.clientX;
    pointerY = e.clientY;
    pointerActive = true;
    schedulePaint();
  };

  const clearPointer = () => {
    pointerActive = false;
    schedulePaint();
  };

  const onScrollOrResize = () => {
    if (pointerActive) schedulePaint();
  };

  document.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("pointerleave", clearPointer, { passive: true });
  document.addEventListener("pointercancel", clearPointer, { passive: true });
  window.addEventListener("blur", clearPointer, { passive: true });
  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });

  cleanupFn = () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    observer.disconnect();
    mutationObserver.disconnect();
    document.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("pointerleave", clearPointer);
    document.removeEventListener("pointercancel", clearPointer);
    window.removeEventListener("blur", clearPointer);
    window.removeEventListener("scroll", onScrollOrResize);
    window.removeEventListener("resize", onScrollOrResize);
    visibleCards.forEach((el) => {
      el.dataset.flashlightLit = "false";
    });
    visibleCards.clear();
  };

  return () => {
    activeControllerCount = Math.max(0, activeControllerCount - 1);
    if (activeControllerCount === 0 && cleanupFn) {
      cleanupFn();
      cleanupFn = null;
    }
  };
}
