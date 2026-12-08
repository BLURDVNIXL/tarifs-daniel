import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import type { ServiceCategory } from '../data/pricing.ts';

interface AppleAtmosphereProps {
  category: ServiceCategory;
  ambientPaused: boolean;
}

export function AppleAtmosphere({ category, ambientPaused }: AppleAtmosphereProps) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();

  const yA = useTransform(scrollY, [0, 1400], [0, 110]);
  const yB = useTransform(scrollY, [0, 1400], [0, -85]);
  const yC = useTransform(scrollY, [0, 1400], [0, 70]);

  const disableParallax = Boolean(prefersReducedMotion || ambientPaused);

  return (
    <div
      aria-hidden="true"
      className={`apple-atmosphere ${ambientPaused ? 'atmosphere-paused' : ''}`}
    >
      <motion.div
        style={disableParallax ? undefined : { y: yA }}
        className="pointer-events-none absolute inset-0"
      >
        <div className="atmosphere-orb atmosphere-orb-a orb-drift-a" />
      </motion.div>

      <motion.div
        style={disableParallax ? undefined : { y: yB }}
        className="pointer-events-none absolute inset-0"
      >
        <div className="atmosphere-orb atmosphere-orb-b orb-drift-b" />
      </motion.div>

      <motion.div
        style={disableParallax ? undefined : { y: yC }}
        className="pointer-events-none absolute inset-0"
      >
        <div className="atmosphere-orb atmosphere-orb-c orb-drift-c" />
        <div
          className={`atmosphere-orb atmosphere-orb-design orb-drift-b ${
            category === 'design' ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </motion.div>
    </div>
  );
}
