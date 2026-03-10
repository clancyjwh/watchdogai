import { useState } from 'react';
import { OnboardingState } from '../../types/onboarding';
import { Check, Activity, Zap, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Props {
  state: OnboardingState;
  setLoading: (loading: boolean) => void;
}

export default function Step8Complete({ state, setLoading }: Props) {
  const { user } = useAuth();
  const [finishError, setFinishError] = useState('');
  const [completing, setCompleting] = useState(false);
  const [scanProgress, setScanProgress] = useState('');

  const handleComplete = async () => {
    if (!user) return;

    setCompleting(true);
    setLoading(true);
    setFinishError('');

    try {
      // Prepare topics data
      const topicsData = state.selectedTopics.map(topic => ({
        name: topic,
        is_custom: state.customTopics.includes(topic)
      }));

      // Call the atomic onboarding function
      const { data: companyId, error: onboardingError } = await supabase.rpc('complete_onboarding', {
        p_company_name: state.companyName,
        p_description: state.businessDescription,
        p_industry: state.industry,
        p_monitoring_goals: state.monitoringGoals.join(','),
        p_location_country: state.locationCountry,
        p_location_province: state.locationProvince,
        p_location_city: state.locationCity,
        p_business_context: state.businessContext,
        p_content_types: state.selectedContentTypes,
        p_selected_tier: state.selectedTier,
        p_frequency: state.frequency,
        p_analysis_depth: state.analysisDepth,
        p_results_per_scan: state.resultsPerScan,
        p_topics: topicsData,
        p_sources: []
      });

      if (onboardingError) {
        throw onboardingError;
      }

      setScanProgress('Account configured successfully!');

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('No session found');
      }

      setScanProgress('Setting up scheduled scans...');
      await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/setup-scheduled-scan`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            frequency: state.frequency,
          }),
        }
      );

      setScanProgress('Running your first AI scan...');

      const { data: profileData } = await supabase
        .from('profiles')
        .select('onboarding_data, company_name, industry, business_description')
        .eq('id', user.id)
        .maybeSingle();

      const { data: companyData } = await supabase
        .from('user_companies')
        .select('company_id, companies(name, description, industry)')
        .eq('user_id', user.id)
        .limit(1)
        .maybeSingle();

      const company = companyData?.companies as any;
      const onboardingData = profileData?.onboarding_data || {};

      const businessName = company?.name || profileData?.company_name || state.companyName || 'Unknown Company';
      const industry = company?.industry || profileData?.industry || state.industry || 'General';
      const description = company?.description || profileData?.business_description || state.businessDescription || '';
      const areasOfInterest = state.monitoringGoals.join(', ') || state.businessContext.join(', ') || '';

      const makeWebhookUrl = 'https://hook.us2.make.com/pgl69xy425vg3zasl4v0j9qs18ogk9hu';

      await fetch(makeWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user.id,
          business_name: businessName,
          industry: industry,
          description: description,
          monitoring_goals: state.monitoringGoals,
          areas_of_interest: areasOfInterest
        }),
      });

      setScanProgress('Complete! Redirecting to dashboard...');

      await fetch('https://hook.us2.make.com/adu8oln2b5ghzhy2bmm76flmgh1neao2', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: user.email,
          email: user.email
        })
      }).catch(() => {});

      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 1000);
    } catch (error: any) {
      console.error('Setup error:', error);

      let errorMessage = 'An error occurred during setup. Please try again.';

      if (error.message) {
        if (error.message.includes('duplicate key')) {
          errorMessage = 'It looks like your account is already set up. Please refresh the page.';
        } else if (error.message.includes('row-level security')) {
          errorMessage = 'A security error occurred. Please contact support.';
        } else {
          errorMessage = error.message;
        }
      }

      setFinishError(errorMessage);
      setCompleting(false);
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 bg-gradient-to-br from-green-600 to-emerald-600 rounded-full flex items-center justify-center shadow-lg">
            <Check className="w-12 h-12 text-white" />
          </div>
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">You're All Set!</h2>
        <p className="text-base text-gray-600">
          Click below to complete your setup and start monitoring
        </p>
      </div>

      {finishError && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-lg flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-red-800">Setup Failed</p>
            <p className="text-sm text-red-700 mt-1">{finishError}</p>
          </div>
          <button
            onClick={() => setFinishError('')}
            className="text-red-600 hover:text-red-700"
          >
            <Check className="w-5 h-5" />
          </button>
        </div>
      )}

      {completing && scanProgress && (
        <div className="bg-blue-50 border border-blue-200 p-6 rounded-lg">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin flex-shrink-0"></div>
            <div className="flex-1">
              <p className="text-lg font-semibold text-blue-900 mb-1">Setting up your account...</p>
              <p className="text-sm text-blue-700">{scanProgress}</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-lg p-6 text-white">
          <Activity className="w-10 h-10 mb-4" />
          <h3 className="text-xl font-bold mb-2">AI Web Scanning</h3>
          <p className="text-sm">
            Automatically monitors the web for relevant updates
          </p>
        </div>

        <div className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg p-6 text-white">
          <Zap className="w-10 h-10 mb-4" />
          <h3 className="text-xl font-bold mb-2">Unlimited Credits</h3>
          <p className="text-sm">For manual scans</p>
        </div>

        <div className="bg-gradient-to-br from-green-600 to-emerald-600 rounded-lg p-6 text-white">
          <Check className="w-10 h-10 mb-4" />
          <h3 className="text-xl font-bold mb-2">Free Access</h3>
          <p className="text-sm">All features included</p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-semibold text-blue-900 mb-3">What happens next?</h3>
        <ul className="space-y-2">
          <li className="flex items-center space-x-2 text-sm text-blue-800">
            <Check className="w-4 h-4 text-blue-600 flex-shrink-0" />
            <span>Your account will be configured with your chosen topics</span>
          </li>
          <li className="flex items-center space-x-2 text-sm text-blue-800">
            <Check className="w-4 h-4 text-blue-600 flex-shrink-0" />
            <span>An initial AI web scan will run automatically to populate your dashboard</span>
          </li>
          <li className="flex items-center space-x-2 text-sm text-blue-800">
            <Check className="w-4 h-4 text-blue-600 flex-shrink-0" />
            <span>You can customize all settings from your dashboard later</span>
          </li>
        </ul>
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleComplete}
          disabled={completing}
          className="flex items-center space-x-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-4 text-lg font-semibold rounded-lg hover:shadow-lg hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          <span>{completing ? 'Setting up your account...' : 'Complete Setup'}</span>
          <Check className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
