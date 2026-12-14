import { useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { SPRINGS } from "@/lib/motion";
import { initMaskedReveals } from "@/lib/maskedReveal";

interface FaqItem {
  readonly q: string;
  readonly a: string;
}

export function FaqAccordion({
  eyebrow,
  title,
  items,
}: {
  eyebrow: string;
  title: string;
  items: ReadonlyArray<FaqItem>;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useLayoutEffect(() => {
    if (!sectionRef.current) return;
    return initMaskedReveals(sectionRef.current);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="faq"
        ref={sectionRef}
        className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:py-24"
      >
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#E8735F] uppercase">
            {eyebrow}
          </p>
          <h2
            data-masked-reveal
            className="type-headline mt-3 text-3xl font-bold text-[#F4EEE1] sm:text-4xl"
          >
            {title}
          </h2>
        </div>

        <div className="mt-10 divide-y divide-[#F4EEE1]/[0.09] border-y border-[#F4EEE1]/[0.09]">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="tactile-press flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left"
                >
                  <span className="font-display text-base font-semibold text-[#F4EEE1] sm:text-lg">
                    {item.q}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={SPRINGS.snap}
                    aria-hidden="true"
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-sm font-semibold ${
                      isOpen
                        ? "border-[#E8735F]/50 bg-[#E8735F]/15 text-[#E8735F]"
                        : "border-[#F4EEE1]/12 bg-[#151B2A] text-[#AEB5C8]"
                    }`}
                  >
                    +
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={SPRINGS.glide}
                      className="overflow-hidden"
                    >
                      <p className="max-w-prose pb-5 text-sm leading-relaxed text-[#AEB5C8] sm:text-[15px]">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </MotionConfig>
  );
}
