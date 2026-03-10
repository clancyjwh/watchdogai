import { OnboardingState, CONTENT_TYPES } from '../../types/onboarding';
import { Newspaper, FileText, DollarSign, BarChart, Megaphone, Building2, Briefcase } from 'lucide-react';

interface Props {
  state: OnboardingState;
  updateState: (updates: Partial<OnboardingState>) => void;
}

const iconMap: Record<string, any> = {
  Newspaper,
  FileText,
  DollarSign,
  BarChart,
  Megaphone,
  Building2,
  Briefcase
};

export default function Step5ContentTypes({ state, updateState }: Props) {
  const toggleContentType = (typeId: string) => {
    const types = state.selectedContentTypes.includes(typeId)
      ? state.selectedContentTypes.filter(t => t !== typeId)
      : [...state.selectedContentTypes, typeId];
    updateState({ selectedContentTypes: types });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">What types of information are you looking for?</h2>
        <p className="text-base text-gray-600">
          Select all content types you want to monitor
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CONTENT_TYPES.map((type) => {
          const isSelected = state.selectedContentTypes.includes(type.id);
          const Icon = iconMap[type.icon];

          return (
            <button
              key={type.id}
              onClick={() => toggleContentType(type.id)}
              className={`p-6 border-2 rounded-lg text-left transition-all hover:shadow-md ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start space-x-4">
                <div className={`p-3 rounded-lg ${
                  isSelected ? 'bg-indigo-100' : 'bg-gray-100'
                }`}>
                  <Icon className={`w-6 h-6 ${
                    isSelected ? 'text-indigo-600' : 'text-gray-600'
                  }`} />
                </div>
                <div className="flex-1">
                  <h3 className={`font-semibold mb-1 ${
                    isSelected ? 'text-indigo-900' : 'text-gray-900'
                  }`}>
                    {type.label}
                  </h3>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
