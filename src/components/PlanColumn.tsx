import { Check } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useRef, type PointerEvent } from 'react';
import type { PlanItem, PricingMode } from '../data/pricing.ts';
import { formatCFA, getPlanPrice } from '../utils/format.ts';
import { AnimatedPrice } from './AnimatedPrice.tsx';

interface PlanColumnProps {
  plan: PlanItem;
  pricingMode: PricingMode;
  onChoose: (plan: PlanItem, triggerElement: HTMLButtonElement) => void;
  disableHoverLift?: boolean;
}

export function PlanColumn({
  plan,
  pricingMode,
  onChoose,
  disableHoverLift = false,
}: PlanColumnProps) {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const activePrice = getPlanPrice(plan, pricingMode);
  const depositAmount = Math.round(activePrice / 2);
  const showDiscount = pricingMode === 'launch' && plan.standardPrice > plan.launchPrice;

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || prefersReducedMotion) return;
    if (!cardRef.current || !glowRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = Math.round(event.clientX - rect.left);
    const y = Math.round(event.clientY - rect.top);
    glowRef.current.style.background = `radial-gradient(280px circle at ${x}px ${y}px, var(--color-glass-shimmer), transparent 72%)`;
  };

  return (
    <motion.article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      whileHover={prefersReducedMotion || disableHoverLift ? undefined : { y: -4 }}
      transition={{ type: 'spring', duration: 0.3, bounce: 0 }}
      className={`glass-interactive relative flex h-full flex-col justify-between gap-7 overflow-hidden rounded-3xl p-6 sm:p-7 ${
        plan.featured ? 'glass-card-featured' : 'glass-card'
      }`}
    >
      {/* Desktop specular mouse reflection layer (hidden on touch via CSS) */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="glass-pointer-glow pointer-events-none absolute inset-0 z-0"
      />

      {/* Upper Header + Price + Single CTA */}
      <div className="relative z-10 space-y-6">
        <div className="space-y-2.5">
          <div className="min-h-6">
            {plan.badge && (
              <span className="text-[13px] font-semibold text-[var(--color-accent-text)]">
                {plan.badge}
              </span>
            )}
          </div>

          <h3 className="type-plan-title text-[var(--color-text-primary)]">{plan.name}</h3>
          <p className="type-body text-[var(--color-text-secondary)]">{plan.humanPromise}</p>
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <AnimatedPrice
              amount={activePrice}
              className="text-3xl font-bold tracking-tight text-[var(--color-text-primary)]"
            />
            {showDiscount && (
              <span className="tabular text-sm font-medium text-[var(--color-text-muted)] line-through">
                {formatCFA(plan.standardPrice)}
              </span>
            )}
          </div>

          <p className="tabular text-sm font-medium text-[var(--color-positive-text)]">
            {formatCFA(depositAmount)} au démarrage (50 %)
          </p>

          <p className="text-[13px] text-[var(--color-text-muted)]">Livré en {plan.delivery}</p>

          {plan.installmentNote && (
            <p className="text-[13px] text-[var(--color-text-muted)]">{plan.installmentNote}</p>
          )}
        </div>

        <div>
          <button
            type="button"
            onClick={(e) => onChoose(plan, e.currentTarget)}
            className={`focus-ring pressable inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full px-6 py-2.5 text-sm font-semibold sm:w-auto ${
              plan.featured
                ? 'hover-accent-fill bg-[var(--color-accent-solid)] text-[var(--color-text-on-accent)]'
                : 'hover-control-fill bg-[var(--color-bg-control)] text-[var(--color-text-primary)]'
            }`}
          >
            {plan.ctaLabel}
          </button>
        </div>
      </div>

      {/* Hairline divider + Strictly 3 single-idea highlights */}
      <ul className="relative z-10 space-y-3.5 border-t border-[var(--color-border-hairline)] pt-6 text-[15px] leading-snug text-[var(--color-text-primary)]">
        {plan.highlights.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <Check
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-text)]"
              strokeWidth={1.75}
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </motion.article>
  );
}
