import { useState, useEffect } from 'react';
import {
  Zap,
  Clock,
  Target,
  Building2,
  Filter,
  ArrowUpDown
} from 'lucide-react';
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

interface Story {
  id: string;
  title?: string;
  headline?: string;
  headline_short?: string;
  url: string;
  content_snippet?: string;
  summary?: string;
  source_type: string;
  source_name: string;
  relevance_score?: number;
  relevance_score_0_100?: number;
  published_at?: string;
  primary_label?: 'Risk' | 'Opportunity' | 'Both';
  rank?: number;
  content_type?: string;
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
  created_at?: string;
}

interface UserPreferences {
  companyName: string;
  nextScheduledScan: string;
  monitoredTopics: string[];
  resultsPerScan: number;
  scanCredits: number;
  scanFrequency: string;
}

export default function DashboardOverview() {
  const { user } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [preferences, setPreferences] = useState<UserPreferences>({
    companyName: '',
    nextScheduledScan: '',
    monitoredTopics: [],
    resultsPerScan: 10,
    scanCredits: 0,
    scanFrequency: 'weekly'
  });
  const [stories, setStories] = useState<Story[]>([]);
  const [sortedStories, setSortedStories] = useState<Story[]>([]);
  const [sortBy, setSortBy] = useState<'score-high' | 'score-low' | 'date-new' | 'date-old'>('score-high');
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    loadData();
  }, [user]);

  useEffect(() => {
    sortStories();
  }, [stories, sortBy]);

  const sortStories = () => {
    const sorted = [...stories].sort((a, b) => {
      switch (sortBy) {
        case 'score-high':
          return (b.relevance_score_0_100 || 0) - (a.relevance_score_0_100 || 0);
        case 'score-low':
          return (a.relevance_score_0_100 || 0) - (b.relevance_score_0_100 || 0);
        case 'date-new':
          return new Date(b.published_at || b.created_at || 0).getTime() - new Date(a.published_at || a.created_at || 0).getTime();
        case 'date-old':
          return new Date(a.published_at || a.created_at || 0).getTime() - new Date(b.published_at || b.created_at || 0).getTime();
        default:
          return 0;
      }
    });
    setSortedStories(sorted);
  };

  const loadData = async () => {
    if (!user) return;

    await Promise.all([loadPreferences(), loadStories()]);
    setLoading(false);
  };

  const loadPreferences = async () => {
    if (!user) return;

    const [profileResult, companyResult] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
      supabase.from('user_companies').select('company_id, companies(id, name)').eq('user_id', user.id).limit(1).maybeSingle()
    ]);

    const profile = profileResult.data;
    const company = companyResult.data?.companies as any;

    const monitoringGoals = profile?.monitoring_goals
      ? profile.monitoring_goals.split(',').map((g: string) => g.trim()).filter(Boolean)
      : profile?.onboarding_data?.monitoringGoals || [];

    let nextScanDisplay = 'Not scheduled';
    if (profile?.next_scheduled_scan) {
      nextScanDisplay = new Date(profile.next_scheduled_scan).toLocaleDateString();
    }

    setPreferences({
      companyName: company?.name || 'Your Company',
      nextScheduledScan: nextScanDisplay,
      monitoredTopics: monitoringGoals,
      resultsPerScan: profile?.results_per_scan || 10,
      scanCredits: profile?.manual_scan_credits || 0,
      scanFrequency: profile?.scan_frequency || 'weekly'
    });
  };

  const loadStories = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('scan_stories')
      .select(`
        *,
        scans!inner(user_id, started_at)
      `)
      .eq('scans.user_id', user.id)
      .eq('is_archived', false)
      .order('relevance_score_0_100', { ascending: false, nullsLast: true })
      .order('relevance_score', { ascending: false, nullsLast: true })
      .limit(50);

    setStories(data || []);
  };

  const handleToggleFavorite = async (storyId: string) => {
    const story = stories.find(s => s.id === storyId);
    if (!story) return;

    const { error } = await supabase
      .from('scan_stories')
      .update({ is_favorited: !story.is_favorited })
      .eq('id', storyId);

    if (error) {
      showToast('Error updating favorite status', 'error');
      return;
    }

    setStories(prev => prev.map(s =>
      s.id === storyId ? { ...s, is_favorited: !s.is_favorited } : s
    ));
    showToast(story.is_favorited ? 'Removed from favorites' : 'Added to favorites', 'success');
  };

  const handleRunManualScan = async () => {
    if (!user || scanning) return;

    if (preferences.scanCredits <= 0) {
      showToast('No scan credits remaining', 'error');
      return;
    }

    setScanning(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        showToast('Please log in to run a scan', 'error');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('onboarding_data, company_name, industry, business_description, location_city, location_province, location_country')
        .eq('id', user.id)
        .maybeSingle();

      const { data: companyData } = await supabase
        .from('user_companies')
        .select('company_id, companies(name, description, industry)')
        .eq('user_id', user.id)
        .limit(1)
        .maybeSingle();

      const company = companyData?.companies as any;
      const onboardingData = profile?.onboarding_data || {};

      const businessName = company?.name || profile?.company_name || onboardingData.companyName || 'Unknown Company';
      const industry = company?.industry || profile?.industry || onboardingData.industry || 'General';
      const description = company?.description || profile?.business_description || onboardingData.businessDescription || '';

      const monitoringGoals = profile?.monitoring_goals
        ? profile.monitoring_goals.split(',').map((g: string) => g.trim()).filter(Boolean)
        : onboardingData.monitoringGoals || preferences.monitoredTopics || [];
      const areasOfInterest = monitoringGoals.join(', ') || onboardingData.businessContext?.join(', ') || '';

      const makeWebhookUrl = 'https://hook.us2.make.com/pgl69xy425vg3zasl4v0j9qs18ogk9hu';

      const requestPayload = {
        user_id: user.id,
        business_name: businessName,
        industry: industry,
        description: description,
        monitoring_goals: monitoringGoals,
        areas_of_interest: areasOfInterest
      };

      console.log('Sending webhook payload:', requestPayload);

      const response = await fetch(makeWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestPayload)
      });

      if (response.ok) {
        const responseData = await response.json();
        console.log('Webhook response:', responseData);

        // The webhook returns the results immediately with "Top Stories" field
        // Send this to our receive-scan-results endpoint to save to database
        const saveUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/receive-scan-results`;

        const saveResponse = await fetch(saveUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            user_id: user.id,
            ...responseData
          })
        });

        if (saveResponse.ok) {
          const saveResult = await saveResponse.json();
          console.log('Save result:', saveResult);

          // Deduct credit
          await supabase
            .from('profiles')
            .update({ manual_scan_credits: preferences.scanCredits - 1 })
            .eq('id', user.id);

          setPreferences(prev => ({ ...prev, scanCredits: prev.scanCredits - 1 }));

          showToast(`Scan complete! ${saveResult.storiesInserted || 0} stories found`, 'success');

          // Reload stories to show new results
          await loadStories();
        } else {
          const errorText = await saveResponse.text();
          console.error('Error saving scan results:', errorText);
          showToast('Error saving scan results', 'error');
        }
      } else {
        showToast('Failed to start scan', 'error');
      }
    } catch (error) {
      console.error('Scan error:', error);
      showToast('Error starting scan', 'error');
    } finally {
      setScanning(false);
    }
  };


  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <ToastContainer />

      {scanning && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-blue-600 shadow-lg">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                <span className="text-white font-semibold">Running manual scan...</span>
              </div>
              <span className="text-white text-sm">This may take up to 30 seconds</span>
            </div>
            <div className="w-full bg-blue-400 rounded-full h-2 overflow-hidden">
              <div className="h-full bg-white rounded-full animate-[progress_2s_ease-in-out_infinite]"></div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-8">
        <div className="bg-white border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Your Monitoring Preferences</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-start space-x-3">
              <Building2 className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-gray-500">Company Name</p>
                <p className="text-base font-medium text-gray-900">{preferences.companyName}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Clock className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-gray-500">Next Scheduled Update</p>
                <p className="text-base font-medium text-gray-900">{preferences.nextScheduledScan}</p>
                <p className="text-xs text-gray-500 mt-0.5 capitalize">({preferences.scanFrequency})</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Target className="w-5 h-5 text-purple-600 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-gray-500">Monitored Topics</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {preferences.monitoredTopics.length > 0 ? (
                    preferences.monitoredTopics.slice(0, 3).map((topic, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-medium">
                        {topic}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-gray-400">No topics set</span>
                  )}
                  {preferences.monitoredTopics.length > 3 && (
                    <span className="text-xs text-gray-500 mt-1">+{preferences.monitoredTopics.length - 3} more</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Filter className="w-5 h-5 text-orange-600 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-gray-500">Results Per Scan</p>
                <p className="text-base font-medium text-gray-900">{preferences.resultsPerScan} stories</p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Results</h2>
            {stories.length > 0 && (
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-gray-600" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="score-high">Score: High to Low</option>
                  <option value="score-low">Score: Low to High</option>
                  <option value="date-new">Published: Most Recent</option>
                  <option value="date-old">Published: Oldest First</option>
                </select>
              </div>
            )}
          </div>

          <div className="bg-white border border-gray-200 p-6 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div>
                  <button
                    onClick={handleRunManualScan}
                    disabled={scanning || preferences.scanCredits <= 0}
                    className={`flex items-center space-x-2 px-6 py-3 font-semibold transition-all ${
                      scanning || preferences.scanCredits <= 0
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white hover:from-blue-700 hover:to-cyan-700'
                    }`}
                  >
                    <Zap className="w-5 h-5" />
                    <span>{scanning ? 'Scanning...' : 'Run Manual Scan'}</span>
                  </button>
                  <p className="text-xs text-gray-500 mt-2 max-w-md">
                    Note: Frequent manual scans may result in fewer and lower quality results due to limited new content availability.
                  </p>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2 px-4 py-2 bg-yellow-50 border border-yellow-200">
                    <Zap className="w-5 h-5 text-yellow-600" />
                    <div>
                      <p className="text-xs font-semibold text-yellow-700">Credits Remaining</p>
                      <p className="text-lg font-bold text-yellow-900">{preferences.scanCredits.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {stories.length === 0 ? (
            <div className="bg-white border border-gray-200 p-12 text-center">
              <Filter className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No results yet</h3>
              <p className="text-gray-600 mb-6">Run your first scan to see curated stories tailored to your interests</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedStories.map((story, index) => (
                <StoryCard
                  key={story.id}
                  id={story.id}
                  rank={story.rank || index + 1}
                  headline={story.headline || story.headline_short || story.title || 'Untitled'}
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
                  totalStories={sortedStories.length}
                  isFavorited={story.is_favorited}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
