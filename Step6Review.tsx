import { ScanStory } from '../types/scanning';

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY || '';

interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

async function callOpenAI(messages: OpenAIMessage[]): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4-turbo-preview',
      messages,
      temperature: 0.7,
      max_tokens: 1000,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
}

export async function scoreStoryRelevance(
  story: ScanStory,
  userTopics: string[],
  userIndustry: string
): Promise<number> {
  const prompt = `You are a content relevance scorer. Rate this story's relevance on a scale of 1-10.

Story Title: ${story.title}
Story Snippet: ${story.contentSnippet}

User's Industry: ${userIndustry}
User's Topics of Interest: ${userTopics.join(', ')}

Provide ONLY a single number from 1-10, where:
- 1-3: Not relevant
- 4-6: Somewhat relevant
- 7-8: Relevant
- 9-10: Highly relevant

Score:`;

  const messages: OpenAIMessage[] = [
    { role: 'system', content: 'You are a content relevance scoring assistant. Always respond with only a number from 1-10.' },
    { role: 'user', content: prompt }
  ];

  const result = await callOpenAI(messages);
  const score = parseInt(result.trim(), 10);

  return isNaN(score) ? 5 : Math.max(1, Math.min(10, score));
}

export async function generateSourceSummary(
  stories: ScanStory[],
  sourceName: string
): Promise<string> {
  const storyTitles = stories.map(s => `- ${s.title}`).join('\n');

  const prompt = `Generate a brief 2-3 sentence summary of the following stories from ${sourceName}:

${storyTitles}

Summary:`;

  const messages: OpenAIMessage[] = [
    { role: 'system', content: 'You are a content summarization assistant. Keep summaries concise and informative.' },
    { role: 'user', content: prompt }
  ];

  return await callOpenAI(messages);
}

export async function generateKeyInsights(
  allStories: ScanStory[],
  userTopics: string[]
): Promise<string[]> {
  const topStories = allStories
    .filter(s => (s.relevanceScore || 0) >= 7)
    .slice(0, 20)
    .map(s => `- ${s.title}`)
    .join('\n');

  const prompt = `Based on these high-relevance stories, generate 3-5 key insights for a user interested in: ${userTopics.join(', ')}

Stories:
${topStories}

Generate 3-5 bullet points with actionable insights. Format as a simple list with each insight on a new line starting with "- ".`;

  const messages: OpenAIMessage[] = [
    { role: 'system', content: 'You are an insights generator. Provide clear, actionable insights based on current news and trends.' },
    { role: 'user', content: prompt }
  ];

  const result = await callOpenAI(messages);

  return result
    .split('\n')
    .filter(line => line.trim().startsWith('-'))
    .map(line => line.trim().substring(1).trim())
    .slice(0, 5);
}
