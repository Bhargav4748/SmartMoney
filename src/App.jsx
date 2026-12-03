import { useEffect } from 'react';
import { useHashRoute } from './hooks/useHashRoute.js';
import { useAppState } from './hooks/useAppState.jsx';
import { setNumberStyle } from './utils/format.js';
import Icon from './components/Icon.jsx';
import Avatar from './components/Avatar.jsx';
import Welcome from './pages/Welcome.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Planner from './pages/Planner.jsx';
import Calculator from './pages/Calculator.jsx';
import Explore from './pages/Explore.jsx';
import Goals from './pages/Goals.jsx';
import Profile from './pages/Profile.jsx';

const NAV = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'planner', label: 'Planner' },
  { id: 'calculator', label: 'Calculator' },
  { id: 'explore', label: 'Explore' },
  { id: 'goals', label: 'Goals' },
  { id: 'profile', label: 'Profile' },
];

const PAGES = { dashboard: Dashboard, planner: Planner, calculator: Calculator, explore: Explore, goals: Goals, profile: Profile };

export default function App() {
  const [route, navigate] = useHashRoute();
  const { user, prefs } = useAppState();
  setNumberStyle(prefs.numberStyle);

  useEffect(() => {
    document.title = prefs.welcomed ? 'SmartMoney' : 'Welcome to SmartMoney';
  }, [prefs.welcomed]);

  if (!prefs.welcomed) return <Welcome />;
  const Page = PAGES[route];

  return (
    <div className="app">
      <aside className="sidebar">
        <a className="brand" href="#/dashboard">
          <span className="brand-mark"><Icon name="mark" size={18} /></span>
          <span>Smart<b>Money</b></span>
        </a>
        <nav className="nav" aria-label="Main">
          {NAV.map((item) => (
            <a key={item.id} href={`#/${item.id}`} aria-current={route === item.id ? 'page' : undefined}>
              <Icon name={item.id} />
              {item.label}
            </a>
          ))}
        </nav>
        <div className="sidebar-foot">
          <a className="whoami" href="#/profile">
            <Avatar user={user} size={34} />
            <span>
              <strong>{user.name || 'Guest'}</strong>
              <small>Saved on this device</small>
            </span>
          </a>
          <p>Educational planner. Estimates are illustrative and not financial advice.</p>
        </div>
      </aside>
      <main className="main" id="main">
        <Page navigate={navigate} />
      </main>
    </div>
  );
}
