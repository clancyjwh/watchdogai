import { ScanStory } from '../types/scanning';

const RSS2JSON_API_KEY = import.meta.env.VITE_RSS2JSON_API_KEY || '';

interface RSSFeedItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  author?: string;
}

interface RSS2JSONResponse {
  status: string;
  feed: {
    title: string;
  };
  items: RSSFeedItem[];
}

export async function fetchRSSStories(
  sources: string[]
): Promise<ScanStory[]> {
  const allStories: ScanStory[] = [];

  for (const feedUrl of sources) {
    try {
      const url = new URL('https://api.rss2json.com/v1/api.json');
      url.searchParams.append('rss_url', feedUrl);
      url.searchParams.append('api_key', RSS2JSON_API_KEY);
      url.searchParams.append('count', '10');

      const response = await fetch(url.toString());

      if (!response.ok) {
        console.error(`RSS2JSON error for ${feedUrl}:`, response.statusText);
        continue;
      }

      const data: RSS2JSONResponse = await response.json();

      if (data.status === 'ok' && data.items) {
        const stories = data.items.map((item) => ({
          title: item.title,
          url: item.link,
          contentSnippet: stripHtml(item.description || '').slice(0, 200),
          sourceType: 'rss' as const,
          sourceName: data.feed.title || 'RSS Feed',
          topicIds: [],
          publishedAt: item.pubDate,
        }));

        allStories.push(...stories);
      }
    } catch (error) {
      console.error(`Error fetching RSS feed ${feedUrl}:`, error);
    }
  }

  return allStories;
}

function stripHtml(html: string): string {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

export function getDefaultRSSFeeds(industry: string): string[] {
  const feedMap: Record<string, string[]> = {
    technology: [
      'https://techcrunch.com/feed/',
      'https://www.theverge.com/rss/index.xml',
      'https://www.wired.com/feed/rss',
    ],
    finance: [
      'https://www.ft.com/?format=rss',
      'https://www.bloomberg.com/feed/podcast/etf-report.xml',
      'https://www.wsj.com/xml/rss/3_7085.xml',
    ],
    healthcare: [
      'https://www.statnews.com/feed/',
      'https://www.fiercehealthcare.com/rss/xml',
    ],
    retail: [
      'https://www.retaildive.com/feeds/news/',
      'https://www.retailwire.com/feed/',
    ],
    default: [
      'https://techcrunch.com/feed/',
      'https://www.theverge.com/rss/index.xml',
    ],
  };

  return feedMap[industry.toLowerCase()] || feedMap.default;
}
