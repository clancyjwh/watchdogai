import { ScanStory, SourceSummary } from '../types/scanning';
import { fetchSerpStories } from './serpService';
import { fetchRSSStories, getDefaultRSSFeeds } from './rssService';

const WEBHOOK_URL = 'https://hook.us2.make.com/pgl69xy425vg3zasl4v0j9qs18ogk9hu';

interface UserScanConfig {
  userId: string;
  companyId: string;
  companyName: string;
  businessDescription: string;
  industry: string;
  monitoringGoals: string;
  location: string;
  locationCountry?: string;
  locationProvince?: string;
  locationCity?: string;
  topics: string[];
  companies: string[];
  rssSources?: Array<{
    name: string;
    url: string;
    rssFeedUrl: string;
    category: string;
  }>;
  contentTypes?: string[];
  analysisDepth?: string;
  geographicFocus?: string;
  currentChallenges?: string;
  businessContext?: string[];
  trackedCompetitors?: string[];
  integrations?: string[];
  recentMilestones?: string[];
  priorityAlerts?: string[];
}

interface ScanResult {
  stories: ScanStory[];
  summaries: SourceSummary[];
  insights: string[];
}

interface WebhookResponse {
  stories: Array<{
    title: string;
    url: string;
    summary: string;
    source: string;
    sourceType: 'grok' | 'perplexity';
    relevanceScore: number;
    relevanceReasoning: string;
    actionability: string;
    businessImpact: string;
    socialSentiment?: string;
    publishedDate: string;
  }>;
  insights: string[];
}

export async function executeScan(config: UserScanConfig): Promise<ScanResult> {
  console.log('Starting scan for user:', config.userId);

  const allStories: ScanStory[] = [];

  try {
    const [serpStories, rssStories, webhookStories] = await Promise.all([
      fetchSerpStories(config.topics, config.industry),
      fetchRSSStories(config.rssSources?.map(s => s.rssFeedUrl) || getDefaultRSSFeeds(config.industry)),
      sendToWebhook(config),
    ]);

    allStories.push(...serpStories, ...rssStories, ...webhookStories);
    console.log(`Fetched ${allStories.length} total stories`);

    const deduplicated = deduplicateStories(allStories);
    console.log(`After deduplication: ${deduplicated.length} stories`);

    const sortedStories = deduplicated.sort(
      (a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0)
    );

    const summaries = await generateSummaries(sortedStories);

    return {
      stories: sortedStories,
      summaries,
      insights: [], // Insights will come from webhook
    };
  } catch (error) {
    console.error('Error in scan execution:', error);
    throw error;
  }
}

async function sendToWebhook(config: UserScanConfig): Promise<ScanStory[]> {
  console.log('📤 Sending data to webhook for AI analysis...');

  try {
    const payload = {
      userId: config.userId,
      companyId: config.companyId,
      companyName: config.companyName,
      businessDescription: config.businessDescription,
      industry: config.industry,
      monitoringGoals: config.monitoringGoals,
      location: config.location,
      locationCountry: config.locationCountry,
      locationProvince: config.locationProvince,
      locationCity: config.locationCity,
      topics: config.topics,
      contentTypes: config.contentTypes || ['news', 'reports', 'regulatory_updates'],
      analysisDepth: config.analysisDepth || 'standard',
      rssSources: config.rssSources || [],
      trackedCompetitors: config.trackedCompetitors || config.companies || [],
      geographicFocus: config.geographicFocus,
      currentChallenges: config.currentChallenges,
      businessContext: config.businessContext || [],
      integrations: config.integrations || [],
      recentMilestones: config.recentMilestones || [],
      priorityAlerts: config.priorityAlerts || [],
      scanType: 'automated',
      requestTimestamp: new Date().toISOString(),
      webhookVersion: '1.0',
    };

    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error('❌ Webhook failed:', response.statusText);
      return [];
    }

    const data: WebhookResponse = await response.json();
    console.log(`✅ Received ${data.stories?.length || 0} stories from webhook`);

    return data.stories.map(story => ({
      title: story.title,
      url: story.url,
      summary: story.summary,
      source: story.source,
      sourceType: story.sourceType,
      sourceName: story.source,
      relevanceScore: story.relevanceScore,
      relevanceReasoning: story.relevanceReasoning,
      actionability: story.actionability,
      businessImpact: story.businessImpact,
      socialSentiment: story.socialSentiment,
      publishedDate: new Date(story.publishedDate),
    }));
  } catch (error) {
    console.error('❌ Webhook error:', error);
    return [];
  }
}

function deduplicateStories(stories: ScanStory[]): ScanStory[] {
  const seen = new Map<string, ScanStory>();

  for (const story of stories) {
    const normalizedTitle = normalizeTitle(story.title);
    const normalizedUrl = normalizeUrl(story.url);
    const key = `${normalizedTitle}|${normalizedUrl}`;

    if (!seen.has(key)) {
      seen.set(key, story);
    }
  }

  return Array.from(seen.values());
}

function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
}

function normalizeUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname + urlObj.pathname;
  } catch {
    return url.toLowerCase();
  }
}

async function generateSummaries(stories: ScanStory[]): Promise<SourceSummary[]> {
  const storiesBySource = new Map<string, ScanStory[]>();

  for (const story of stories) {
    const key = `${story.sourceType}:${story.sourceName}`;
    if (!storiesBySource.has(key)) {
      storiesBySource.set(key, []);
    }
    storiesBySource.get(key)!.push(story);
  }

  const summaries: SourceSummary[] = [];

  for (const [key, sourceStories] of storiesBySource.entries()) {
    const [sourceType, sourceName] = key.split(':');

    const topStories = sourceStories
      .sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0))
      .slice(0, 3);

    const summary = topStories.length > 0
      ? `Found ${sourceStories.length} stories. Top items: ${topStories.map(s => s.title).join('; ')}`
      : 'No significant stories found.';

    summaries.push({
      sourceType: sourceType as 'grok' | 'serp' | 'rss' | 'perplexity',
      sourceName,
      summary,
      storyCount: sourceStories.length,
    });
  }

  return summaries;
}
