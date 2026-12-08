import { Check, Copy, MessageCircle, X } from 'lucide-react';
import {
  AnimatePresence,
  animate,
  motion,
  useDragControls,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type PanInfo,
} from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { AddonItem, PlanItem, PricingMode } from '../data/pricing.ts';
import { PROFILE } from '../data/pricing.ts';
import {
  buildQuoteSummaryText,
  buildWhatsAppUrl,
  computeQuoteTotals,
  formatAddonsCountLabel,
  formatCFA,
} from '../utils/format.ts';
import { AnimatedPrice } from './AnimatedPrice.tsx';
import { IosSwitch } from './IosSwitch.tsx';

interface ConfigSheetProps {
  plan: PlanItem | null;
  pricingMode: PricingMode;
  addons: AddonItem[];
  selectedAddonIds: string[];
  onToggleAddon: (addonId: string) => void;
  businessName: string;
  onBusinessNameChange: (name: string) => void;
  sheetDragY: MotionValue<number>;
  onClose: () => void;
  onNotify: (text: string, tone: 'positive' | 'accent') => void;
}

export function ConfigSheet({
  plan,
  pricingMode,
  addons,
  selectedAddonIds,
  onToggleAddon,
  businessName,
  onBusinessNameChange,
  sheetDragY,
  onClose,
  onNotify,
}: ConfigSheetProps) {
  const prefersReducedMotion = useReducedMotion();
  const dragControls = useDragControls();
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);

  const scrimOpacity = useTransform(sheetDragY, [0, 320], [1, 0.12], { clamp: true });

  useEffect(() => {
    if (plan) {
      sheetDragY.set(0);
    }
  }, [plan, sheetDragY]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  // Focus entry, Escape close, and Tab trap inside modal dialog
  useEffect(() => {
    if (!plan) return;

    const rafId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !sheetRef.current) return;

      const focusables = Array.from(
        sheetRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex="0"]',
        ),
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [plan, onClose]);

  const totals = useMemo(() => {
    if (!plan) return null;
    return computeQuoteTotals(plan, pricingMode, addons, selectedAddonIds);
  }, [plan, pricingMode, addons, selectedAddonIds]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 90 || info.velocity.y > 450) {
      onClose();
      return;
    }

    if (prefersReducedMotion) {
      animate(sheetDragY, 0, { duration: 0.15, ease: 'easeOut' });
    } else {
      animate(sheetDragY, 0, {
        type: 'spring',
        duration: 0.42,
        bounce: 0.16,
        velocity: info.velocity.y,
      });
    }
  };

  const quoteText =
    plan && totals ? buildQuoteSummaryText(plan, pricingMode, totals, businessName) : '';
  const whatsappHref = quoteText ? buildWhatsAppUrl(PROFILE.whatsappPhone, quoteText) : '#';

  const handleCopy = async () => {
    if (!quoteText) return;
    try {
      await navigator.clipboard.writeText(quoteText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = quoteText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onNotify('Récapitulatif copié dans le presse-papiers', 'positive');
  };

  return (
    <AnimatePresence>
      {plan && totals && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
          {/* Dimming Scrim fading on open/close AND 1:1 with finger drag */}
          <motion.div
            key="sheet-backdrop"
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.25, ease: 'easeOut' } }}
            exit={{ opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }}
            className="fixed inset-0"
          >
            <motion.div
              style={prefersReducedMotion ? undefined : { opacity: scrimOpacity }}
              className="h-full w-full bg-[var(--color-bg-scrim)]"
            />
          </motion.div>

          {/* Frosted Glass Dialog Panel */}
          <motion.div
            key="sheet-panel"
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-title"
            drag={prefersReducedMotion ? false : 'y'}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0 }}
            dragElastic={{ top: 0.08, bottom: 0.45 }}
            dragMomentum={false}
            onDragEnd={handleDragEnd}
            style={prefersReducedMotion ? undefined : { y: sheetDragY }}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 28, scale: 0.98, filter: 'blur(10px)' }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1, transition: { duration: 0.15, ease: 'easeOut' } }
                : {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    filter: 'blur(0px)',
                    transition: { type: 'spring', duration: 0.42, bounce: 0 },
                  }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }
                : {
                    opacity: 0,
                    y: 12,
                    scale: 0.99,
                    filter: 'blur(4px)',
                    transition: { duration: 0.15, ease: 'easeOut' },
                  }
            }
            className="glass-sheet relative z-10 flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl"
          >
            {/* Dedicated Drag Handle Strip + Header */}
            <div
              onPointerDown={(e) => {
                if (!prefersReducedMotion) dragControls.start(e);
              }}
              className="touch-none border-b border-[var(--color-border-hairline)] px-5 pt-3 pb-4 sm:px-7 sm:pt-5"
            >
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-1 w-9 rounded-full bg-[var(--color-dot-inactive)] sm:hidden"
              />

              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h2
                    id="sheet-title"
                    className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]"
                  >
                    {plan.name}
                  </h2>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    Livraison estimée en {plan.delivery} · {formatAddonsCountLabel(totals.activeAddons.length)}
                  </p>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Fermer la configuration"
                  className="focus-ring pressable hover-control-fill flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--color-bg-control)] text-[var(--color-text-primary)]"
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7">
              {/* Optional Business Name Field (16px on mobile prevents iOS Safari zoom) */}
              <div className="space-y-2">
                <label
                  htmlFor="sheet-org-name"
                  className="block text-sm font-medium text-[var(--color-text-primary)]"
                >
                  Nom de votre activité (facultatif)
                </label>
                <input
                  id="sheet-org-name"
                  name="organization"
                  autoComplete="organization"
                  enterKeyHint="done"
                  type="text"
                  value={businessName}
                  onChange={(e) => onBusinessNameChange(e.target.value)}
                  placeholder="Ex. Sweet Brownies Abidjan"
                  maxLength={50}
                  className="focus-ring min-h-11 w-full rounded-xl border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-3.5 py-2.5 text-base text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)]"
                />
              </div>

              {/* Add-ons List with Native Switches */}
              <div className="space-y-1">
                <h3 className="text-sm font-medium text-[var(--color-text-secondary)]">
                  Options disponibles
                </h3>

                <div className="divide-y divide-[var(--color-border-hairline)]">
                  {addons.map((addon) => {
                    const isIncluded = addon.includedInPlans?.includes(plan.id) ?? false;
                    const isChecked = isIncluded || selectedAddonIds.includes(addon.id);

                    if (isIncluded) {
                      return (
                        <div
                          key={addon.id}
                          className="flex min-h-11 items-center justify-between gap-4 py-3"
                        >
                          <div className="space-y-0.5">
                            <div className="text-[15px] font-medium text-[var(--color-text-primary)]">
                              {addon.name}
                            </div>
                            <div className="text-[13px] text-[var(--color-text-muted)]">
                              {addon.note ?? addon.description}
                            </div>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--color-positive-subtle)] px-3 py-1 text-xs font-semibold text-[var(--color-positive-text)]">
                            <Check className="h-3.5 w-3.5" strokeWidth={2.25} />
                            <span>Inclus</span>
                          </span>
                        </div>
                      );
                    }

                    const priceText = addon.isMonthly
                      ? `+${formatCFA(addon.price)}/mois`
                      : `+${formatCFA(addon.price)}`;

                    return (
                      <div key={addon.id} className="py-1">
                        <IosSwitch
                          checked={isChecked}
                          onChange={() => onToggleAddon(addon.id)}
                          label={addon.name}
                          description={addon.note ?? addon.description}
                          trailingLabel={priceText}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer Totals & Actions with Home Indicator Safe Padding */}
            <div className="sheet-safe-bottom space-y-4 border-t border-[var(--color-border-hairline)] bg-[var(--color-bg-band)] px-5 pt-4 sm:px-7">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-medium text-[var(--color-text-muted)]">
                    Total création
                  </div>
                  <div className="tabular text-xs font-medium text-[var(--color-positive-text)]">
                    Acompte au démarrage (50 %) : {formatCFA(totals.depositAmount)}
                    {totals.monthlyAddonPrice > 0 &&
                      ` · Suivi ${formatCFA(totals.monthlyAddonPrice)}/mois`}
                  </div>
                </div>

                <AnimatedPrice
                  amount={totals.oneTimeTotal}
                  className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]"
                />
              </div>

              <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="focus-ring pressable hover-control-fill inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--color-bg-control)] ps-4 pe-4.5 py-2.5 text-sm font-semibold text-[var(--color-text-primary)]"
                >
                  <span className="relative flex h-4 w-4 items-center justify-center">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {copied ? (
                        <motion.span
                          key="check"
                          initial={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, scale: 0.25, filter: 'blur(4px)' }
                          }
                          animate={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { opacity: 1, scale: 1, filter: 'blur(0px)' }
                          }
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, scale: 0.25, filter: 'blur(4px)' }
                          }
                          transition={
                            prefersReducedMotion
                              ? { duration: 0.15, ease: 'easeOut' }
                              : { type: 'spring', duration: 0.3, bounce: 0 }
                          }
                          className="flex items-center justify-center text-[var(--color-positive-text)]"
                        >
                          <Check className="h-4 w-4" strokeWidth={2.25} />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="copy"
                          initial={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, scale: 0.25, filter: 'blur(4px)' }
                          }
                          animate={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { opacity: 1, scale: 1, filter: 'blur(0px)' }
                          }
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, scale: 0.25, filter: 'blur(4px)' }
                          }
                          transition={
                            prefersReducedMotion
                              ? { duration: 0.15, ease: 'easeOut' }
                              : { type: 'spring', duration: 0.3, bounce: 0 }
                          }
                          className="flex items-center justify-center text-[var(--color-text-primary)]"
                        >
                          <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                  <span>{copied ? 'Récapitulatif copié' : 'Copier le récapitulatif'}</span>
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring pressable hover-accent-fill inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-accent-solid)] ps-5 pe-4.5 py-2.5 text-sm font-semibold text-[var(--color-text-on-accent)] no-underline"
                >
                  <span>Continuer sur WhatsApp</span>
                  <MessageCircle className="h-4 w-4" strokeWidth={2} />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
