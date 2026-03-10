import { useEffect, useState } from 'react';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Onboarding from './pages/Onboarding';
import DashboardOverview from './pages/DashboardOverview';
import Updates from './pages/Updates';
import TrackedSources from './pages/TrackedSources';
import Favorites from './pages/Favorites';
import Archive from './pages/Archive';
import Documentation from './pages/Documentation';
import Settings from './pages/Settings';
import Billing from './pages/Billing';

export default function Router() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  if (currentPath === '/login') return <Login />;
  if (currentPath === '/signup') return <Signup />;
  if (currentPath === '/onboarding') return <Onboarding />;
  if (currentPath === '/dashboard') return <DashboardOverview />;
  if (currentPath === '/dashboard/updates') return <Updates />;
  if (currentPath === '/dashboard/sources') return <TrackedSources />;
  if (currentPath === '/dashboard/favorites') return <Favorites />;
  if (currentPath === '/dashboard/archive') return <Archive />;
  if (currentPath === '/dashboard/documentation') return <Documentation />;
  if (currentPath === '/dashboard/settings') return <Settings />;
  if (currentPath === '/dashboard/billing') return <Billing />;

  return <Landing />;
}
