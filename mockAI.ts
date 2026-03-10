import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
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

interface FavoriteStory {
  id: string;
  rank?: number;
  headline?: string;
  title?: string;
  url: string;
  source_name: string;
  primary_label?: 'Risk' | 'Opportunity' | 'Both';
  relevance_score_0_100?: number;
  relevance_score?: number;
  published_at?: string;
  content_type?: string;
  summary?: string;
  key_insights?: string[];
  score_breakdown?: ScoreBreakdown;
  justification?: string;
  next_steps?: string[];
  divergence_flag?: boolean;
  divergence_note?: string;
  is_favorited?: boolean;
  scans?: {
    started_at: string;
  };
}

export default function Favorites() {
  const { user } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [favorites, setFavorites] = useState<FavoriteStory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFavorites();
  }, [user]);

  const loadFavorites = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('scan_stories')
      .select(`
        *,
        scans!inner(user_id, started_at)
      `)
      .eq('scans.user_id', user.id)
      .eq('is_favorited', true)
      .order('relevance_score_0_100', { ascending: false, nullsLast: true })
      .order('created_at', { ascending: false });

    setFavorites(data || []);
    setLoading(false);
  };

  const handleToggleFavorite = async (storyId: string) => {
    const { error } = await supabase
      .from('scan_stories')
      .update({ is_favorited: false })
      .eq('id', storyId);

    if (error) {
      showToast('Failed to remove from favorites', 'error');
      return;
    }

    setFavorites(prev => prev.filter(s => s.id !== storyId));
    showToast('Removed from favorites', 'success');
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
        <h1 className="text-3xl font-bold text-gray-900">Favorites</h1>

        {favorites.length === 0 ? (
          <div className="bg-white border border-gray-200 p-12 text-center">
            <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No favorites yet</h3>
            <p className="text-gray-600">Click the heart icon on any story to save it here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {favorites.map((story) => (
              <StoryCard
                key={story.id}
                id={story.id}
                rank={story.rank || 0}
                headline={story.headline || story.title || 'Untitled'}
                url={story.url}
                sourceName={story.source_name}
                primaryLabel={story.primary_label || 'Both'}
                relevanceScore={story.relevance_score_0_100 || (story.relevance_score ? story.relevance_score * 10 : 0)}
                publishedAt={story.published_at}
                contentType={story.content_type}
                summary={story.summary}
                keyInsights={story.key_insights}
                scoreBreakdown={story.score_breakdown}
                justification={story.justification}
                nextSteps={story.next_steps}
                divergenceFlag={story.divergence_flag}
                divergenceNote={story.divergence_note}
                totalStories={favorites.length}
                scanTimestamp={story.scans?.started_at}
                isFavorited={true}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
