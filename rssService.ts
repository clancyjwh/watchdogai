import { supabase } from '../lib/supabase';

export async function setupInitialCompanyData(userId: string) {
  const { data: existingCompany } = await supabase
    .from('user_companies')
    .select('company_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (existingCompany) {
    return existingCompany.company_id;
  }

  const { data: newCompany, error: companyError } = await supabase
    .from('companies')
    .insert({
      name: 'My Company',
      description: 'A new company using WatchDog AI',
      industry: 'Technology',
      geographic_focus: 'United States'
    })
    .select()
    .single();

  if (companyError || !newCompany) {
    console.error('Error creating company:', companyError);
    return null;
  }

  await supabase.from('user_companies').insert({
    user_id: userId,
    company_id: newCompany.id,
    role: 'admin'
  });

  await supabase.from('subscriptions').insert({
    company_id: newCompany.id,
    tier: 'premium',
    status: 'active',
    manual_scan_credits: 300,
    max_tracked_sources: 5,
    current_period_start: new Date().toISOString(),
    current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
  });

  await supabase.from('company_settings').insert({
    company_id: newCompany.id,
    relevance_threshold: 3,
    results_per_scan: 10,
    analysis_depth: 'standard',
    delivery_frequency: 'weekly',
    delivery_method: 'dashboard',
    email_notifications: true,
    high_priority_alerts: true,
    auto_archive_days: 30
  });

  const sampleSources = [
    {
      company_id: newCompany.id,
      name: 'TechCrunch',
      url: 'https://techcrunch.com',
      category: 'News',
      description: 'Leading technology news and startup coverage',
      status: 'active'
    },
    {
      company_id: newCompany.id,
      name: 'Grants.gov',
      url: 'https://grants.gov',
      category: 'Grants',
      description: 'Federal government grants database',
      status: 'active'
    },
    {
      company_id: newCompany.id,
      name: 'Federal Register',
      url: 'https://federalregister.gov',
      category: 'Regulations',
      description: 'Official journal of federal regulations',
      status: 'active'
    }
  ];

  const { data: sources } = await supabase
    .from('tracked_sources')
    .insert(sampleSources)
    .select();

  const sampleTopics = [
    { company_id: newCompany.id, name: 'Artificial Intelligence', is_custom: false },
    { company_id: newCompany.id, name: 'Climate Tech', is_custom: false },
    { company_id: newCompany.id, name: 'Healthcare Innovation', is_custom: false },
    { company_id: newCompany.id, name: 'Funding Opportunities', is_custom: false }
  ];

  const { data: topics } = await supabase
    .from('topics')
    .insert(sampleTopics)
    .select();

  if (sources && topics && sources.length > 0 && topics.length > 0) {
    const sampleUpdates = [
      {
        company_id: newCompany.id,
        source_id: sources[0].id,
        title: 'AI Startup Raises $50M Series B',
        url: 'https://techcrunch.com/example-1',
        summary: 'A promising AI startup focused on natural language processing has secured $50 million in Series B funding.',
        content_type: 'News',
        relevance_score: 5,
        ai_explanation: 'This funding round is highly relevant as it demonstrates strong investor confidence in AI technology, particularly in your focus area.',
        recommended_actions: 'Consider reaching out to explore potential partnerships or monitoring their technology development for competitive intelligence.',
        published_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        is_read: false,
        is_archived: false
      },
      {
        company_id: newCompany.id,
        source_id: sources[1].id,
        title: 'New Federal Grant Program for Clean Energy Projects',
        url: 'https://grants.gov/example-1',
        summary: 'The Department of Energy announces a new $100M grant program supporting innovative clean energy solutions.',
        content_type: 'Grants',
        relevance_score: 4,
        ai_explanation: 'This grant opportunity aligns with sustainable technology initiatives and could provide funding for related projects.',
        recommended_actions: 'Review eligibility requirements and consider submitting an application by the March 15 deadline.',
        published_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        is_read: false,
        is_archived: false
      },
      {
        company_id: newCompany.id,
        source_id: sources[2].id,
        title: 'Proposed Data Privacy Regulations',
        url: 'https://federalregister.gov/example-1',
        summary: 'The FTC proposes new regulations regarding consumer data privacy and security requirements.',
        content_type: 'Regulations',
        relevance_score: 4,
        ai_explanation: 'These proposed regulations may impact data handling practices and require compliance updates.',
        recommended_actions: 'Review the full proposal and assess impact on current data practices. Consider submitting comments during the 60-day comment period.',
        published_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        is_read: false,
        is_archived: false
      },
      {
        company_id: newCompany.id,
        source_id: sources[0].id,
        title: 'Machine Learning Framework Reaches 1.0 Release',
        url: 'https://techcrunch.com/example-2',
        summary: 'Popular open-source ML framework announces stable 1.0 release with improved performance and new features.',
        content_type: 'News',
        relevance_score: 3,
        ai_explanation: 'This stable release could benefit development workflows if currently using or considering this framework.',
        recommended_actions: 'Evaluate new features and performance improvements for potential integration into development stack.',
        published_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        is_read: true,
        is_archived: false
      },
      {
        company_id: newCompany.id,
        source_id: sources[0].id,
        title: 'Tech Industry Employment Report Shows Growth',
        url: 'https://techcrunch.com/example-3',
        summary: 'Latest employment data indicates 15% growth in tech sector jobs over the past quarter.',
        content_type: 'News',
        relevance_score: 2,
        ai_explanation: 'General market insight that may inform hiring strategies and talent acquisition planning.',
        recommended_actions: 'Consider timing for planned hiring initiatives based on competitive market conditions.',
        published_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        is_read: true,
        is_archived: false
      }
    ];

    const { data: insertedUpdates } = await supabase
      .from('updates')
      .insert(sampleUpdates)
      .select();

    if (insertedUpdates && insertedUpdates.length > 0) {
      const updateTopics = [
        { update_id: insertedUpdates[0].id, topic_id: topics[0].id },
        { update_id: insertedUpdates[0].id, topic_id: topics[3].id },
        { update_id: insertedUpdates[1].id, topic_id: topics[1].id },
        { update_id: insertedUpdates[1].id, topic_id: topics[3].id },
        { update_id: insertedUpdates[2].id, topic_id: topics[0].id },
        { update_id: insertedUpdates[3].id, topic_id: topics[0].id },
        { update_id: insertedUpdates[4].id, topic_id: topics[0].id }
      ];

      await supabase.from('update_topics').insert(updateTopics);
    }
  }

  return newCompany.id;
}
