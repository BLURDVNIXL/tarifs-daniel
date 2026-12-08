import { animate, useMotionValue, useReducedMotion, type MotionValue } from 'motion/react';
import { useEffect, useRef } from 'react';

/** Courbe de résistance progressive d’Apple (WWDC Designing Fluid Interfaces). */
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

export function useRubberBandScroll(disabled: boolean): MotionValue<number> {
  const prefersReducedMotion = useReducedMotion();
  const overscrollY = useMotionValue(0);
  const rawOverscrollRef = useRef(0);
  const wheelTimerRef = useRef<number | null>(null);
  const activeAnimationRef = useRef<ReturnType<typeof animate> | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const isPullingBoundaryRef = useRef<boolean>(false);

  useEffect(() => {
    if (disabled || prefersReducedMotion) {
      activeAnimationRef.current?.stop();
      rawOverscrollRef.current = 0;
      overscrollY.set(0);
      return;
    }

    const releaseSpring = (bounce = 0.18) => {
      activeAnimationRef.current?.stop();
      rawOverscrollRef.current = 0;
      isPullingBoundaryRef.current = false;
      activeAnimationRef.current = animate(overscrollY, 0, {
        type: 'spring',
        duration: 0.48,
        bounce,
      });
    };

    const isAtTop = () => window.scrollY <= 1;
    const isAtBottom = () => {
      const docHeight = document.documentElement.scrollHeight;
      return window.scrollY + window.innerHeight >= docHeight - 2;
    };

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) < 0.5) return;

      const pullingTop = isAtTop() && event.deltaY < 0;
      const pullingBottom = isAtBottom() && event.deltaY > 0;
      const reversingFromTop = rawOverscrollRef.current > 0 && event.deltaY > 0;
      const reversingFromBottom = rawOverscrollRef.current < 0 && event.deltaY < 0;

      if (!pullingTop && !pullingBottom && !reversingFromTop && !reversingFromBottom) {
        return;
      }

      activeAnimationRef.current?.stop();

      const nextRaw = Math.max(-150, Math.min(150, rawOverscrollRef.current - event.deltaY * 0.45));
      if (reversingFromTop && nextRaw <= 0) {
        rawOverscrollRef.current = 0;
        overscrollY.set(0);
        return;
      }
      if (reversingFromBottom && nextRaw >= 0) {
        rawOverscrollRef.current = 0;
        overscrollY.set(0);
        return;
      }

      rawOverscrollRef.current = nextRaw;
      overscrollY.set(rubberband(nextRaw, 260, 0.55));

      if (wheelTimerRef.current !== null) {
        window.clearTimeout(wheelTimerRef.current);
      }
      wheelTimerRef.current = window.setTimeout(() => {
        releaseSpring(0.18);
      }, 110);
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      activeAnimationRef.current?.stop();
      touchStartYRef.current = event.touches[0].clientY;
      isPullingBoundaryRef.current = false;
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length !== 1 || touchStartYRef.current === null) return;
      const currentY = event.touches[0].clientY;
      const delta = currentY - touchStartYRef.current;

      const pullingTop = isAtTop() && delta > 0;
      const pullingBottom = isAtBottom() && delta < 0;

      if (pullingTop || pullingBottom || isPullingBoundaryRef.current) {
        if (!isPullingBoundaryRef.current) {
          touchStartYRef.current = currentY;
          isPullingBoundaryRef.current = true;
          return;
        }
        const rawDelta = Math.max(-180, Math.min(180, delta * 0.65));
        rawOverscrollRef.current = rawDelta;
        overscrollY.set(rubberband(rawDelta, 320, 0.55));
      } else {
        touchStartYRef.current = currentY;
      }
    };

    const handleTouchEnd = () => {
      touchStartYRef.current = null;
      if (rawOverscrollRef.current !== 0 || overscrollY.get() !== 0) {
        releaseSpring(0.2);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      if (wheelTimerRef.current !== null) {
        window.clearTimeout(wheelTimerRef.current);
      }
      activeAnimationRef.current?.stop();
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [disabled, prefersReducedMotion, overscrollY]);

  return overscrollY;
}
