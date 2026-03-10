import { OnboardingState, INDUSTRIES, MONITORING_GOALS, BUSINESS_CONTEXT_OPTIONS } from '../../types/onboarding';
import { Info } from 'lucide-react';

interface Props {
  state: OnboardingState;
  updateState: (updates: Partial<OnboardingState>) => void;
}

export default function Step1Business({ state, updateState }: Props) {
  const toggleMonitoringGoal = (goal: string) => {
    const goals = state.monitoringGoals.includes(goal)
      ? state.monitoringGoals.filter(g => g !== goal)
      : [...state.monitoringGoals, goal];
    updateState({ monitoringGoals: goals });
  };

  const toggleBusinessContext = (context: string) => {
    const contexts = state.businessContext.includes(context)
      ? state.businessContext.filter(c => c !== context)
      : [...state.businessContext, context];
    updateState({ businessContext: contexts });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Tell us about your business</h2>
        <p className="text-base text-gray-600">
          Help us understand what you do so we can suggest relevant monitoring topics
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Company Name <span className="text-red-600">*</span>
        </label>
        <input
          type="text"
          value={state.companyName}
          onChange={(e) => updateState({ companyName: e.target.value })}
          placeholder="Acme Inc."
          className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Business Description <span className="text-red-600">*</span>
        </label>
        <textarea
          value={state.businessDescription}
          onChange={(e) => updateState({ businessDescription: e.target.value })}
          placeholder="What does your company do?"
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded resize-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
        />
        <p className="text-sm text-blue-600 mt-2">
          <Info className="w-4 h-4 inline mr-1" />
          The more detail you provide, the more tailored and relevant your results will be. Include specifics about your products, services, and target market.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Industry <span className="text-red-600">*</span>
        </label>
        <select
          value={state.industry}
          onChange={(e) => updateState({ industry: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
        >
          <option value="">Select an industry</option>
          {INDUSTRIES.map((industry) => (
            <option key={industry} value={industry}>
              {industry}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          What do you want to monitor? <span className="text-red-600">*</span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          {MONITORING_GOALS.map((goal) => (
            <button
              key={goal}
              onClick={() => toggleMonitoringGoal(goal)}
              className={`p-3 border-2 rounded text-sm text-left transition-all ${
                state.monitoringGoals.includes(goal)
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
              }`}
            >
              {goal}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-gray-200">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Geographic Focus (Optional)</h3>
        <p className="text-sm text-gray-600 mb-4">
          Help AI find geographically relevant sources and filter updates by location
        </p>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Country/Region</label>
            <input
              type="text"
              value={state.locationCountry}
              onChange={(e) => updateState({ locationCountry: e.target.value })}
              placeholder="e.g., Canada"
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Province/State</label>
            <input
              type="text"
              value={state.locationProvince}
              onChange={(e) => updateState({ locationProvince: e.target.value })}
              placeholder="e.g., British Columbia"
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">City/Local</label>
            <input
              type="text"
              value={state.locationCity}
              onChange={(e) => updateState({ locationCity: e.target.value })}
              placeholder="e.g., Vancouver"
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-600"
            />
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-200">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Business Context (Optional)</h3>
        <div className="grid grid-cols-2 gap-3">
          {BUSINESS_CONTEXT_OPTIONS.map((context) => (
            <label key={context} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={state.businessContext.includes(context)}
                onChange={() => toggleBusinessContext(context)}
                className="w-4 h-4 text-indigo-600"
              />
              <span className="text-sm text-gray-700">{context}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-900">
          <span className="font-semibold">Tip:</span> The more details you provide, the better our custom AI can recommend relevant sources and content for your needs.
        </p>
      </div>
    </div>
  );
}
