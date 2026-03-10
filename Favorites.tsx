import { useState, useEffect } from 'react';
import { Zap, Clock, Trash2, Archive, Star } from 'lucide-react';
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

interface ScanStory {
  id: string;
  rank?: number;
  headline?: string;
  title?: string;
  url: string;
  source_name: string;
  source_type: string;
  primary_label?: 'Risk' | 'Opportunity' | 'Both';
  relevance_score_0_100?: number;
  relevance_score?: number;
  published_at?: string;
  content_type?: string;
  summary?: string;
  content_snippet?: string;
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

interface Scan {
  id: string;
  type: string;
  status: string;
  started_at: string;
  completed_at?: string;
  is_read: boolean;
  run_meta?: {
    generated_at?: string;
    companyName?: string;
    candidates_received?: number;
    unique_candidates_after_dedupe?: number;
    top_stories_requested?: number;
    top_stories_returned?: number;
  };
  insights?: {
    bullets: string[];
  };
  stories_returned?: number;
}

export default function RealTimeScans() {
  const { user } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [credits, setCredits] = useState(0);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'scans' | 'archive'>('scans');
  const [scanTab, setScanTab] = useState<'unread' | 'archive'>('unread');
  const [scans, setScans] = useState<Scan[]>([]);
  const [selectedScan, setSelectedScan] = useState<string | null>(null);
  const [scanStories, setScanStories] = useState<ScanStory[]>([]);
  const [archivedStories, setArchivedStories] = useState<ScanStory[]>([]);
  const [scanProgress, setScanProgress] = useState(0);

  useEffect(() => {
    loadCredits();
    if (activeTab === 'scans') {
      loadScans();
    } else {
      loadArchivedStories();
    }
  }, [user, activeTab, scanTab]);

  useEffect(() => {
    if (selectedScan) {
      loadScanDetails(selectedScan);
    }
  }, [selectedScan]);

  const loadCredits = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('manual_scan_credits')
      .eq('id', user.id)
      .maybeSingle();

    setCredits(data?.manual_scan_credits || 0);
  };

  const loadScans = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('scans')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_read', scanTab === 'archive')
      .order('created_at', { ascending: false });

    setScans(data || []);

