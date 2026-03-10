import { useState, useEffect } from 'react';
import { Activity, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { OnboardingState } from '../types/onboarding';
import Step1Business from '../components/onboarding/Step1Business';
import Step2Topics from '../components/onboarding/Step2Topics';
import Step3Plan from '../components/onboarding/Step3Plan';
import Step6Review from '../components/onboarding/Step6Review';
import Step8Complete from '../components/onboarding/Step8Complete';

const STEP_LABELS = [
  'Business',
  'Topics',
  'Plan',
  'Review',
  'Payment',
  'Complete'
];

export default function Onboarding() {
  const { user, profile } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [state, setState] = useState<OnboardingState>({
    currentStep: 1,
    companyName: '',
    businessDescription: '',
    industry: '',
    monitoringGoals: [],
    locationCountry: '',
    locationProvince: '',
    locationCity: '',
    businessContext: [],
    suggestedTopics: [],
    selectedTopics: [],
    customTopics: [],
    selectedContentTypes: ['news', 'legislation', 'government'],
    selectedTier: 'premium',
    frequency: 'biweekly',
    analysisDepth: 'standard',
    resultsPerScan: 10
  });

  useEffect(() => {
    if (profile?.onboarding_completed) {
      window.location.href = '/dashboard';
    }
  }, [profile]);

  const canProceed = (): boolean => {
    switch (currentStep) {
      case 1:
        return !!(state.companyName && state.businessDescription && state.industry);
      case 2:
        return state.selectedTopics.length > 0;
      case 3:
        return true;
      case 4:
        return true;
      case 8:
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (!canProceed() || loading) return;

    if (currentStep === 4) {
      setCurrentStep(8);
    } else if (currentStep < 8) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep === 1) return;

    if (currentStep === 8) {
      setCurrentStep(4);
    } else {
      setCurrentStep(currentStep - 1);
    }
  };

  const updateState = (updates: Partial<OnboardingState>) => {
    setState({ ...state, ...updates });
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <Step1Business state={state} updateState={updateState} />;
      case 2:
        return <Step2Topics state={state} updateState={updateState} setLoading={setLoading} />;
      case 3:
        return <Step3Plan state={state} updateState={updateState} />;
      case 4:
        return <Step6Review state={state} />;
      case 8:
        return <Step8Complete state={state} setLoading={setLoading} />;
      default:
        return null;
    }
  };

  const getContinueLabel = () => {
    if (currentStep === 4) return 'Review & Finish';
    if (currentStep === 8) return 'Complete Setup';
    return 'Continue';
  };

  const ContinueIcon = currentStep === 8 ? Check : ChevronRight;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-center mb-8">
          <img
            src="/ChatGPT_Image_Feb_21,_2026,_05_38_12_PM.png"
            alt="WatchDog Logo"
            className="w-16 h-16"
          />
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between">
            {STEP_LABELS.map((label, idx) => {
              const stepNum = idx + 1;
              const isCompleted = stepNum < currentStep;
              const isActive = stepNum === currentStep;
              const isHidden = stepNum === 7;

              if (isHidden) return null;

              return (
                <div key={stepNum} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all ${
                        isCompleted
                          ? 'bg-green-500 text-white'
                          : isActive
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {isCompleted ? <Check className="w-5 h-5" /> : stepNum}
                    </div>
                    <span
                      className={`text-xs mt-2 font-medium ${
                        isActive ? 'text-blue-600' : 'text-gray-500'
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                  {idx < STEP_LABELS.length - 3 && (
                    <div
                      className={`flex-1 h-0.5 mx-2 ${
                        isCompleted ? 'bg-green-500' : 'bg-gray-200'
                      }`}
                    ></div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 min-h-[500px] flex flex-col">
          <div className="flex-1">{renderStep()}</div>

          {currentStep !== 8 && (
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
              <button
                onClick={handleBack}
                disabled={currentStep === 1}
                className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
                <span>Back</span>
              </button>

              <button
                onClick={handleNext}
                disabled={!canProceed() || loading}
                className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3 font-semibold hover:from-blue-700 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <span>{loading ? 'Loading...' : getContinueLabel()}</span>
                <ContinueIcon className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
