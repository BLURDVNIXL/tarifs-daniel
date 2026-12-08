import { WORKFLOW_STEPS } from '../data/pricing.ts';
import { BlurReveal } from './BlurReveal.tsx';

const STEP_DELAYS = [0, 0.06, 0.105];

export function ProcessSection() {
  return (
    <section
      aria-labelledby="process-heading"
      className="w-full bg-[var(--color-bg-band)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-5xl space-y-12 px-4 sm:px-6">
        <BlurReveal className="max-w-2xl space-y-3">
          <h2 id="process-heading" className="type-section text-[var(--color-text-primary)]">
            Comment on avance ensemble
          </h2>
          <p className="type-body text-[var(--color-text-secondary)]">
            Pas de jargon technique ni de procédure lourde. Vous voyez toujours le rendu avant de
            vous engager.
          </p>
        </BlurReveal>

        <ol className="grid list-none grid-cols-1 gap-10 p-0 md:grid-cols-3">
          {WORKFLOW_STEPS.map((item, index) => (
            <li key={item.step}>
              <BlurReveal delay={STEP_DELAYS[index] ?? 0} className="space-y-3">
                <span className="tabular block text-sm font-semibold text-[var(--color-accent-text)]">
                  Étape {item.step}
                </span>
                <h3 className="text-lg font-semibold tracking-tight text-[var(--color-text-primary)]">
                  {item.title}
                </h3>
                <p className="type-body text-[15px] text-[var(--color-text-secondary)]">
                  {item.description}
                </p>
              </BlurReveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
