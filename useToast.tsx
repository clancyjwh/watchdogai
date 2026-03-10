export interface PricingTier {
  id: 'basic' | 'premium' | 'enterprise';
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  maxSources: number;
  features: string[];
  scanCredits: string;
  popular?: boolean;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'basic',
    name: 'Basic',
    monthlyPrice: 29,
    annualPrice: 261,
    maxSources: 3,
    scanCredits: '5 manual scan credits/month',
    features: [
      '3 monitored sources',
      'Weekly updates',
      'Email delivery',
      '5 manual scan credits/month'
    ]
  },
  {
    id: 'premium',
    name: 'Premium',
    monthlyPrice: 79,
    annualPrice: 711,
    maxSources: 10,
    scanCredits: '20 manual scan credits/month',
    popular: true,
    features: [
      '10 monitored sources',
      'Bi-weekly updates',
      'Email + Dashboard delivery',
      '20 manual scan credits/month',
      'Advanced filtering'
    ]
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    monthlyPrice: 199,
    annualPrice: 1791,
    maxSources: 25,
    scanCredits: 'Unlimited manual scans',
    features: [
      '25 monitored sources',
      'Custom frequency',
      'Multi-channel delivery',
      'Unlimited manual scans',
      'Priority support',
      'API access'
    ]
  }
];

export function getPricingTier(tierId: 'basic' | 'premium' | 'enterprise'): PricingTier {
  return PRICING_TIERS.find(t => t.id === tierId) || PRICING_TIERS[0];
}
