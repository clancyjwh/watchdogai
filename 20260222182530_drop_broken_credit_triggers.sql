import { useEffect, useState } from 'react';
import { OnboardingState, SourceSuggestion, SOURCE_CATEGORIES } from '../../types/onboarding';
import { Check, AlertCircle, AlertTriangle, Plus } from 'lucide-react';
import { getPricingTier } from '../../utils/pricing';

interface Props {
  state: OnboardingState;
  updateState: (updates: Partial<OnboardingState>) => void;
  setLoading: (loading: boolean) => void;
}

export default function Step4Sources({ state, updateState, setLoading }: Props) {
  const [loading, setLocalLoading] = useState(false);
  const [aiError, setAiError] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState<string | null>(null);
  const [customSource, setCustomSource] = useState({
    name: '',
    url: '',
    category: '',
    description: ''
  });

  const tier = getPricingTier(state.selectedTier);
  const maxSources = tier.maxSources;
  const selectedCount = state.selectedSources.length;
  const limitReached = selectedCount >= maxSources;

  useEffect(() => {
    if (state.suggestedSources.length === 0) {
      loadSources();
    }
  }, []);

  const loadSources = async (category?: string) => {
    if (category) {
      setCategoryLoading(category);
    } else {
      setLocalLoading(true);
      setLoading(true);
    }
    setAiError(false);

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      const response = await fetch(`${supabaseUrl}/functions/v1/suggest-sources`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          companyName: state.companyName,
          industry: state.industry,
          businessDescription: state.businessDescription,
          monitoringGoals: state.monitoringGoals,
          locationCountry: state.locationCountry,
          locationProvince: state.locationProvince,
          locationCity: state.locationCity,
          businessContext: state.businessContext,
          selectedTopics: state.selectedTopics,
          requestedCategory: category || null,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch sources');
      }

      const sources: SourceSuggestion[] = await response.json();

      if (category) {
        const newSources = sources.filter(s =>
          !state.suggestedSources.some(existing => existing.url === s.url)
        );
        updateState({
          suggestedSources: [...state.suggestedSources, ...newSources]
        });
      } else {
        updateState({ suggestedSources: sources });
      }
    } catch (error) {
      console.error('Error loading sources:', error);
      setAiError(true);
      updateState({ suggestedSources: [] });
    } finally {
      setLocalLoading(false);
      setLoading(false);
      setCategoryLoading(null);
    }
  };

  const toggleSource = (source: SourceSuggestion) => {
    const isSelected = state.selectedSources.some(s => s.url === source.url);

    if (isSelected) {
      updateState({
        selectedSources: state.selectedSources.filter(s => s.url !== source.url)
      });
    } else if (selectedCount < maxSources) {
      updateState({
        selectedSources: [...state.selectedSources, source]
      });
    }
  };

  const addCustomSource = () => {
    if (!customSource.name || !customSource.url) return;
    if (selectedCount >= maxSources) return;

    const newSource: SourceSuggestion = {
      ...customSource,
      relevanceScore: 5,
      category: customSource.category || 'Custom'
    };

    updateState({
      selectedSources: [...state.selectedSources, newSource]
    });

    setCustomSource({ name: '', url: '', category: '', description: '' });
  };

  const sortedSources = [...state.suggestedSources].sort((a, b) => b.relevanceScore - a.relevanceScore);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Where should we monitor?</h2>
        <p className="text-base text-gray-600">
          {loading ? 'AI is finding authoritative sources...' : 'Select relevant sources for your topics'}
        </p>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
        <div className="flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-yellow-800">
            Your selected <span className="font-semibold">{tier.name}</span> plan allows a maximum of <span className="font-semibold">{maxSources} sources</span>
          </p>
        </div>
      </div>

      {aiError && (
        <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-yellow-800">AI Source Discovery Unavailable</p>
            <p className="text-sm text-yellow-800 mt-1">
              Here are some suggested sources based on your industry and topics.
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Discovering sources...</p>
        </div>
      ) : state.suggestedSources.length === 0 ? (
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-8">
          <h3 className="text-lg font-bold text-blue-900 mb-3">We'll use AI web scanning instead</h3>
          <p className="text-sm text-blue-800 mb-4">
            No specific sources were found for your topics, but don't worry! Our AI will continuously scan the web to find relevant updates.
          </p>
          <div className="bg-white rounded-lg p-4">
            <ul className="space-y-2">
              <li className="flex items-center space-x-2 text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-600" />
                <span>Broader coverage across the web</span>
              </li>
              <li className="flex items-center space-x-2 text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-600" />
                <span>Discovers emerging sources automatically</span>
              </li>
              <li className="flex items-center space-x-2 text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-600" />
                <span>Always up-to-date information</span>
              </li>
            </ul>
          </div>
        </div>
      ) : (
        <>
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
            <p className="text-sm text-blue-900">
              <span className="font-semibold">{selectedCount} of {maxSources} sources selected</span>
              {selectedCount > 0 && <span className="ml-2">• These sources will be actively monitored for updates</span>}
            </p>
          </div>

          <div className="space-y-3">
            {sortedSources.map((source) => {
              const isSelected = state.selectedSources.some(s => s.url === source.url);
              const canSelect = !limitReached || isSelected;

              return (
                <button
                  key={source.url}
                  onClick={() => toggleSource(source)}
                  disabled={!canSelect}
                  className={`w-full p-4 border-2 rounded-lg text-left transition-all ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50'
                      : canSelect
                      ? 'border-gray-200 hover:border-gray-300'
                      : 'border-gray-200 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">{source.name}</h4>
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded">
                          {source.category}
                        </span>
                        <span className="text-xs text-gray-500">
                          Relevance: {source.relevanceScore}/10
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 italic mb-2">{source.description}</p>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-sm text-blue-600 hover:text-blue-700 underline"
                      >
                        Visit website
                      </a>
                    </div>
                    {isSelected && (
                      <Check className="w-6 h-6 text-blue-600 flex-shrink-0 ml-4" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-6 border-t border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Want to see more sources?</h3>
            <div className="flex flex-wrap gap-2">
              {SOURCE_CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => loadSources(category)}
                  disabled={categoryLoading === category}
                  className="px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded hover:bg-blue-100 transition-colors disabled:opacity-50 text-sm font-medium"
                >
                  {categoryLoading === category ? 'Loading...' : category}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="pt-6 border-t border-gray-200">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Add Custom Source</h3>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={customSource.name}
              onChange={(e) => setCustomSource({ ...customSource, name: e.target.value })}
              placeholder="Source name (required)"
              className="px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-600"
            />
            <input
              type="url"
              value={customSource.url}
              onChange={(e) => setCustomSource({ ...customSource, url: e.target.value })}
              placeholder="URL (required)"
              className="px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-600"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={customSource.category}
              onChange={(e) => setCustomSource({ ...customSource, category: e.target.value })}
              placeholder="Category (optional)"
              className="px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-600"
            />
            <input
              type="text"
              value={customSource.description}
              onChange={(e) => setCustomSource({ ...customSource, description: e.target.value })}
              placeholder="Description (optional)"
              className="px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-600"
            />
          </div>
          <button
            onClick={addCustomSource}
            disabled={!customSource.name || !customSource.url || limitReached}
            className="w-full flex items-center justify-center space-x-2 bg-gray-100 text-gray-700 px-4 py-2 rounded hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-5 h-5" />
            <span>Add Source</span>
          </button>
        </div>
      </div>
    </div>
  );
}
