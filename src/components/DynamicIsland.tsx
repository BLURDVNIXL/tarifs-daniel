import { Check, Sparkles } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export interface IslandNotification {
  id: number;
  text: string;
  tone: 'positive' | 'accent';
}

interface DynamicIslandProps {
  notification: IslandNotification | null;
}

export function DynamicIsland({ notification }: DynamicIslandProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="island-safe-top pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4"
    >
      <AnimatePresence mode="wait">
        {notification && (
          <motion.div
            key={notification.id}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -14, scale: 0.86, filter: 'blur(6px)' }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1, transition: { duration: 0.15, ease: 'easeOut' } }
                : {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    filter: 'blur(0px)',
                    transition: { type: 'spring', duration: 0.42, bounce: 0.14 },
                  }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }
                : {
                    opacity: 0,
                    y: -10,
                    scale: 0.92,
                    filter: 'blur(4px)',
                    transition: { duration: 0.18, ease: 'easeOut' },
                  }
            }
            className="glass-island inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium"
          >
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                notification.tone === 'positive'
                  ? 'text-[var(--color-positive-subtle)]'
                  : 'text-[var(--color-accent-subtle)]'
              }`}
            >
              {notification.tone === 'positive' ? (
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              ) : (
                <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
              )}
            </span>
            <span>{notification.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
