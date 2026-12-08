import {
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppleAtmosphere } from './components/AppleAtmosphere.tsx';
import { ConfigSheet } from './components/ConfigSheet.tsx';
import { DynamicIsland, type IslandNotification } from './components/DynamicIsland.tsx';
import { FaqAccordion } from './components/FaqAccordion.tsx';
import { IntroSplash } from './components/IntroSplash.tsx';
import { IosSwitch } from './components/IosSwitch.tsx';
import { Navbar } from './components/Navbar.tsx';
import { PlansShowcase } from './components/PlansShowcase.tsx';
import { ProcessSection } from './components/ProcessSection.tsx';
import { SegmentedControl, type SegmentOption } from './components/SegmentedControl.tsx';
import {
  DESIGN_ADDONS,
  DESIGN_PLANS,
  PROFILE,
  WEB_ADDONS,
  WEB_PLANS,
  type PlanItem,
  type PricingMode,
  type ServiceCategory,
} from './data/pricing.ts';
import { useRubberBandScroll } from './hooks/useRubberBandScroll.ts';

const CATEGORY_OPTIONS: SegmentOption<ServiceCategory>[] = [
  { value: 'web', label: 'Sites & Commandes' },
  { value: 'design', label: 'Design & Affiches' },
];

export function App() {
  const prefersReducedMotion = useReducedMotion();
  const [showIntro, setShowIntro] = useState(true);
  const [category, setCategory] = useState<ServiceCategory>('web');
  const [pricingMode, setPricingMode] = useState<PricingMode>('launch');
  const [activeSheetPlanId, setActiveSheetPlanId] = useState<string | null>(null);
  const [selectedWebAddonIds, setSelectedWebAddonIds] = useState<string[]>([]);
  const [selectedDesignAddonIds, setSelectedDesignAddonIds] = useState<string[]>([]);
  const [businessName, setBusinessName] = useState<string>('');
  const [statusAnnouncement, setStatusAnnouncement] = useState<string>('');
  const [islandNotification, setIslandNotification] = useState<IslandNotification | null>(null);
  const [ambientPaused, setAmbientPaused] = useState(false);

  const sheetTriggerRef = useRef<HTMLButtonElement | null>(null);
  const islandTimerRef = useRef<number | null>(null);
  const islandIdRef = useRef(0);

  const plans = category === 'web' ? WEB_PLANS : DESIGN_PLANS;
  const addons = category === 'web' ? WEB_ADDONS : DESIGN_ADDONS;
  const selectedAddonIds = category === 'web' ? selectedWebAddonIds : selectedDesignAddonIds;

  const activeSheetPlan = useMemo(
    () => plans.find((p) => p.id === activeSheetPlanId) ?? null,
    [plans, activeSheetPlanId],
  );
  const isSheetOpen = activeSheetPlan !== null;

  const overscrollY = useRubberBandScroll(showIntro || isSheetOpen);
  const sheetDragY = useMotionValue(0);
  const bgScale = useMotionValue(1);

  // Sync background 3D pushback with sheet open state
  useEffect(() => {
    const targetScale = isSheetOpen && !prefersReducedMotion ? 0.968 : 1;
    if (prefersReducedMotion) {
      bgScale.set(1);
      return;
    }
    const ctrl = animate(bgScale, targetScale, {
      type: 'spring',
      duration: 0.42,
      bounce: 0,
    });
    return () => ctrl.stop();
  }, [isSheetOpen, prefersReducedMotion, bgScale]);

  // Real-time 1:1 link: pulling ConfigSheet downward restores background scale seamlessly
  useMotionValueEvent(sheetDragY, 'change', (latest) => {
    if (!isSheetOpen || prefersReducedMotion) return;
    const progress = Math.max(0, Math.min(1, latest / 320));
    bgScale.set(0.968 + progress * (1 - 0.968));
  });

  useEffect(() => {
    return () => {
      if (islandTimerRef.current !== null) {
        window.clearTimeout(islandTimerRef.current);
      }
    };
  }, []);

  const handleFinishIntro = useCallback(() => {
    setShowIntro(false);
  }, []);

  const notify = useCallback((text: string, tone: 'positive' | 'accent' = 'accent') => {
    setStatusAnnouncement(text);
    islandIdRef.current += 1;
    setIslandNotification({ id: islandIdRef.current, text, tone });

    if (islandTimerRef.current !== null) {
      window.clearTimeout(islandTimerRef.current);
    }
    islandTimerRef.current = window.setTimeout(() => {
      setIslandNotification(null);
    }, 2200);
  }, []);

  const handleCategoryChange = (nextCategory: ServiceCategory) => {
    setCategory(nextCategory);
    setActiveSheetPlanId(null);
    setStatusAnnouncement(
      nextCategory === 'web'
        ? 'Affichage des formules Sites et Commandes.'
        : 'Affichage des forfaits Design et Affiches.',
    );
  };

  const handlePricingModeToggle = (launchEnabled: boolean) => {
    const nextMode: PricingMode = launchEnabled ? 'launch' : 'standard';
    setPricingMode(nextMode);
    notify(
      launchEnabled ? 'Tarif lancement (−30 %) activé' : 'Tarif standard affiché',
      launchEnabled ? 'positive' : 'accent',
    );
  };

  const handleChoosePlan = (plan: PlanItem, triggerElement: HTMLButtonElement) => {
    sheetTriggerRef.current = triggerElement;
    setActiveSheetPlanId(plan.id);
  };

  const handleCloseSheet = useCallback(() => {
    setActiveSheetPlanId(null);
    window.requestAnimationFrame(() => {
      sheetTriggerRef.current?.focus();
    });
  }, []);

  const handleToggleAddon = (addonId: string) => {
    const updater = (prev: string[]) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId];

    if (category === 'web') {
      setSelectedWebAddonIds(updater);
    } else {
      setSelectedDesignAddonIds(updater);
    }
  };

  return (
    <MotionConfig reducedMotion="user" transition={{ type: 'spring', duration: 0.35, bounce: 0 }}>
      <div id="top" className="relative min-h-dvh text-[var(--color-text-primary)]">
        <a href="#contenu-principal" className="skip-link">
          Aller au contenu principal
        </a>

        {/* Persistent empty-mounted polite live region */}
        <div role="status" aria-live="polite" className="sr-only">
          {statusAnnouncement}
        </div>

        {/* Intro Splash with Crown Logo Blur Reveal */}
        <IntroSplash visible={showIntro} onDone={handleFinishIntro} />

        {/* Dynamic Island Smoked-Glass Feedback Capsule */}
        <DynamicIsland notification={islandNotification} />

        {/* Rubber-band scroll + 3D depth pushback background wrapper */}
        <motion.div
          inert={showIntro || isSheetOpen ? true : undefined}
          style={prefersReducedMotion ? undefined : { y: overscrollY }}
        >
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { scale: bgScale, transformOrigin: 'center top' }
            }
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    borderRadius: isSheetOpen ? 24 : 0,
                    filter: isSheetOpen ? 'blur(2px)' : 'none',
                  }
            }
            transition={{ type: 'spring', duration: 0.42, bounce: 0 }}
            className="relative min-h-dvh overflow-x-clip"
          >
            {/* Atmospheric Cupertino pearl backdrop placed INSIDE the glass stacking context */}
            <AppleAtmosphere category={category} ambientPaused={ambientPaused} />

            <div className="relative z-10">
              <Navbar />

              <main id="contenu-principal">
                {/* Hero Section — Editorial Categories Elegant display type */}
                <section className="mx-auto max-w-4xl px-4 pt-14 pb-12 text-center sm:px-6 sm:pt-22 sm:pb-16">
                  <div className="space-y-6">
                    <h1 className="hero-stagger type-display mx-auto text-[var(--color-text-primary)]">
                      Des sites simples qui font vendre
                    </h1>

                    <p className="hero-stagger hero-delay-1 type-lead mx-auto text-[var(--color-text-secondary)]">
                      Pensés pour les marques et commerces en Côte d’Ivoire. Aperçu offert avant de
                      commencer, hébergement à 0 FCFA par mois.
                    </p>

                    <div className="hero-stagger hero-delay-2 flex justify-center pt-2">
                      <SegmentedControl
                        options={CATEGORY_OPTIONS}
                        value={category}
                        onChange={handleCategoryChange}
                        layoutId="category-segment"
                        ariaLabel="Catégorie de prestation"
                      />
                    </div>
                  </div>
                </section>

                {/* Adaptive Mobile Carousel (Option A) / Desktop 3-Column Glass Cards */}
                <section
                  id="tarifs"
                  aria-labelledby="plans-heading"
                  className="mx-auto max-w-5xl px-4 pt-2 pb-18 sm:px-6 sm:pb-24"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-[var(--color-border-hairline)] pb-6 sm:flex-row sm:items-end">
                    <div className="space-y-1.5">
                      <h2
                        id="plans-heading"
                        className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]"
                      >
                        {category === 'web'
                          ? 'Choisissez la formule adaptée'
                          : 'Choisissez votre forfait visuel'}
                      </h2>
                      <p className="text-sm text-[var(--color-text-muted)]">
                        Règlement Wave, Orange Money ou MTN MoMo. Ajustable à tout moment.
                      </p>
                    </div>

                    <div className="sm:max-w-xs">
                      <IosSwitch
                        checked={pricingMode === 'launch'}
                        onChange={handlePricingModeToggle}
                        label="Tarif lancement (−30 %)"
                      />
                    </div>
                  </div>

                  <PlansShowcase
                    category={category}
                    plans={plans}
                    pricingMode={pricingMode}
                    onChoose={handleChoosePlan}
                  />
                </section>

                {/* Human 3-Step Workflow Band */}
                <ProcessSection />

                {/* Editorial Open FAQ */}
                <FaqAccordion />
              </main>

              <footer className="border-t border-[var(--color-border-hairline)] py-8">
                <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-3 px-4 text-xs text-[var(--color-text-muted)] sm:flex-row sm:items-center sm:px-6">
                  <div>
                    <span className="font-semibold text-[var(--color-text-primary)]">
                      {PROFILE.brandName}
                    </span>{' '}
                    · {PROFILE.location}
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <span>{PROFILE.paymentMethods}</span>
                    <button
                      type="button"
                      aria-pressed={ambientPaused}
                      onClick={() => setAmbientPaused((prev) => !prev)}
                      className="focus-ring pressable hover-link inline-flex min-h-11 cursor-pointer items-center text-xs font-medium text-[var(--color-text-muted)] underline decoration-[var(--color-border-hairline)] underline-offset-4 transition-colors duration-150"
                    >
                      {ambientPaused ? 'Activer le fond animé' : 'Mettre en pause le fond'}
                    </button>
                    <a
                      href={`https://wa.me/${PROFILE.whatsappPhone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="focus-ring hover-link inline-flex min-h-11 items-center font-medium text-[var(--color-text-primary)] underline decoration-[var(--color-border-hairline)] underline-offset-4 transition-colors duration-150"
                    >
                      {PROFILE.whatsappFormatted}
                    </a>
                  </div>
                </div>
              </footer>
            </div>
          </motion.div>
        </motion.div>

        {/* Fluid Thick-Glass Configuration Sheet */}
        <ConfigSheet
          plan={activeSheetPlan}
          pricingMode={pricingMode}
          addons={addons}
          selectedAddonIds={selectedAddonIds}
          onToggleAddon={handleToggleAddon}
          businessName={businessName}
          onBusinessNameChange={setBusinessName}
          sheetDragY={sheetDragY}
          onClose={handleCloseSheet}
          onNotify={notify}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
