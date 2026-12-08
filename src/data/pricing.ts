/**
 * ============================================================================
 * FICHIER DES TARIFS — DANIEL ADJIRI
 * ============================================================================
 * Modifie uniquement les montants et textes ci-dessous pour mettre à jour
 * l’ensemble de la page et des messages WhatsApp.
 * ============================================================================
 */

export type ServiceCategory = 'web' | 'design';
export type PricingMode = 'launch' | 'standard';

export interface PlanItem {
  id: string;
  category: ServiceCategory;
  name: string;
  humanPromise: string;
  launchPrice: number;
  standardPrice: number;
  delivery: string;
  domainIncluded: boolean;
  featured?: boolean;
  badge?: string;
  ctaLabel: string;
  installmentNote?: string;
  highlights: [string, string, string];
}

export interface AddonItem {
  id: string;
  category: ServiceCategory;
  name: string;
  description: string;
  price: number;
  isMonthly?: boolean;
  includedInPlans?: string[];
  note?: string;
}

export interface WorkflowStep {
  step: number;
  title: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const PROFILE = {
  brandName: 'Daniel Adjiri',
  whatsappPhone: '2250778780255',
  whatsappFormatted: '+225 07 78 78 02 55',
  portfolioUrl: 'https://portfolio-daniel-dce9.vercel.app/',
  location: 'Abidjan & Yamoussoukro · Côte d’Ivoire',
  paymentMethods: 'Wave · Orange Money · MTN MoMo',
};

export const WEB_PLANS: PlanItem[] = [
  {
    id: 'vitrine',
    category: 'web',
    name: 'Vitrine',
    humanPromise: 'Soyez trouvé sur Google et rassurez vos clients au premier coup d’œil.',
    launchPrice: 35000,
    standardPrice: 55000,
    delivery: '3 jours',
    domainIncluded: false,
    ctaLabel: 'Choisir Vitrine',
    highlights: [
      'Présentation claire des offres, tarifs et localisation Maps',
      'Bouton de contact direct vers votre WhatsApp',
      'Hébergement gratuit à 0 FCFA par mois',
    ],
  },
  {
    id: 'catalogue',
    category: 'web',
    name: 'Catalogue WhatsApp',
    humanPromise: 'Vos clients composent leur panier seuls, sans cinquante messages privés.',
    launchPrice: 59000,
    standardPrice: 85000,
    delivery: '5 jours',
    domainIncluded: true,
    featured: true,
    badge: 'Recommandé',
    ctaLabel: 'Choisir Catalogue',
    highlights: [
      'Catalogue jusqu’à 30 articles avec calcul de livraison',
      'Commande complète envoyée prête à encaisser sur WhatsApp',
      'Adresse .com offerte la première année',
    ],
  },
  {
    id: 'pro',
    category: 'web',
    name: 'Boutique Pro',
    humanPromise: 'Modifiez vos prix, vos stocks et vos articles directement depuis votre téléphone.',
    launchPrice: 89000,
    standardPrice: 130000,
    delivery: '7 à 10 jours',
    domainIncluded: true,
    ctaLabel: 'Choisir Boutique Pro',
    installmentNote: 'Paiement possible en 2 fois (44 500 FCFA × 2) ou 3 étapes',
    highlights: [
      'Catalogue interactif ou prise de rendez-vous par créneaux',
      'Espace privé sur téléphone pour changer prix et stocks en 1 clic',
      'Adresse .com offerte la 1re année et vidéo de prise en main',
    ],
  },
];

export const DESIGN_PLANS: PlanItem[] = [
  {
    id: 'visuel-unite',
    category: 'design',
    name: 'Affiche unique',
    humanPromise: 'Un visuel net qui attire l’attention et annonce clairement votre offre.',
    launchPrice: 8000,
    standardPrice: 12000,
    delivery: '24 à 48h',
    domainIncluded: false,
    ctaLabel: 'Choisir Affiche',
    highlights: [
      'Création sur mesure adaptée à vos couleurs et à votre cible',
      'Format haute définition prêt pour WhatsApp, Instagram ou l’impression',
      'Deux séries d’ajustements incluses avant livraison',
    ],
  },
  {
    id: 'pack-3-visuels',
    category: 'design',
    name: 'Pack 3 visuels',
    humanPromise: 'Trois créations coordonnées pour lancer une promo ou un événement.',
    launchPrice: 20000,
    standardPrice: 30000,
    delivery: '3 jours',
    domainIncluded: false,
    featured: true,
    badge: 'Recommandé',
    ctaLabel: 'Choisir Pack 3',
    highlights: [
      'Trois visuels distincts pour vos annonces, tarifs et produits',
      'Déclinaison offerte au format Statut WhatsApp et Story',
      'Fichiers prêts à publier sur vos réseaux',
    ],
  },
  {
    id: 'pack-mensuel',
    category: 'design',
    name: 'Forfait 6 visuels',
    humanPromise: 'Gardez une communication soignée tout le mois sans courir.',
    launchPrice: 35000,
    standardPrice: 50000,
    delivery: 'Sur le mois',
    domainIncluded: false,
    ctaLabel: 'Choisir Forfait 6',
    highlights: [
      'Six créations réparties selon votre rythme de publication',
      'Cohérence visuelle constante sur toute votre page',
      'Traitement prioritaire sous 24 à 48h pour chaque annonce',
    ],
  },
];

export const WEB_ADDONS: AddonItem[] = [
  {
    id: 'domaine-com',
    category: 'web',
    name: 'Nom de domaine .com (1 an)',
    description: 'Votre adresse personnalisée configurée à votre nom.',
    price: 10000,
    includedInPlans: ['catalogue', 'pro'],
    note: 'Renouvellement 12 000 FCFA/an dès la 2e année, vous restez propriétaire.',
  },
  {
    id: 'pack-annonce',
    category: 'web',
    name: 'Trois visuels d’annonce assortis',
    description: 'Prêts pour annoncer votre site sur Instagram et Statut WhatsApp.',
    price: 15000,
  },
  {
    id: 'livraison-express',
    category: 'web',
    name: 'Livraison accélérée (48h – 72h)',
    description: 'Passage en priorité pour publier votre site dès cette semaine.',
    price: 10000,
  },
  {
    id: 'suivi-mensuel',
    category: 'web',
    name: 'Mises à jour mensuelles (sans engagement)',
    description: 'Ajouts d’articles, changements de prix et assistance continue.',
    price: 7500,
    isMonthly: true,
  },
];

export const DESIGN_ADDONS: AddonItem[] = [
  {
    id: 'declinaison-story',
    category: 'design',
    name: 'Format Statut WhatsApp et Story',
    description: 'Adaptation verticale haute définition prête à publier.',
    price: 3000,
  },
  {
    id: 'urgence-24h',
    category: 'design',
    name: 'Livraison prioritaire sous 24h',
    description: 'Traitement immédiat pour vos annonces de dernière minute.',
    price: 5000,
  },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: 1,
    title: 'Cinq minutes sur WhatsApp',
    description:
      'Vous m’expliquez votre activité et ce que vous vendez, simplement par message ou vocal.',
  },
  {
    step: 2,
    title: 'Un aperçu gratuit avant de payer',
    description:
      'Je prépare une première maquette à votre nom. Vous la testez sur votre téléphone sans engagement.',
  },
  {
    step: 3,
    title: 'Mise en ligne en quelques jours',
    description:
      'Une fois validé, règlement souple (50 % au lancement, 50 % à la livraison) par Wave, Orange Money ou MTN.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'domain-renewal',
    question: 'Doit-on payer un abonnement chaque mois ou chaque année ?',
    answer:
      'L’hébergement de votre site coûte 0 FCFA par mois et 0 FCFA par an. Le seul frais annuel, à partir de la deuxième année, est le renouvellement du nom de domaine .com (environ 12 000 FCFA par an, partout dans le monde). La première année est offerte dès Catalogue WhatsApp.',
  },
  {
    id: 'payment-schedule',
    question: 'Comment se passe le paiement ?',
    answer:
      'Tout se règle simplement en Côte d’Ivoire par Wave, Orange Money ou MTN MoMo, avec devis et contrat clairs. Pour Vitrine et Catalogue, 50 % au démarrage après l’aperçu et 50 % à la mise en ligne. Pour Boutique Pro, un règlement en deux ou trois fois est possible.',
  },
  {
    id: 'free-preview',
    question: 'Puis-je voir mon site avant de payer ?',
    answer:
      'Oui. Avant même l’acompte, je prépare un aperçu gratuit personnalisé avec le nom de votre activité et vos premiers articles. Vous l’essayez sur votre téléphone et vous ne validez que si le résultat vous convient.',
  },
  {
    id: 'updates-after',
    question: 'Et si je veux modifier un prix ou un produit plus tard ?',
    answer:
      'Pendant les 14 jours qui suivent la livraison, les petits ajustements sont offerts. Avec Boutique Pro, vous modifiez tout vous-même depuis votre téléphone. Sinon, vous pouvez demander une mise à jour ponctuelle dès 5 000 FCFA ou prendre le suivi mensuel à 7 500 FCFA par mois.',
  },
];
