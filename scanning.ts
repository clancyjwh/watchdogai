import { useState, useEffect } from 'react';
import { CreditCard, Download, Check } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../hooks/useToast';

interface Subscription {
  tier: string;
  status: string;
  manual_scan_credits: number;
  max_tracked_sources: number;
  current_period_start: string;
  current_period_end: string;
}

export default function Billing() {
  const { user } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState<Subscription | null>(null);

  useEffect(() => {
    loadSubscription();
  }, [user]);

  const loadSubscription = async () => {
    if (!user) return;

    const { data: userCompanies } = await supabase
      .from('user_companies')
      .select('company_id')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle();

    if (userCompanies) {
      const { data } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('company_id', userCompanies.company_id)
        .maybeSingle();

      setSubscription(data);
    }

    setLoading(false);
  };

  const getTierPrice = (tier: string) => {
    const prices: Record<string, number> = {
      basic: 59,
      premium: 99,
      enterprise: 149
    };
    return prices[tier.toLowerCase()] || 0;
  };

  const getTierFeatures = (tier: string) => {
    const features: Record<string, string[]> = {
      basic: [
        'Up to 3 monitored sources',
        '100 manual scan credits/month',
        'AI relevance scoring',
        'Dashboard delivery',
        'Priority support'
      ],
      premium: [
        'Up to 5 monitored sources',
        '300 manual scan credits/month',
        'AI relevance scoring',
        'Dashboard delivery',
        'Priority support',
        'Advanced analytics'
      ],
      enterprise: [
        'Up to 10 monitored sources',
        '600 manual scan credits/month',
        'AI relevance scoring',
        'Dashboard delivery',
        'Email delivery',
        'Priority support',
        'Advanced analytics'
      ]
    };
    return features[tier.toLowerCase()] || [];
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
        <h1 className="text-3xl font-bold text-gray-900">Billing & Subscription</h1>

        <div className="bg-white border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Current Plan</h2>

          {subscription ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-6 border-b border-gray-200">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 capitalize mb-2">
                    {subscription.tier} Plan
                  </h3>
                  <p className="text-3xl font-bold text-blue-600">
                    ${getTierPrice(subscription.tier)}
                    <span className="text-lg text-gray-600 font-normal">/month</span>
                  </p>
                </div>
                <span className={`px-4 py-2 text-sm font-semibold ${
                  subscription.status === 'active'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {subscription.status.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-50 border border-gray-200 p-4">
                  <p className="text-sm text-gray-600 mb-1">Manual Scan Credits</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {subscription.manual_scan_credits}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">remaining this month</p>
                </div>

                <div className="bg-gray-50 border border-gray-200 p-4">
                  <p className="text-sm text-gray-600 mb-1">Tracked Sources</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {subscription.max_tracked_sources}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">maximum allowed</p>
                </div>

                <div className="bg-gray-50 border border-gray-200 p-4">
                  <p className="text-sm text-gray-600 mb-1">Next Renewal</p>
                  <p className="text-lg font-bold text-gray-900">
                    {subscription.current_period_end
                      ? new Date(subscription.current_period_end).toLocaleDateString()
                      : 'N/A'}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Plan Features</h3>
                <ul className="space-y-2">
                  {getTierFeatures(subscription.tier).map((feature, idx) => (
                    <li key={idx} className="flex items-center space-x-2 text-gray-700">
                      <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">No active subscription</p>
              <button
                onClick={() => window.location.href = '/'}
                className="bg-blue-600 text-white px-6 py-3 font-semibold hover:bg-blue-700 transition-colors"
              >
                View Plans
              </button>
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Upgrade Plan</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {['Basic', 'Premium', 'Enterprise'].map((tier) => {
              const isCurrentTier = subscription?.tier.toLowerCase() === tier.toLowerCase();
              return (
                <div
                  key={tier}
                  className={`border-2 p-6 ${
                    isCurrentTier
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200'
                  }`}
                >
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{tier}</h3>
                  <p className="text-3xl font-bold text-gray-900 mb-4">
                    ${getTierPrice(tier)}
                    <span className="text-lg text-gray-600 font-normal">/month</span>
                  </p>
                  <ul className="space-y-2 mb-6">
                    {getTierFeatures(tier).slice(0, 3).map((feature, idx) => (
                      <li key={idx} className="flex items-start space-x-2 text-sm text-gray-700">
                        <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  {isCurrentTier ? (
                    <button
                      disabled
                      className="w-full py-2 bg-gray-300 text-gray-600 font-semibold cursor-not-allowed"
                    >
                      Current Plan
                    </button>
                  ) : (
                    <button
                      onClick={() => showToast(`Upgrade to ${tier} plan initiated`, 'success')}
                      className="w-full py-2 bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Upgrade
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Payment Method</h2>
          <div className="flex items-center space-x-4 mb-6">
            <CreditCard className="w-12 h-12 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">No payment method on file</p>
              <button
                onClick={() => showToast('Payment method update coming soon', 'warning')}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Add payment method
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Billing History</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    Invoice
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No billing history yet
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
