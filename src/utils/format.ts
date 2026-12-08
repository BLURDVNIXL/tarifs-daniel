import type { AddonItem, PlanItem, PricingMode } from '../data/pricing.ts';

const cfaFormatter = new Intl.NumberFormat('fr-FR');
const frPluralRules = new Intl.PluralRules('fr-FR');

/** Formate un montant en FCFA avec Intl.NumberFormat('fr-FR'). */
export function formatCFA(amount: number): string {
  return `${cfaFormatter.format(Math.round(amount))}\u00A0FCFA`;
}

/** Retourne un libellé pluriel complet sans concaténation de suffixe. */
export function formatAddonsCountLabel(count: number): string {
  if (count === 0) return 'Aucune option ajoutée';
  return frPluralRules.select(count) === 'one'
    ? '1 option ajoutée'
    : `${cfaFormatter.format(count)} options ajoutées`;
}

export function getPlanPrice(plan: PlanItem, mode: PricingMode): number {
  return mode === 'launch' ? plan.launchPrice : plan.standardPrice;
}

export interface QuoteTotals {
  basePrice: number;
  standardReferencePrice: number;
  addonsTotal: number;
  oneTimeTotal: number;
  depositAmount: number;
  balanceAmount: number;
  monthlyAddonPrice: number;
  activeAddons: AddonItem[];
}

export function computeQuoteTotals(
  plan: PlanItem,
  mode: PricingMode,
  addonsCatalog: AddonItem[],
  selectedAddonIds: string[],
): QuoteTotals {
  const basePrice = getPlanPrice(plan, mode);
  const standardReferencePrice = plan.standardPrice;

  const activeAddons = addonsCatalog.filter((addon) => {
    const isIncluded = addon.includedInPlans?.includes(plan.id) ?? false;
    return !isIncluded && selectedAddonIds.includes(addon.id);
  });

  const addonsTotal = activeAddons
    .filter((a) => !a.isMonthly)
    .reduce((sum, a) => sum + a.price, 0);

  const monthlyAddonPrice = activeAddons
    .filter((a) => a.isMonthly)
    .reduce((sum, a) => sum + a.price, 0);

  const oneTimeTotal = basePrice + addonsTotal;
  const depositAmount = Math.round(oneTimeTotal / 2);
  const balanceAmount = oneTimeTotal - depositAmount;

  return {
    basePrice,
    standardReferencePrice,
    addonsTotal,
    oneTimeTotal,
    depositAmount,
    balanceAmount,
    monthlyAddonPrice,
    activeAddons,
  };
}

export function buildQuoteSummaryText(
  plan: PlanItem,
  mode: PricingMode,
  totals: QuoteTotals,
  businessName: string,
): string {
  const trimmedName = businessName.trim();
  const modeLabel = mode === 'launch' ? 'Tarif lancement (−30 %)' : 'Tarif standard';
  const lines: string[] = [
    `Bonjour Daniel, je souhaite commander la formule ${plan.name} (${modeLabel}).`,
  ];

  if (trimmedName) {
    lines.push(`Activité : ${trimmedName}`);
  }

  lines.push(`Formule de base : ${formatCFA(totals.basePrice)}`);

  if (plan.domainIncluded) {
    lines.push('Nom de domaine .com (1re année) : Inclus');
  }

  for (const addon of totals.activeAddons) {
    if (addon.isMonthly) {
      lines.push(`Option mensuelle : ${addon.name} (+${formatCFA(addon.price)}/mois)`);
    } else {
      lines.push(`Option : ${addon.name} (+${formatCFA(addon.price)})`);
    }
  }

  lines.push(`Total création : ${formatCFA(totals.oneTimeTotal)}`);
  lines.push(
    `Acompte démarrage (50 %) : ${formatCFA(totals.depositAmount)} · Solde livraison : ${formatCFA(totals.balanceAmount)}`,
  );

  if (totals.monthlyAddonPrice > 0) {
    lines.push(`Suivi mensuel optionnel : ${formatCFA(totals.monthlyAddonPrice)}/mois`);
  }

  lines.push('Pouvez-vous me confirmer les prochaines étapes (aperçu et devis) ?');
  return lines.join('\n');
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
