import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../hooks/useToast';

export default function Settings() {
  const { user } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);

  const [companyProfile, setCompanyProfile] = useState({
    name: '',
    description: '',
    industry: '',
    geographic_focus: ''
  });

  const [settings, setSettings] = useState({
    relevance_threshold: 3,
    results_per_scan: 10,
    analysis_depth: 'standard',
    delivery_frequency: 'weekly',
    delivery_method: 'dashboard',
    email_notifications: true,
    high_priority_alerts: true,
    auto_archive_days: 30
  });

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    const { data: userCompanies } = await supabase
      .from('user_companies')
      .select('company_id, companies(id, name, description, industry, geographic_focus)')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle();

    if (userCompanies) {
      const company = userCompanies.companies;
      setCompanyId(userCompanies.company_id);
      setCompanyProfile({
        name: company.name || '',
        description: company.description || '',
        industry: company.industry || '',
        geographic_focus: company.geographic_focus || ''
      });

      const { data: companySettings } = await supabase
        .from('company_settings')
        .select('*')
        .eq('company_id', userCompanies.company_id)
        .maybeSingle();

      if (companySettings) {
        setSettings({
          relevance_threshold: companySettings.relevance_threshold,
          results_per_scan: companySettings.results_per_scan,
          analysis_depth: companySettings.analysis_depth,
          delivery_frequency: companySettings.delivery_frequency,
          delivery_method: companySettings.delivery_method,
          email_notifications: companySettings.email_notifications,
          high_priority_alerts: companySettings.high_priority_alerts,
          auto_archive_days: companySettings.auto_archive_days
        });
      }
    }

    setLoading(false);
  };

  const saveSettings = async () => {
    if (!companyId) return;

    setSaving(true);

    await supabase
      .from('companies')
      .update(companyProfile)
      .eq('id', companyId);

    const { data: existing } = await supabase
      .from('company_settings')
      .select('company_id')
      .eq('company_id', companyId)
      .maybeSingle();

    if (existing) {
      await supabase
        .from('company_settings')
        .update(settings)
        .eq('company_id', companyId);
    } else {
      await supabase
        .from('company_settings')
        .insert({ company_id: companyId, ...settings });
    }

    showToast('Settings saved successfully', 'success');
    setSaving(false);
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
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <button
            onClick={saveSettings}
            disabled={saving}
            className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2 font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>

        <div className="bg-white border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Company Profile</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Company Name
              </label>
              <input
                type="text"
                value={companyProfile.name}
                onChange={(e) => setCompanyProfile({ ...companyProfile, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={companyProfile.description}
                onChange={(e) => setCompanyProfile({ ...companyProfile, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                rows={4}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Industry
                </label>
                <input
                  type="text"
                  value={companyProfile.industry}
                  onChange={(e) => setCompanyProfile({ ...companyProfile, industry: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Geographic Focus
                </label>
                <input
                  type="text"
                  value={companyProfile.geographic_focus}
                  onChange={(e) => setCompanyProfile({ ...companyProfile, geographic_focus: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Content Preferences</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Relevance Threshold: {settings.relevance_threshold}
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={settings.relevance_threshold}
                onChange={(e) => setSettings({ ...settings, relevance_threshold: parseInt(e.target.value) })}
                className="w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                Only show updates with this relevance score or higher
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Results Per Scan
              </label>
              <input
                type="number"
                value={settings.results_per_scan}
                onChange={(e) => setSettings({ ...settings, results_per_scan: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Analysis Depth
              </label>
              <select
                value={settings.analysis_depth}
                onChange={(e) => setSettings({ ...settings, analysis_depth: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              >
                <option value="quick">Quick</option>
                <option value="standard">Standard</option>
                <option value="deep">Deep</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Delivery Preferences</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Delivery Frequency
              </label>
              <select
                value={settings.delivery_frequency}
                onChange={(e) => setSettings({ ...settings, delivery_frequency: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="biweekly">Bi-weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Delivery Method
              </label>
              <select
                value={settings.delivery_method}
                onChange={(e) => setSettings({ ...settings, delivery_method: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              >
                <option value="dashboard">Dashboard Only</option>
                <option value="email">Email Digest</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Notifications</h2>
          <div className="space-y-4">
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={settings.email_notifications}
                onChange={(e) => setSettings({ ...settings, email_notifications: e.target.checked })}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-sm text-gray-700">Email Notifications</span>
            </label>

            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={settings.high_priority_alerts}
                onChange={(e) => setSettings({ ...settings, high_priority_alerts: e.target.checked })}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-sm text-gray-700">High-Priority Alerts</span>
            </label>
          </div>
        </div>

        <div className="bg-white border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Auto-Archive</h2>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Auto-archive updates older than (days)
            </label>
            <input
              type="number"
              value={settings.auto_archive_days}
              onChange={(e) => setSettings({ ...settings, auto_archive_days: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
