import { OnboardingState } from '../../types/onboarding';
import { PRICING_TIERS } from '../../utils/pricing';
import { Check, Info, Clock } from 'lucide-react';

interface Props {
  state: OnboardingState;
  updateState: (updates: Partial<OnboardingState>) => void;
}

export default function Step3Plan({ state, updateState }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose your plan</h2>
        <p className="text-base text-gray-600">
          Select a plan based on how many sources you need to monitor
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PRICING_TIERS.map((tier) => (
          <button
            key={tier.id}
            onClick={() => updateState({ selectedTier: tier.id })}
            className={`p-6 border-2 rounded-lg text-left transition-all hover:shadow-md ${
              state.selectedTier === tier.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            {tier.popular && (
              <div className="mb-3">
                <span className="bg-green-600 text-white px-3 py-1 rounded-full text-xs font-bold uppercase">
                  Popular
                </span>
              </div>
            )}

            <h3 className="text-xl font-bold text-gray-900 mb-2">{tier.name}</h3>

            <div className="mb-4">
              <span className="text-3xl font-bold text-blue-600">${tier.monthlyPrice}</span>
              <span className="text-gray-600">/month</span>
            </div>

            <ul className="space-y-2 mb-4">
              {tier.features.map((feature, idx) => (
                <li key={idx} className="flex items-start space-x-2 text-sm text-gray-700">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            {state.selectedTier === tier.id && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-center space-x-2 text-blue-600 font-semibold">
                  <Check className="w-5 h-5" />
                  <span>Selected</span>
                </div>
              </div>
            )}
          </button>
        ))}
      </div>

      <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-lg p-6 text-white shadow-lg">
        <div className="flex items-start space-x-4">
          <div className="bg-white/20 rounded-full p-3 flex-shrink-0">
            <Clock className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-xl font-bold mb-2">Scan Frequency</h3>
            <p className="text-blue-50 mb-4">
              Your AI scans will run automatically every 7 days, delivering fresh insights directly to your dashboard.
            </p>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Check className="w-5 h-5 text-green-300" />
                <span className="text-sm font-medium">Automated weekly scans included</span>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="w-5 h-5 text-green-300" />
                <span className="text-sm font-medium">Manual scans available anytime</span>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="w-5 h-5 text-green-300" />
                <span className="text-sm font-medium">Customize frequency in settings</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-blue-900">
            <span className="font-semibold">Note:</span> All plans include unlimited AI-powered web scanning at no additional cost. You can adjust your scan frequency and preferences after onboarding.
          </p>
        </div>
      </div>
    </div>
  );
}
