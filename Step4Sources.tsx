import { ScanStory } from '../types/scanning';

const SERPAPI_KEY = import.meta.env.VITE_SERPAPI_KEY || '';

interface SerpNewsResult {
  title: string;
  link: string;
  snippet: string;
  source: string;
  date?: string;
}

export async function fetchSerpStories(
  topics: string[],
  industry: string
): Promise<ScanStory[]> {
  const query = `${topics.join(' OR ')} ${industry}`;

  try {
    const url = new URL('https://serpapi.com/search');
    url.searchParams.append('engine', 'google_news');
    url.searchParams.append('q', query);
    url.searchParams.append('api_key', SERPAPI_KEY);
    url.searchParams.append('num', '20');

    const response = await fetch(url.toString());

    if (!response.ok) {
      console.error('SerpAPI error:', response.statusText);
      return [];
    }

    const data = await response.json();
    const newsResults: SerpNewsResult[] = data.news_results || [];

    return newsResults.map((result) => ({
      title: result.title,
      url: result.link,
      contentSnippet: result.snippet || '',
      sourceType: 'serp' as const,
      sourceName: result.source || 'Google News',
      topicIds: [],
      publishedAt: result.date,
    })).slice(0, 20);
  } catch (error) {
    console.error('Error fetching SERP stories:', error);
    return [];
  }
}
