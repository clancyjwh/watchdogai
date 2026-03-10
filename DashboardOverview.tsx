import { useState, useEffect } from 'react';
import { Plus, Edit, Pause, Play, Trash2, ExternalLink, AlertCircle, Sparkles } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../hooks/useToast';

interface Source {
  id: string;
  name: string;
  url: string;
  category: string;
  description: string;
  status: string;
  last_checked_at: string;
  error_message: string;
}

export default function TrackedSources() {
  const { user } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSuggestModal, setShowSuggestModal] = useState(false);
  const [suggestedSources, setSuggestedSources] = useState<any[]>([]);
  const [suggestingLoading, setSuggestingLoading] = useState(false);
  const [newSource, setNewSource] = useState({
    name: '',
    url: '',
    category: 'News',
    description: '',
    rss_feed_url: ''
  });

  useEffect(() => {
    loadSources();
  }, [user]);

  const loadSources = async () => {
    if (!user) return;

    const { data: userCompanies } = await supabase
      .from('user_companies')
      .select('company_id')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle();

    if (userCompanies) {
      const { data } = await supabase
        .from('tracked_sources')
        .select('*')
        .eq('company_id', userCompanies.company_id)
        .order('created_at', { ascending: false });

      setSources(data || []);
    }

    setLoading(false);
  };

  const addSource = async () => {
    if (!user || !newSource.name || !newSource.url) {
      showToast('Please fill in required fields', 'error');
      return;
    }

    const { data: userCompanies } = await supabase
      .from('user_companies')
      .select('company_id')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle();

    if (!userCompanies) return;

    const { error } = await supabase.from('tracked_sources').insert({
      company_id: userCompanies.company_id,
      ...newSource
    });

    if (error) {
      showToast('Error adding source', 'error');
    } else {
      showToast('Source added successfully', 'success');
      setShowAddModal(false);
      setNewSource({ name: '', url: '', category: 'News', description: '', rss_feed_url: '' });
      loadSources();
    }
  };

  const toggleSourceStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active';
    await supabase
      .from('tracked_sources')
      .update({ status: newStatus })
      .eq('id', id);

    setSources(sources.map(s => s.id === id ? { ...s, status: newStatus } : s));
    showToast(`Source ${newStatus === 'active' ? 'activated' : 'paused'}`, 'success');
  };

  const deleteSource = async (id: string) => {
    if (!confirm('Are you sure you want to delete this source?')) return;

    await supabase.from('tracked_sources').delete().eq('id', id);
    setSources(sources.filter(s => s.id !== id));
    showToast('Source deleted', 'success');
  };

  const suggestSources = async () => {
    if (!user) return;

    setSuggestingLoading(true);
    setShowSuggestModal(true);

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('industry, business_description, onboarding_data, location_city, location_province, location_country')
        .eq('id', user.id)
        .maybeSingle();

      // Get topics
      let topics = [];
      if (profile?.onboarding_data?.topics && Array.isArray(profile.onboarding_data.topics)) {
        topics = profile.onboarding_data.topics;
      } else {
        const { data: userCompanies } = await supabase
          .from('user_companies')
          .select('company_id')
          .eq('user_id', user.id)
          .limit(1)
          .maybeSingle();

        if (userCompanies) {
          const { data: topicsData } = await supabase
            .from('topics')
            .select('name')
            .eq('company_id', userCompanies.company_id);

          topics = topicsData?.map(t => t.name) || [];
        }
      }

      if (topics.length === 0) {
        topics = ['business news', profile?.industry || 'general'];
      }

      const location = [profile?.location_city, profile?.location_province, profile?.location_country]
        .filter(Boolean)
        .join(', ') || 'Global';

      const { data: { session } } = await supabase.auth.getSession();

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/suggest-sources`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session?.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            industry: profile?.industry || 'general',
            businessDescription: profile?.business_description || '',
            topics,
            location,
          }),
        }
      );

      const result = await response.json();

      if (response.ok && result.sources) {
        setSuggestedSources(result.sources);
      } else {
        showToast(result.error || 'Failed to get suggestions', 'error');
      }
    } catch (error) {
      showToast('Failed to suggest sources', 'error');
      console.error(error);
    }

    setSuggestingLoading(false);
  };

  const addSuggestedSource = async (source: any) => {
    if (!user) return;

    const { data: userCompanies } = await supabase
      .from('user_companies')
      .select('company_id')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle();

    if (!userCompanies) return;

    const { error } = await supabase.from('tracked_sources').insert({
      company_id: userCompanies.company_id,
      name: source.name,
      url: source.url,
      category: source.category,
      description: source.description,
      rss_feed_url: source.rss_feed_url || ''
    });

    if (error) {
      showToast('Error adding source', 'error');
    } else {
      showToast('Source added successfully', 'success');
      setSuggestedSources(suggestedSources.filter(s => s.url !== source.url));
      loadSources();
    }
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
          <h1 className="text-3xl font-bold text-gray-900">Tracked Sources</h1>
          <div className="flex items-center space-x-3">
            <button
              onClick={suggestSources}
              className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 font-semibold hover:from-purple-700 hover:to-pink-700 transition-all"
            >
              <Sparkles className="w-5 h-5" />
              <span>Suggest Sources</span>
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-4 py-2 font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all"
            >
              <Plus className="w-5 h-5" />
              <span>Add Source</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sources.map((source) => (
            <div key={source.id} className="bg-white border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{source.name}</h3>
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-semibold">
                    {source.category}
                  </span>
                </div>
                <div className={`w-3 h-3 rounded-full ${
                  source.status === 'active' ? 'bg-green-500' :
                  source.status === 'paused' ? 'bg-yellow-500' : 'bg-red-500'
                }`}></div>
              </div>

              {source.description && (
                <p className="text-sm text-gray-600 mb-4">{source.description}</p>
              )}

              <div className="space-y-2 mb-4">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:text-blue-700 flex items-center space-x-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span className="truncate">{source.url}</span>
                </a>
                {source.last_checked_at && (
                  <p className="text-xs text-gray-500">
                    Last checked: {new Date(source.last_checked_at).toLocaleString()}
                  </p>
                )}
              </div>

              {source.error_message && (
                <div className="bg-red-50 border border-red-200 p-2 mb-4 flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-red-700">{source.error_message}</p>
                </div>
              )}

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => toggleSourceStatus(source.id, source.status)}
                  className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 bg-white border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  {source.status === 'active' ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Resume</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => deleteSource(source.id)}
                  className="p-2 text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {sources.length === 0 && (
          <div className="bg-white border border-gray-200 p-12 text-center">
            <Plus className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No sources yet</h3>
            <p className="text-gray-600 mb-6">Add your first source to start tracking updates</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3 font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all"
            >
              Add Source
            </button>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">Add New Source</h2>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Source Name *
                </label>
                <input
                  type="text"
                  value={newSource.name}
                  onChange={(e) => setNewSource({ ...newSource, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  placeholder="e.g., TechCrunch"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  URL *
                </label>
                <input
                  type="url"
                  value={newSource.url}
                  onChange={(e) => setNewSource({ ...newSource, url: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  placeholder="https://example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Category
                </label>
                <select
                  value={newSource.category}
                  onChange={(e) => setNewSource({ ...newSource, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                >
                  <option>News</option>
                  <option>Grants</option>
                  <option>Legislation</option>
                  <option>Regulations</option>
                  <option>Research</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={newSource.description}
                  onChange={(e) => setNewSource({ ...newSource, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  rows={3}
                  placeholder="Optional description"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  RSS Feed URL (Optional)
                </label>
                <input
                  type="url"
                  value={newSource.rss_feed_url}
                  onChange={(e) => setNewSource({ ...newSource, rss_feed_url: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  placeholder="https://example.com/feed"
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex items-center justify-end space-x-3">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setNewSource({ name: '', url: '', category: 'News', description: '', rss_feed_url: '' });
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={addSource}
                className="px-4 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
              >
                Add Source
              </button>
            </div>
          </div>
        </div>
      )}

      {showSuggestModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">AI-Suggested Sources</h2>
                <p className="text-sm text-gray-600 mt-1">Based on your business profile and interests</p>
              </div>
              <button
                onClick={() => setShowSuggestModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <span className="text-2xl">&times;</span>
              </button>
            </div>

            <div className="p-6">
              {suggestingLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : suggestedSources.length === 0 ? (
                <div className="text-center py-12">
                  <Sparkles className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No suggestions available yet</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {suggestedSources.map((source, index) => (
                    <div key={index} className="bg-white border border-gray-200 p-4 hover:border-purple-300 transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-1">{source.name}</h3>
                          <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-semibold">
                            {source.category}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{source.description}</p>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:text-blue-700 flex items-center space-x-1 mb-3"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span className="truncate">{source.url}</span>
                      </a>
                      {source.reasoning && (
                        <p className="text-xs text-gray-500 italic mb-3 border-l-2 border-purple-200 pl-2">
                          {source.reasoning}
                        </p>
                      )}
                      <button
                        onClick={() => addSuggestedSource(source)}
                        className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-3 py-2 text-sm font-medium hover:from-purple-700 hover:to-pink-700 transition-all"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add This Source</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 flex items-center justify-end">
              <button
                onClick={() => setShowSuggestModal(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
