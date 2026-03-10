import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Building2,
  ChevronDown,
  Settings,
  CreditCard,
  LogOut,
  Menu,
  X,
  Heart,
  Archive,
  BookOpen
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

interface Company {
  id: string;
  name: string;
}

interface Subscription {
  manual_scan_credits: number;
  tier: string;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, signOut } = useAuth();
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);

  useEffect(() => {
    const path = window.location.pathname;
    if (path.includes('/favorites')) setCurrentTab('favorites');
    else if (path.includes('/archive')) setCurrentTab('archive');
    else if (path.includes('/documentation')) setCurrentTab('documentation');
    else if (path.includes('/settings')) setCurrentTab('settings');
    else if (path.includes('/billing')) setCurrentTab('billing');
    else setCurrentTab('dashboard');
  }, []);

  useEffect(() => {
    loadCompanies();
  }, [user]);

  useEffect(() => {
    if (currentCompany) {
      loadSubscription();
    }
  }, [currentCompany]);

  const loadCompanies = async () => {
    if (!user) return;

    const { data: userCompanies } = await supabase
      .from('user_companies')
      .select('company_id, companies(id, name)')
      .eq('user_id', user.id);

    if (userCompanies && userCompanies.length > 0) {
      const companyList = userCompanies.map((uc: any) => uc.companies).filter(Boolean);
      setCompanies(companyList);
      setCurrentCompany(companyList[0]);
    }
  };

  const loadSubscription = async () => {
    if (!currentCompany) return;

    const { data } = await supabase
      .from('subscriptions')
      .select('manual_scan_credits, tier')
      .eq('company_id', currentCompany.id)
      .maybeSingle();

    setSubscription(data);
  };

  const handleSignOut = async () => {
    await signOut();
    window.location.href = '/';
  };

  const navigate = (path: string) => {
    window.location.href = path;
    setShowMobileMenu(false);
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { id: 'favorites', label: 'Favorites', icon: Heart, path: '/dashboard/favorites' },
    { id: 'archive', label: 'Archive', icon: Archive, path: '/dashboard/archive' },
    { id: 'documentation', label: 'Documentation', icon: BookOpen, path: '/dashboard/documentation' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/dashboard')}>
                <img
                  src="/ChatGPT_Image_Feb_21,_2026,_05_38_12_PM.png"
                  alt="WatchDog Logo"
                  className="w-10 h-10"
                />
                <span className="text-xl font-bold text-gray-900 hidden sm:block">WatchDog</span>
              </div>

              <div className="hidden lg:flex items-center space-x-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => navigate(tab.path)}
                      className={`flex items-center space-x-2 px-3 py-2 text-sm font-medium transition-colors ${
                        currentTab === tab.id
                          ? 'text-blue-600 border-b-2 border-blue-600'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="relative">
                <button
                  onClick={() => setShowCompanyMenu(!showCompanyMenu)}
                  className="hidden sm:flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                >
                  <Building2 className="w-4 h-4" />
                  <span>{currentCompany?.name || 'Select Company'}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>

                {showCompanyMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowCompanyMenu(false)}
                    ></div>
                    <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 shadow-lg z-20">
                      <div className="py-1">
                        {companies.map((company) => (
                          <button
                            key={company.id}
                            onClick={() => {
                              setCurrentCompany(company);
                              setShowCompanyMenu(false);
                            }}
                            className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                              currentCompany?.id === company.id
                                ? 'text-blue-600 font-semibold'
                                : 'text-gray-700'
                            }`}
                          >
                            {company.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center text-white text-sm font-semibold">
                    {user?.email?.charAt(0).toUpperCase()}
                  </div>
                  <ChevronDown className="w-4 h-4 hidden sm:block" />
                </button>

                {showUserMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowUserMenu(false)}
                    ></div>
                    <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 shadow-lg z-20">
                      <div className="px-4 py-3 border-b border-gray-200">
                        <p className="text-sm font-semibold text-gray-900">
                          {user?.email}
                        </p>
                        {subscription && (
                          <p className="text-xs text-gray-500 mt-1">
                            {subscription.tier} Plan
                          </p>
                        )}
                      </div>
                      <div className="py-1">
                        <button
                          onClick={() => {
                            navigate('/dashboard/settings');
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                        >
                          <Settings className="w-4 h-4" />
                          <span>Settings</span>
                        </button>
                        <button
                          onClick={() => {
                            navigate('/dashboard/billing');
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>Billing</span>
                        </button>
                        <button
                          onClick={handleSignOut}
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50 flex items-center space-x-2"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="lg:hidden p-2 text-gray-600 hover:text-gray-900"
              >
                {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {showMobileMenu && (
          <div className="lg:hidden border-t border-gray-200 bg-white">
            <div className="px-4 py-3 space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => navigate(tab.path)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 text-sm font-medium transition-colors ${
                      currentTab === tab.id
                        ? 'text-blue-600 bg-blue-50'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
