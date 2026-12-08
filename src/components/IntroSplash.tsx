import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

interface IntroSplashProps {
  visible: boolean;
  onDone: () => void;
}

export function IntroSplash({ visible, onDone }: IntroSplashProps) {
  const prefersReducedMotion = useReducedMotion();
  const skipButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!visible) return;

    const durationMs = prefersReducedMotion ? 850 : 3100;
    const timer = window.setTimeout(onDone, durationMs);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onDone();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [visible, prefersReducedMotion, onDone]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro-splash"
          role="dialog"
          aria-modal="true"
          aria-label="Introduction Daniel Adjiri"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={
            prefersReducedMotion
              ? {
                  opacity: 0,
                  transition: { duration: 0.25, ease: 'easeOut' },
                }
              : {
                  opacity: 0,
                  scale: 1.04,
                  filter: 'blur(18px)',
                  transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
                }
          }
          className="intro-atmosphere fixed inset-0 z-50 flex flex-col items-center justify-center px-6"
        >
          <div className="my-auto flex flex-col items-center text-center">
            <motion.img
              src="/logo-crown.png"
              alt="Logo Daniel Adjiri"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.92, filter: 'blur(14px)' }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1, transition: { duration: 0.3, ease: 'easeOut' } }
                  : {
                      opacity: 1,
                      scale: 1,
                      filter: 'blur(0px)',
                      transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
                    }
              }
              className="h-auto w-56 max-w-[68%] select-none sm:w-72"
            />

            <motion.p
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 10, filter: 'blur(8px)' }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1, transition: { duration: 0.25, ease: 'easeOut' } }
                  : {
                      opacity: 1,
                      y: 0,
                      filter: 'blur(0px)',
                      transition: { duration: 0.75, delay: 0.45, ease: [0.22, 1, 0.36, 1] },
                    }
              }
              className="type-signature mt-5 text-2xl text-[var(--color-intro-text)] sm:text-3xl"
            >
              Daniel Adjiri
            </motion.p>
          </div>

          <div className="sheet-safe-bottom pt-6">
            <button
              ref={skipButtonRef}
              type="button"
              onClick={onDone}
              className="focus-ring pressable hover-intro-pill inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-[var(--color-intro-pill)] px-5 py-2 text-[13px] font-medium text-[var(--color-intro-text)]"
            >
              Passer
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
