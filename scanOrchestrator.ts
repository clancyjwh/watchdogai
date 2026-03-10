export interface OnboardingState {
  currentStep: number;
  companyName: string;
  businessDescription: string;
  industry: string;
  monitoringGoals: string[];
  locationCountry: string;
  locationProvince: string;
  locationCity: string;
  businessContext: string[];
  suggestedTopics: string[];
  selectedTopics: string[];
  customTopics: string[];
  selectedContentTypes: string[];
  selectedTier: 'basic' | 'premium' | 'enterprise';
  frequency: string;
  analysisDepth: string;
  resultsPerScan: number;
}

export const INDUSTRIES = [
  'Real Estate & Property Management',
  'Legal Services',
  'Technology & Software',
  'Healthcare & Medical',
  'Financial Services',
  'Manufacturing',
  'Retail & E-commerce',
  'Education',
  'Hospitality & Tourism',
  'Construction',
  'Marketing & Advertising',
  'Consulting',
  'Other'
];

export const MONITORING_GOALS = [
  'Industry news',
  'New rules and regulations',
  'What competitors are doing',
  'New technology',
  'Policy changes',
  'Grants and funding',
  'Economic trends',
  'Customer feedback',
  'Supply chain news',
  'Mergers and acquisitions'
];

export const BUSINESS_CONTEXT_OPTIONS = [
  'Non-profit organization',
  'Government/Public sector',
  'B2B (business to business)',
  'B2C (business to consumer)',
  'Startup/Early stage',
  'Enterprise/Large organization',
  'Regulated industry'
];

export const CONTENT_TYPES = [
  { id: 'news', label: 'News Articles', icon: 'Newspaper' },
  { id: 'legislation', label: 'Legislation & Regulations', icon: 'FileText' },
  { id: 'grants', label: 'Grant Opportunities', icon: 'DollarSign' },
  { id: 'reports', label: 'Industry Reports & Research', icon: 'BarChart' },
  { id: 'press', label: 'Press Releases & Announcements', icon: 'Megaphone' },
  { id: 'government', label: 'Government Updates', icon: 'Building2' },
  { id: 'competitor', label: 'Competitor News', icon: 'Briefcase' }
];

