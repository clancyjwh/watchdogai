import { OnboardingState } from '../../types/onboarding';
import { Building2, Target, DollarSign, Globe, FileText } from 'lucide-react';
import { getPricingTier } from '../../utils/pricing';

interface Props {
  state: OnboardingState;
}

export default function Step6Review({ state }: Props) {
  const tier = getPricingTier(state.selectedTier);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Review Your Setup</h2>
        <p className="text-base text-gray-600">
          Confirm your configuration before completing setup
        </p>
      </div>

      <div className="space-y-4">
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <Building2 className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">Business Information</h3>
              <p className="text-sm text-gray-700"><span className="font-medium">Company:</span> {state.companyName}</p>
              <p className="text-sm text-gray-700"><span className="font-medium">Industry:</span> {state.industry}</p>
              <p className="text-sm text-gray-700"><span className="font-medium">Description:</span> {state.businessDescription}</p>
              {state.locationCity && (
                <p className="text-sm text-gray-700">
                  <span className="font-medium">Location:</span> {state.locationCity}
                  {state.locationProvince && `, ${state.locationProvince}`}
                  {state.locationCountry && `, ${state.locationCountry}`}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <Target className="w-5 h-5 text-green-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">Topics ({state.selectedTopics.length})</h3>
              <div className="flex flex-wrap gap-2 mt-2">
                {state.selectedTopics.map((topic) => (
                  <span
                    key={topic}
                    className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <Globe className="w-5 h-5 text-purple-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">Monitoring Method</h3>
              <p className="text-sm text-gray-700 mt-2">AI-powered web scanning across the internet</p>
              <p className="text-sm text-gray-600 mt-1">Automatically discovers and monitors relevant sources based on your topics</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <FileText className="w-5 h-5 text-orange-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">Content Types</h3>
              <div className="flex flex-wrap gap-2 mt-2">
                {state.selectedContentTypes.map((type) => (
                  <span
                    key={type}
                    className="px-3 py-1 bg-orange-100 text-orange-700 text-sm rounded-full capitalize"
                  >
                    {type}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <DollarSign className="w-5 h-5 text-emerald-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">Selected Plan</h3>
              <p className="text-sm text-gray-700"><span className="font-medium">Plan:</span> {tier.name}</p>
              <p className="text-sm text-gray-700"><span className="font-medium">Scan Frequency:</span> {state.frequency}</p>
              <p className="text-sm text-gray-700"><span className="font-medium">Results per Scan:</span> {state.resultsPerScan}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-900">
          Everything looks correct? Click <span className="font-semibold">Review & Finish</span> to complete your setup.
          Your first scan will start automatically once you're done.
        </p>
      </div>
    </div>
  );
}
