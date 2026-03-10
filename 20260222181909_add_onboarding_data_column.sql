import { useEffect, useState } from 'react';
import { OnboardingState } from '../../types/onboarding';
import { Check, Plus, X, AlertCircle } from 'lucide-react';

interface Props {
  state: OnboardingState;
  updateState: (updates: Partial<OnboardingState>) => void;
  setLoading: (loading: boolean) => void;
}

const TOPICS_WEBHOOK_URL = 'https://hook.us2.make.com/f9mivoeldx87b02ty2xbqtk81jxb36km';

export default function Step2Topics({ state, updateState, setLoading }: Props) {
  const [loading, setLocalLoading] = useState(false);
  const [aiError, setAiError] = useState(false);
  const [customTopic, setCustomTopic] = useState('');

  useEffect(() => {
    if (state.suggestedTopics.length === 0) {
      loadTopics();
    }
  }, []);

  const loadTopics = async () => {
    setLocalLoading(true);
    setLoading(true);
    setAiError(false);

    try {
      const response = await fetch(TOPICS_WEBHOOK_URL, {
        method: 'POST',
        headers: {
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
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch topics');
      }

      const data = await response.json();
      const topics = Array.isArray(data.suggestedTopics)
        ? data.suggestedTopics.map((item: any) => item.topic)
        : [];
      updateState({ suggestedTopics: topics });
    } catch (error) {
      console.error('Topics webhook error:', error);
      setAiError(true);
      updateState({ suggestedTopics: [] });
    } finally {
      setLocalLoading(false);
      setLoading(false);
    }
  };

  const toggleTopic = (topic: string) => {
    const topics = state.selectedTopics.includes(topic)
      ? state.selectedTopics.filter(t => t !== topic)
      : [...state.selectedTopics, topic];
    updateState({ selectedTopics: topics });
  };

  const addCustomTopic = () => {
    if (!customTopic.trim()) return;
    if (state.customTopics.includes(customTopic)) return;

    updateState({
      customTopics: [...state.customTopics, customTopic],
      selectedTopics: [...state.selectedTopics, customTopic]
    });
    setCustomTopic('');
  };

  const removeCustomTopic = (topic: string) => {
    updateState({
      customTopics: state.customTopics.filter(t => t !== topic),
      selectedTopics: state.selectedTopics.filter(t => t !== topic)
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">What topics should we monitor?</h2>
        <p className="text-base text-gray-600">
          {loading ? 'AI is generating personalized suggestions...' : 'Select from our suggestions or add your own'}
        </p>
      </div>

      {aiError && (
        <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-yellow-800">AI Suggestions Unavailable</p>
            <p className="text-sm text-yellow-800 mt-1">
              We couldn't connect to our AI service. Here are some default suggestions based on your industry.
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Analyzing your business...</p>
        </div>
      ) : (
        <>
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-3">Suggested Topics</label>
            <div className="grid grid-cols-2 gap-3">
              {state.suggestedTopics.map((topic) => (
                <button
                  key={topic}
                  onClick={() => toggleTopic(topic)}
                  className={`p-4 border-2 rounded text-left transition-all ${
                    state.selectedTopics.includes(topic)
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{topic}</span>
                    {state.selectedTopics.includes(topic) && (
                      <Check className="w-5 h-5 text-indigo-600" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-3">Add Custom Topic</label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addCustomTopic()}
                placeholder="e.g., Specific regulation or market segment"
                className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
              />
              <button
                onClick={addCustomTopic}
                className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {state.customTopics.length > 0 && (
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">Custom Topics</label>
              <div className="flex flex-wrap gap-2">
                {state.customTopics.map((topic) => (
                  <span
                    key={topic}
                    className="inline-flex items-center space-x-2 bg-indigo-100 text-indigo-900 px-3 py-1 rounded-full text-sm"
                  >
                    <span>{topic}</span>
                    <button
                      onClick={() => removeCustomTopic(topic)}
                      className="hover:text-indigo-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
