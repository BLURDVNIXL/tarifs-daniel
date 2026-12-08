import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { PROFILE } from '../data/pricing.ts';

export function Navbar() {
  const prefersReducedMotion = useReducedMotion();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const next = window.scrollY > 16;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full ${isScrolled ? 'nav-glass-scrolled' : 'nav-glass-top'}`}
    >
      <nav
        aria-label="Navigation principale"
        className="relative mx-auto flex min-h-13 max-w-5xl items-center justify-end gap-4 px-4 sm:px-6"
      >

        {/* iOS mobile condensed title appearing gracefully once scrolled */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 flex justify-center sm:hidden"
        >
          <AnimatePresence>
            {isScrolled && (
              <motion.span
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 4, filter: 'blur(4px)' }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, filter: 'blur(0px)' }
                }
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 4, filter: 'blur(4px)' }
                }
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="text-sm font-semibold text-[var(--color-text-primary)]"
              >
                Tarifs
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-5 text-[13px] font-medium text-[var(--color-text-secondary)] sm:gap-6">
          <a
            href="#tarifs"
            className="focus-ring hover-link hidden min-h-11 items-center text-[var(--color-text-secondary)] no-underline transition-colors duration-150 sm:inline-flex"
          >
            Tarifs
          </a>
          <a
            href="#questions"
            className="focus-ring hover-link hidden min-h-11 items-center text-[var(--color-text-secondary)] no-underline transition-colors duration-150 sm:inline-flex"
          >
            Questions
          </a>
          <a
            href={PROFILE.portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring hover-link hidden min-h-11 items-center text-[var(--color-text-secondary)] no-underline transition-colors duration-150 sm:inline-flex"
          >
            Réalisations
          </a>
          <a
            href={`https://wa.me/${PROFILE.whatsappPhone}`}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring pressable inline-flex min-h-11 items-center font-semibold text-[var(--color-accent-text)] no-underline"
          >
            WhatsApp
          </a>
        </div>
      </nav>
    </header>
  );
}
