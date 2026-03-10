import { useEffect } from 'react';
import { Activity } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Dashboard() {
  const { user, profile, signOut } = useAuth();

  useEffect(() => {
    console.log('Page view tracked: /dashboard');
  }, []);

  const handleSignOut = async () => {
    await signOut();
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-900 flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">WatchDog AI</span>
            </div>
            <button
              onClick={handleSignOut}
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white border border-gray-200 shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Dashboard</h1>
          <p className="text-gray-600 mb-6">Welcome to your WatchDog AI dashboard</p>

          <div className="bg-gray-50 border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Account Information</h2>
            <div className="space-y-2 text-sm">
              <p className="text-gray-700">
                <span className="font-semibold">Email:</span> {profile?.email || user?.email}
              </p>
              <p className="text-gray-700">
                <span className="font-semibold">User ID:</span> {user?.id}
              </p>
              <p className="text-gray-700">
                <span className="font-semibold">Account Created:</span>{' '}
                {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
