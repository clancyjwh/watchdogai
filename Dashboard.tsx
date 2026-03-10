import { useState, useEffect } from 'react';
import { Archive as ArchiveIcon } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StoryCard from '../components/StoryCard';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../hooks/useToast';

interface ScoreBreakdown {
  timeliness_0_100: number;
  alignment_0_100: number;
  source_quality_0_100: number;
  acceleration_0_100: number;
  downstream_consequence_0_100: number;
}

interface ArchivedStory {
  id: string;
  rank?: number;
  headline?: string;
  title?: string;
  url: string;
  source_name: string;
  primary_label?: 'Risk' | 'Opportunity' | 'Both';
  relevance_score_0_100?: number;
  published_at?: string;
  content_type?: string;
  summary?: string;
  key_insights?: string[];
  score_breakdown?: ScoreBreakdown;
  justification?: string;
  next_steps?: string[];
  divergence_flag?: boolean;
  divergence_note?: string;
  archived_at?: string;
  created_at?: string;
  scans?: {
    started_at: string;
  };
}

export default function Archive() {
  const { user } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [archivedStories, setArchivedStories] = useState<ArchivedStory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadArchivedStories();
  }, [user]);

  const loadArchivedStories = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('scan_stories')
      .select(`
        *,
        scans!inner(user_id, started_at)
      `)
      .eq('scans.user_id', user.id)
      .eq('is_archived', true)
      .order('archived_at', { ascending: false, nullsLast: true })
      .order('created_at', { ascending: false });

    setArchivedStories(data || []);
    setLoading(false);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <ToastContainer />

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Archived Stories</h1>
          <div className="text-sm text-gray-600">
            {archivedStories.length} {archivedStories.length === 1 ? 'story' : 'stories'}
          </div>
        </div>

        {archivedStories.length === 0 ? (
          <div className="bg-white border border-gray-200 p-12 text-center">
            <ArchiveIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No archived stories</h3>
            <p className="text-gray-600">Stories from previous scans will appear here when new scans complete</p>
          </div>
        ) : (
          <div className="space-y-4">
            {archivedStories.map((story, index) => (
              <StoryCard
                key={story.id}
                rank={story.rank || index + 1}
                headline={story.headline || story.title || 'Untitled'}
                url={story.url}
                sourceName={story.source_name}
                primaryLabel={story.primary_label || 'Opportunity'}
                relevanceScore={story.relevance_score_0_100 || 0}
                publishedAt={story.published_at}
                contentType={story.content_type}
                summary={story.summary}
                keyInsights={story.key_insights}
                scoreBreakdown={story.score_breakdown}
                justification={story.justification}
                nextSteps={story.next_steps}
                divergenceFlag={story.divergence_flag}
                divergenceNote={story.divergence_note}
                scanTimestamp={story.scans?.started_at || story.created_at}
                totalStories={archivedStories.length}
              />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
