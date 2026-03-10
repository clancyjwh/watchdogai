import { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Heart,
  Archive as ArchiveIcon,
  ExternalLink,
  Calendar,
  Download,
  Check,
  X as XIcon
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../hooks/useToast';

interface Update {
  id: string;
  title: string;
  url: string;
  summary: string;
  content_type: string;
  relevance_score: number;
  published_at: string;
  is_read: boolean;
  ai_explanation: string;
  recommended_actions: string;
  source?: {
    name: string;
  };
  topics?: Array<{
    topic: {
      name: string;
    };
  }>;
}

export default function Updates() {
  const { user } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [updates, setUpdates] = useState<Update[]>([]);
  const [filteredUpdates, setFilteredUpdates] = useState<Update[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUpdates, setSelectedUpdates] = useState<Set<string>>(new Set());
  const [expandedUpdate, setExpandedUpdate] = useState<string | null>(null);

  const [filters, setFilters] = useState({
    contentTypes: [] as string[],
    minRelevance: 1,
    showRead: true,
    showUnread: true,
    dateFrom: '',
    dateTo: ''
  });

  const [currentCompanyId, setCurrentCompanyId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [user]);

  useEffect(() => {
    applyFilters();
  }, [updates, searchQuery, filters]);

  const loadData = async () => {
    if (!user) return;

    const { data: userCompanies } = await supabase
      .from('user_companies')
      .select('company_id')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle();

    if (userCompanies) {
      setCurrentCompanyId(userCompanies.company_id);
      await loadUpdates(userCompanies.company_id);
    }

    setLoading(false);
  };

  const loadUpdates = async (companyId: string) => {
    const { data } = await supabase
      .from('updates')
      .select(`
        id,
        title,
        url,
        summary,
        content_type,
        relevance_score,
        published_at,
        is_read,
        ai_explanation,
        recommended_actions,
        source:tracked_sources(name),
        topics:update_topics(topic:topics(name))
      `)
      .eq('company_id', companyId)
      .eq('is_archived', false)
      .order('created_at', { ascending: false });

    setUpdates(data || []);
  };

  const applyFilters = () => {
    let filtered = [...updates];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(u =>
        u.title.toLowerCase().includes(query) ||
        u.summary?.toLowerCase().includes(query)
      );
    }

    if (filters.contentTypes.length > 0) {
      filtered = filtered.filter(u =>
        filters.contentTypes.includes(u.content_type)
      );
    }

    filtered = filtered.filter(u => u.relevance_score >= filters.minRelevance);

    if (!filters.showRead) {
      filtered = filtered.filter(u => !u.is_read);
    }
    if (!filters.showUnread) {
      filtered = filtered.filter(u => u.is_read);
    }

    if (filters.dateFrom) {
      filtered = filtered.filter(u =>
        new Date(u.published_at) >= new Date(filters.dateFrom)
      );
    }
    if (filters.dateTo) {
      filtered = filtered.filter(u =>
        new Date(u.published_at) <= new Date(filters.dateTo)
      );
    }

    setFilteredUpdates(filtered);
  };

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedUpdates);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedUpdates(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedUpdates.size === filteredUpdates.length) {
      setSelectedUpdates(new Set());
    } else {
      setSelectedUpdates(new Set(filteredUpdates.map(u => u.id)));
    }
  };

  const bulkArchive = async () => {
    const ids = Array.from(selectedUpdates);
    await supabase
      .from('updates')
      .update({ is_archived: true })
      .in('id', ids);

    setUpdates(updates.filter(u => !ids.includes(u.id)));
    setSelectedUpdates(new Set());
    showToast(`Archived ${ids.length} updates`, 'success');
  };

  const bulkFavorite = async () => {
    if (!user) return;

    const ids = Array.from(selectedUpdates);
    const favorites = ids.map(id => ({
      user_id: user.id,
      update_id: id
    }));

    await supabase.from('favorites').insert(favorites);
    setSelectedUpdates(new Set());
    showToast(`Added ${ids.length} updates to favorites`, 'success');
  };

  const toggleFavorite = async (updateId: string) => {
    if (!user) return;

    const { data: existing } = await supabase
      .from('favorites')
      .select('id')
      .eq('user_id', user.id)
      .eq('update_id', updateId)
      .maybeSingle();

    if (existing) {
      await supabase.from('favorites').delete().eq('id', existing.id);
      showToast('Removed from favorites', 'success');
    } else {
      await supabase.from('favorites').insert({
        user_id: user.id,
        update_id: updateId
      });
      showToast('Added to favorites', 'success');
    }
  };

  const archiveUpdate = async (updateId: string) => {
    await supabase
      .from('updates')
      .update({ is_archived: true })
      .eq('id', updateId);

    setUpdates(updates.filter(u => u.id !== updateId));
    showToast('Update archived', 'success');
  };

  const markAsRead = async (updateId: string) => {
    await supabase
      .from('updates')
      .update({ is_read: true })
      .eq('id', updateId);

    setUpdates(updates.map(u =>
      u.id === updateId ? { ...u, is_read: true } : u
    ));
  };


  const contentTypes = ['News', 'Grants', 'Legislation', 'Regulations', 'Research'];

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading updates...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <ToastContainer />

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Updates</h1>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 bg-white border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>

        <div className="bg-white border border-gray-200 p-4">
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search updates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              />
            </div>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Content Type
                </label>
                <div className="flex flex-wrap gap-2">
                  {contentTypes.map((type) => (
                    <button
                      key={type}
                      onClick={() => {
                        const newTypes = filters.contentTypes.includes(type)
                          ? filters.contentTypes.filter(t => t !== type)
                          : [...filters.contentTypes, type];
                        setFilters({ ...filters, contentTypes: newTypes });
                      }}
                      className={`px-3 py-1 text-sm font-medium border transition-colors ${
                        filters.contentTypes.includes(type)
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-blue-600'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Min Relevance: {filters.minRelevance}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={filters.minRelevance}
                    onChange={(e) => setFilters({ ...filters, minRelevance: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Date Range
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="date"
                      value={filters.dateFrom}
                      onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                      className="flex-1 px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600"
                    />
                    <span className="text-gray-500">to</span>
                    <input
                      type="date"
                      value={filters.dateTo}
                      onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                      className="flex-1 px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={filters.showRead}
                    onChange={(e) => setFilters({ ...filters, showRead: e.target.checked })}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-sm text-gray-700">Show Read</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={filters.showUnread}
                    onChange={(e) => setFilters({ ...filters, showUnread: e.target.checked })}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-sm text-gray-700">Show Unread</span>
                </label>
              </div>

              <button
                onClick={() => {
                  setFilters({
                    contentTypes: [],
                    minRelevance: 1,
                    showRead: true,
                    showUnread: true,
                    dateFrom: '',
                    dateTo: ''
                  });
                  setSearchQuery('');
                }}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {selectedUpdates.size > 0 && (
          <div className="bg-blue-50 border border-blue-200 p-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-blue-900">
              {selectedUpdates.size} selected
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={bulkFavorite}
                className="px-4 py-2 bg-white border border-blue-200 text-blue-700 text-sm font-medium hover:bg-blue-50 transition-colors"
              >
                Add to Favorites
              </button>
              <button
                onClick={bulkArchive}
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Archive Selected
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Showing {filteredUpdates.length} of {updates.length} updates
          </p>
          <button
            onClick={toggleSelectAll}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            {selectedUpdates.size === filteredUpdates.length ? 'Deselect All' : 'Select All'}
          </button>
        </div>

        <div className="space-y-4">
          {filteredUpdates.map((update) => (
            <div
              key={update.id}
              className={`bg-white border p-6 transition-all ${
                selectedUpdates.has(update.id) ? 'border-blue-600' : 'border-gray-200'
              } ${!update.is_read ? 'bg-blue-50/30' : ''}`}
            >
              <div className="flex items-start space-x-4">
                <input
                  type="checkbox"
                  checked={selectedUpdates.has(update.id)}
                  onChange={() => toggleSelect(update.id)}
                  className="mt-1 w-4 h-4 text-blue-600"
                />

                <div className="flex-1">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      {update.source && (
                        <span className="text-xs font-semibold text-gray-500">
                          {update.source.name}
                        </span>
                      )}
                      {update.content_type && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-semibold">
                          {update.content_type}
                        </span>
                      )}
                      {!update.is_read && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-semibold">
                          New
                        </span>
                      )}
                    </div>
                  </div>

                  <a
                    href={update.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => markAsRead(update.id)}
                    className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors block mb-2"
                  >
                    {update.title}
                  </a>

                  {update.summary && (
                    <p className="text-gray-600 text-sm mb-3">{update.summary}</p>
                  )}

                  {expandedUpdate === update.id && (
                    <div className="mb-4 space-y-3">
                      {update.ai_explanation && (
                        <div className="bg-gray-50 border border-gray-200 p-4">
                          <p className="text-xs font-semibold text-gray-700 mb-1">
                            Why this is relevant:
                          </p>
                          <p className="text-sm text-gray-600">{update.ai_explanation}</p>
                        </div>
                      )}
                      {update.recommended_actions && (
                        <div className="bg-blue-50 border border-blue-200 p-4">
                          <p className="text-xs font-semibold text-blue-700 mb-1">
                            Recommended next steps:
                          </p>
                          <p className="text-sm text-blue-600">{update.recommended_actions}</p>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {update.topics && update.topics.length > 0 && (
                        <div className="flex items-center space-x-1">
                          {update.topics.slice(0, 3).map((t: any, idx: number) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-gray-100 text-gray-700 text-xs"
                            >
                              {t.topic.name}
                            </span>
                          ))}
                        </div>
                      )}
                      {update.published_at && (
                        <span className="text-xs text-gray-500 flex items-center space-x-1">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(update.published_at).toLocaleDateString()}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setExpandedUpdate(expandedUpdate === update.id ? null : update.id)}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                      >
                        {expandedUpdate === update.id ? 'Show less' : 'Show more'}
                      </button>
                      <button
                        onClick={() => toggleFavorite(update.id)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Heart className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => archiveUpdate(update.id)}
                        className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <ArchiveIcon className="w-4 h-4" />
                      </button>
                      <a
                        href={update.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {filteredUpdates.length === 0 && (
            <div className="bg-white border border-gray-200 p-12 text-center">
              <Filter className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No updates found</h3>
              <p className="text-gray-600">Try adjusting your filters or search query</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