    if (data && data.length > 0 && !selectedScan) {
      setSelectedScan(data[0].id);
    }
  };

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
  };

  const loadScanDetails = async (scanId: string) => {
    const { data: storiesData } = await supabase
      .from('scan_stories')
      .select('*')
      .eq('scan_id', scanId)
      .eq('is_archived', false)
      .eq('is_favorited', false)
      .order('rank', { ascending: true, nullsLast: true })
      .order('relevance_score_0_100', { ascending: false, nullsLast: true })
      .order('relevance_score', { ascending: false, nullsLast: true })
      .limit(10);

    setScanStories(storiesData || []);
  };

  const handleToggleFavorite = async (storyId: string) => {
    const story = scanStories.find(s => s.id === storyId);
    if (!story) return;

    const { error } = await supabase
      .from('scan_stories')
      .update({ is_favorited: true })
      .eq('id', storyId);

    if (error) {
      showToast('Failed to add to favorites', 'error');
      return;
    }

    setScanStories(prev => prev.filter(s => s.id !== storyId));
    showToast('Added to favorites', 'success');
  };

  const runManualScan = async () => {
    if (!user) {
      showToast('Please log in to run a scan', 'error');
      return;
    }

    setLoading(true);
    setScanProgress(0);

    const progressInterval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 95) return 95;
        return prev + (100 - prev) * 0.08;
      });
    }, 500);

    try {
      console.log('🚀 Starting webhook research request...');

      const { data: profile } = await supabase
        .from('profiles')
        .select('company_name, industry, business_description, location_city, location_province, location_country, onboarding_data, max_results_per_scan, content_types, business_context, monitoring_goals')
        .eq('id', user.id)
        .maybeSingle();

      console.log('✅ Profile loaded:', profile);

      const { data: userCompanies } = await supabase
        .from('user_companies')
        .select('company_id')
        .eq('user_id', user.id)
        .limit(1)
        .maybeSingle();

      const companyId = userCompanies?.company_id || '';
      console.log('🏢 Company ID:', companyId);

      const { data: companyData } = await supabase
        .from('companies')
        .select('name, description, industry, geographic_focus')
        .eq('id', companyId)
        .maybeSingle();

      const { data: rssSources } = await supabase
        .from('tracked_sources')
        .select('name, url, rss_feed_url, category')
        .eq('company_id', companyId)
        .not('rss_feed_url', 'is', null);

      const { data: competitors } = await supabase
        .from('companies')
        .select('name')
        .neq('id', companyId);

      let topics = [];
      if (profile?.onboarding_data?.topics && Array.isArray(profile.onboarding_data.topics)) {
        topics = profile.onboarding_data.topics;
      } else if (companyId) {
        const { data: topicsData } = await supabase
          .from('topics')
          .select('name, priority')
          .eq('company_id', companyId);

        topics = topicsData?.map(t => ({ name: t.name, priority: t.priority })) || [];
      }

      if (topics.length === 0) {
        topics = [{ name: 'business news', priority: 'medium' }, { name: profile?.industry || 'general news', priority: 'medium' }];
      }

      console.log('📋 Topics:', topics);

      const location = [profile?.location_city, profile?.location_province, profile?.location_country]
        .filter(Boolean)
        .join(', ') || 'Global';

      console.log('📍 Location:', location);

      const monitoringGoals = profile?.monitoring_goals ||
                              profile?.onboarding_data?.monitoring_goals ||
                              profile?.onboarding_data?.goals ||
                              'Stay informed about industry developments';

      console.log('📝 Creating scan record...');
      const { data: scan, error: scanError } = await supabase
        .from('scans')
        .insert({
          user_id: user.id,
          type: 'manual',
          status: 'running',
          started_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (scanError || !scan) {
        console.error('❌ Failed to create scan record:', scanError);
        showToast('Failed to create scan record', 'error');
        clearInterval(progressInterval);
        setLoading(false);
        return;
      }

      console.log('✅ Scan record created:', scan.id);

      const webhookPayload = {
        user_id: user.id,
        userId: user.id,
        scanId: scan.id,
        companyId,
        companyName: companyData?.name || profile?.company_name || 'Unknown Company',
        businessDescription: companyData?.description || profile?.business_description || '',
        industry: companyData?.industry || profile?.industry || 'general',
        monitoringGoals,
        location,
        locationCountry: profile?.location_country,
        locationProvince: profile?.location_province,
        locationCity: profile?.location_city,
        topics: Array.isArray(topics) ? (topics.map((t: any) => typeof t === 'string' ? t : t.name)) : topics,
        contentTypes: profile?.content_types || ['news', 'reports', 'regulatory_updates', 'industry_analysis'],
        analysisDepth: profile?.onboarding_data?.analysis_depth || 'standard',
        timeRange: '7d',
        maxResults: profile?.max_results_per_scan || 10,
        rssSources: rssSources?.map(s => ({
          name: s.name,
          url: s.url,
          rssFeedUrl: s.rss_feed_url,
          category: s.category,
        })) || [],
        trackedCompetitors: competitors?.map(c => c.name) || [],
        geographicFocus: companyData?.geographic_focus || location,
        currentChallenges: profile?.onboarding_data?.challenges || '',
        businessContext: profile?.business_context || [],
        integrations: profile?.onboarding_data?.integrations || [],
        recentMilestones: profile?.onboarding_data?.milestones || [],
        priorityAlerts: profile?.onboarding_data?.priority_alerts || [],
        onboardingData: profile?.onboarding_data || {},
        scanType: 'manual',
        isManualScan: true,
        requestTimestamp: new Date().toISOString(),
        webhookVersion: '1.0',
      };

      console.log('📤 Webhook payload:', webhookPayload);

      const response = await fetch('https://hook.us2.make.com/pgl69xy425vg3zasl4v0j9qs18ogk9hu', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(webhookPayload),
      });

      console.log('📥 Webhook response status:', response.status, response.statusText);

      clearInterval(progressInterval);
      setScanProgress(100);

      if (response.ok) {
        console.log('✅ Webhook request sent successfully!');
        showToast(
          'Research request sent! Results will be processed in the background and returned shortly.',
          'success'
        );

        await loadScans();
        setSelectedScan(scan.id);
      } else {
        const errorText = await response.text();
        console.error('❌ Webhook failed:', errorText);

        await supabase
          .from('scans')
          .update({
            status: 'failed',
            completed_at: new Date().toISOString(),
          })
          .eq('id', scan.id);

        showToast(
          `Failed to send research request (${response.status}): ${errorText}`,
          'error'
        );
      }
    } catch (error) {
      console.error('❌ CRITICAL ERROR in runManualScan:', error);
      console.error('Error message:', error instanceof Error ? error.message : String(error));

      clearInterval(progressInterval);
      showToast(
        `Failed to send request: ${error instanceof Error ? error.message : String(error)}`,
        'error'
      );
    }

    setLoading(false);
    setTimeout(() => setScanProgress(0), 2000);
  };

  const markAsRead = async (scanId: string) => {
    await supabase
      .from('scans')
      .update({ is_read: true })
      .eq('id', scanId);

    loadScans();
  };

  const archiveScan = async (scanId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();

    await supabase
      .from('scans')
      .update({ is_read: true })
      .eq('id', scanId);

    showToast('Scan archived', 'success');

    if (selectedScan === scanId) {
      setSelectedScan(null);
    }

    loadScans();
  };

  const deleteScan = async (scanId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();

    await supabase
      .from('scan_stories')
      .delete()
      .eq('scan_id', scanId);

    await supabase
      .from('scans')
      .delete()
      .eq('id', scanId);

    showToast('Scan deleted', 'success');

    if (selectedScan === scanId) {
      setSelectedScan(null);
    }

    loadScans();
  };

  const archiveAll = async () => {
    if (!user) return;

    await supabase
      .from('scans')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false);

    showToast('All scans archived', 'success');
    setSelectedScan(null);
    loadScans();
  };

  const clearAll = async () => {
    if (!user) return;

    if (activeTab === 'archive') {
      await supabase
        .from('scan_stories')
        .delete()
        .eq('is_archived', true)
        .in('scan_id', supabase
          .from('scans')
          .select('id')
          .eq('user_id', user.id)
        );

      showToast('Archive cleared', 'success');
      loadArchivedStories();
    } else {
      const { data: scansToDelete } = await supabase
        .from('scans')
        .select('id')
        .eq('user_id', user.id)
        .eq('is_read', scanTab === 'archive');

      if (scansToDelete && scansToDelete.length > 0) {
        const scanIds = scansToDelete.map(s => s.id);

        await supabase
          .from('scan_stories')
          .delete()
          .in('scan_id', scanIds);

        await supabase
          .from('scans')
          .delete()
          .in('id', scanIds);

        showToast(`Cleared ${scansToDelete.length} scans`, 'success');
        setSelectedScan(null);
        loadScans();
      }
    }
  };

  const selectedScanData = scans.find(s => s.id === selectedScan);

  return (
    <DashboardLayout>
      <ToastContainer />

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Scans</h1>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-600">Manual Scan Credits</p>
              <p className="text-2xl font-bold text-gray-900">{credits}</p>
            </div>
            <div className="relative">
              <button
                onClick={runManualScan}
                disabled={loading}
                className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3 font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Zap className="w-5 h-5" />
                <span>{loading ? 'Sending Request...' : 'Run Manual Scan'}</span>
              </button>
              {loading && (
                <div className="absolute top-full left-0 right-0 mt-1 h-1 bg-gray-200 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-cyan-600 transition-all duration-300 ease-out"
                    style={{ width: `${scanProgress}%` }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex space-x-8">
              <button
                onClick={() => setActiveTab('scans')}
                className={`pb-4 px-1 border-b-2 font-semibold transition-colors ${
                  activeTab === 'scans'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Scans
              </button>
              <button
                onClick={() => setActiveTab('archive')}
                className={`pb-4 px-1 border-b-2 font-semibold transition-colors ${
                  activeTab === 'archive'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Story Archive
              </button>
            </div>
            {(activeTab === 'scans' ? scans.length > 0 : archivedStories.length > 0) && (
              <div className="flex items-center space-x-3 pb-4">
                {activeTab === 'scans' && scanTab === 'unread' && (
                  <button
                    onClick={archiveAll}
                    className="text-sm text-gray-600 hover:text-blue-600 font-medium transition-colors flex items-center space-x-1"
                  >
                    <Archive className="w-4 h-4" />
                    <span>Archive All Scans</span>
                  </button>
                )}
                <button
                  onClick={clearAll}
                  className="text-sm text-gray-600 hover:text-red-600 font-medium transition-colors flex items-center space-x-1"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear All</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {activeTab === 'scans' && (
          <div className="mb-4 border-b border-gray-200">
            <div className="flex space-x-8">
              <button
                onClick={() => setScanTab('unread')}
                className={`pb-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                  scanTab === 'unread'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Unread
              </button>
              <button
                onClick={() => setScanTab('archive')}
                className={`pb-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                  scanTab === 'archive'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Archived Scans
              </button>
            </div>
          </div>
        )}

        {activeTab === 'scans' ? (
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-3 space-y-2">
              {scans.map((scan) => (
              <div
                key={scan.id}
                className={`relative group w-full text-left p-4 border transition-colors cursor-pointer ${
                  selectedScan === scan.id
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
                onClick={() => setSelectedScan(scan.id)}
              >
                <div className="absolute top-2 right-2 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {scanTab === 'unread' && (
                    <button
                      onClick={(e) => archiveScan(scan.id, e)}
                      className="p-1.5 hover:bg-blue-100 rounded transition-colors"
                      title="Archive"
                    >
                      <Archive className="w-4 h-4 text-blue-600" />
                    </button>
                  )}
                  <button
                    onClick={(e) => deleteScan(scan.id, e)}
                    className="p-1.5 hover:bg-red-100 rounded transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>
                <div className="flex items-start justify-between mb-2">
                  <span className={`text-xs px-2 py-1 ${
                    scan.type === 'manual'
                      ? 'bg-orange-100 text-orange-800'
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {scan.type}
                  </span>
                  <span className={`text-xs px-2 py-1 ${
                    scan.status === 'completed'
                      ? 'bg-green-100 text-green-800'
                      : scan.status === 'failed'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {scan.status}
                  </span>
                </div>
                <p className="text-sm text-gray-900 font-semibold">
                  {new Date(scan.started_at).toLocaleDateString()}
                </p>
                <p className="text-xs text-gray-600">
                  {new Date(scan.started_at).toLocaleTimeString()}
                </p>
              </div>
            ))}
          </div>

          <div className="col-span-9">
            {selectedScanData ? (
              <div className="space-y-6">
                {selectedScanData.insights && (
                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Key Insights</h2>
                    <ul className="space-y-2">
                      {selectedScanData.insights.bullets.map((insight, idx) => (
                        <li key={idx} className="flex items-start space-x-2">
                          <Star className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-800">{insight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900">
                      Stories Found ({scanStories.length})
                    </h2>
                    {selectedScanData.run_meta && (
                      <div className="text-sm text-gray-600">
                        <span className="font-semibold">{selectedScanData.run_meta.unique_candidates_after_dedupe || 0}</span> candidates analyzed
                      </div>
                    )}
                  </div>
                  {scanStories.length === 0 ? (
                    <div className="bg-white border border-gray-200 p-8 text-center">
                      <p className="text-gray-600">No stories found in this scan.</p>
                    </div>
                  ) : (
                    scanStories.map((story) => (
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
                        summary={story.summary || story.content_snippet}
                        keyInsights={story.key_insights}
                        scoreBreakdown={story.score_breakdown}
                        justification={story.justification}
                        nextSteps={story.next_steps}
                        divergenceFlag={story.divergence_flag}
                        divergenceNote={story.divergence_note}
                        totalStories={scanStories.length}
                        scanTimestamp={selectedScanData?.started_at}
                        isFavorited={story.is_favorited}
                        onToggleFavorite={handleToggleFavorite}
                      />
                    ))
                  )}
                </div>

                {scanTab === 'unread' && (
                  <button
                    onClick={() => markAsRead(selectedScanData.id)}
                    className="w-full py-3 border-2 border-gray-300 text-gray-700 font-semibold hover:border-gray-400 hover:bg-gray-50 transition-colors"
                  >
                    Mark as Read & Move to Archive
                  </button>
                )}
              </div>
            ) : (
              <div className="bg-white border border-gray-200 p-12 text-center">
                <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No scans available. Run a manual scan to get started!</p>
              </div>
            )}
          </div>
        </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Archived Stories ({archivedStories.length})
              </h2>
            </div>
            {archivedStories.length === 0 ? (
              <div className="bg-white border border-gray-200 p-12 text-center">
                <Archive className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No archived stories yet. Stories will automatically move here when new scans bring in fresh results.</p>
              </div>
            ) : (
              archivedStories.map((story) => (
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
                  summary={story.summary || story.content_snippet}
                  keyInsights={story.key_insights}
                  scoreBreakdown={story.score_breakdown}
                  justification={story.justification}
                  nextSteps={story.next_steps}
                  divergenceFlag={story.divergence_flag}
                  divergenceNote={story.divergence_note}
                  totalStories={archivedStories.length}
                  scanTimestamp={story.scans?.started_at}
                />
              ))
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
