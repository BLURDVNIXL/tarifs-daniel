import { ChevronDown } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { FAQ_ITEMS, type FaqItem } from '../data/pricing.ts';
import { BlurReveal } from './BlurReveal.tsx';

function FaqRow({
  item,
  isOpen,
  onToggle,
}: {
  item: FaqItem;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const innerRef = useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number>(0);

  useEffect(() => {
    const node = innerRef.current;
    if (!node) return;

    const updateHeight = () => {
      setMeasuredHeight(node.getBoundingClientRect().height);
    };

    updateHeight();

    const observer = new ResizeObserver(() => {
      updateHeight();
    });
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="border-b border-[var(--color-border-hairline)] last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={`faq-panel-${item.id}`}
        className="focus-ring flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 py-5 text-start"
      >
        <span className="text-base font-semibold text-[var(--color-text-primary)] sm:text-[17px]">
          {item.question}
        </span>
        <motion.span
          animate={{ rotate: prefersReducedMotion ? 0 : isOpen ? 180 : 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--color-text-secondary)]"
          aria-hidden="true"
        >
          <ChevronDown className="h-4 w-4" strokeWidth={1.75} />
        </motion.span>
      </button>

      <motion.div
        id={`faq-panel-${item.id}`}
        initial={false}
        animate={{
          height: isOpen ? measuredHeight : 0,
          opacity: isOpen ? 1 : 0,
        }}
        transition={
          prefersReducedMotion
            ? { duration: 0.15, ease: 'easeOut' }
            : { type: 'spring', duration: 0.3, bounce: 0 }
        }
        className="overflow-hidden"
      >
        <div ref={innerRef} className="pb-6 pe-10">
          <p className="type-body text-[15px] text-[var(--color-text-secondary)]">{item.answer}</p>
        </div>
      </motion.div>
    </div>
  );
}

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <section id="questions" aria-labelledby="faq-heading" className="w-full py-16 sm:py-24">
      <div className="mx-auto max-w-3xl space-y-8 px-4 sm:px-6">
        <BlurReveal className="space-y-3">
          <h2 id="faq-heading" className="type-section text-[var(--color-text-primary)]">
            Questions fréquentes
          </h2>
          <p className="type-body text-[var(--color-text-secondary)]">
            Des réponses claires sur les renouvellements, les paiements et le suivi après livraison.
          </p>
        </BlurReveal>

        <BlurReveal delay={0.06} className="border-t border-[var(--color-border-hairline)]">
          {FAQ_ITEMS.map((item) => (
            <FaqRow
              key={item.id}
              item={item}
              isOpen={openId === item.id}
              onToggle={() => setOpenId((curr) => (curr === item.id ? null : item.id))}
            />
          ))}
        </BlurReveal>
      </div>
    </section>
  );
}
