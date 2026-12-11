export type PlanId = 'free' | 'pro';

export interface Plan {
  id: PlanId;
  name: string;
  tagline: string;
  /** Price in rupees per month. 0 for the free plan. */
  priceInr: number;
  priceNote: string;
  badge?: string;
  /** True while the price is a small test amount, not the real launch price. */
  testPrice?: boolean;
  cta: string;
  features: string[];
  excluded?: string[];
}

export const PAID_PLAN_ID: PlanId = 'pro';

export const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Everything you need to start shortlisting.',
    priceInr: 0,
    priceNote: 'No card, no expiry',
    cta: 'Start free',
    features: [
      'Browse 200+ verified Indian models',
      'On-road price estimate for your state',
      '5-step AI car finder (3 runs a month)',
      'Compare up to 4 cars side by side',
      'EMI and EV break-even calculators',
    ],
    excluded: ['Unlimited AI finder runs', 'Full 5-year ownership reports'],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'For the buyer who wants the full picture before signing.',
    priceInr: 1,
    priceNote: 'per month, taxes included',
    badge: 'Most useful',
    testPrice: true,
    cta: 'Go Pro',
    features: [
      'Everything in Free',
      'Unlimited AI car finder runs',
      'Full 5-year ownership reports you can download',
      'Ask CarSuggest AI without a daily limit',
      'Price-drop alerts on saved cars',
      'Priority answers from the AI assistant',
    ],
  },
];

export function getPlan(id: string | null | undefined): Plan {
  const found = PLANS.find((plan) => plan.id === id);
  return found ?? PLANS[0];
}

/** The app shows rupee amounts without decimals. */
export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
