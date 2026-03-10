export function getMockTopics(industry: string): string[] {
  const topicsByIndustry: Record<string, string[]> = {
    'Technology & Software': [
      'Artificial Intelligence',
      'Cloud Computing',
      'Cybersecurity',
      'Software Development',
      'Tech Regulations',
      'Startup Funding'
    ],
    'Healthcare & Medical': [
      'Healthcare Policy',
      'Medical Research',
      'FDA Approvals',
      'Patient Care Standards',
      'Health Insurance',
      'Medical Technology'
    ],
    'Real Estate & Property Management': [
      'Real Estate Market Trends',
      'Property Regulations',
      'Zoning Laws',
      'Housing Market',
      'Commercial Real Estate',
      'Property Technology'
    ],
    'Legal Services': [
      'Legal Technology',
      'Court Decisions',
      'Legislative Changes',
      'Legal Ethics',
      'Practice Management',
      'Legal Research'
    ],
    'Financial Services': [
      'Financial Regulations',
      'Banking Technology',
      'Investment Trends',
      'Cryptocurrency',
      'Compliance Requirements',
      'Financial Markets'
    ]
  };

  return topicsByIndustry[industry] || [
    'Industry News',
    'Regulatory Changes',
    'Market Trends',
    'Technology Innovation',
    'Competitive Intelligence',
    'Business Strategy'
  ];
}

export function getMockSources(topics: string[], industry: string) {
  return [
    {
      name: 'Industry Weekly',
      url: 'https://industryweekly.com',
      category: 'News',
      description: 'Leading industry news and analysis covering market trends and developments',
      relevanceScore: 9
    },
    {
      name: 'Regulatory Monitor',
      url: 'https://regulatorymonitor.gov',
      category: 'Legislation',
      description: 'Government regulatory updates and compliance requirements',
      relevanceScore: 8
    },
    {
      name: 'Grants Database',
      url: 'https://grantsdatabase.org',
      category: 'Grants',
      description: 'Federal and state grant opportunities for businesses',
      relevanceScore: 7
    },
    {
      name: 'Market Research Today',
      url: 'https://marketresearch.com',
      category: 'Reports',
      description: 'In-depth market research and industry reports',
      relevanceScore: 8
    },
    {
      name: 'Tech Innovation Blog',
      url: 'https://techinnovation.blog',
      category: 'News',
      description: 'Latest technology trends and innovation news',
      relevanceScore: 7
    }
  ];
}
