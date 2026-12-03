import { useCallback, useEffect, useState } from 'react';

export const ROUTES = ['dashboard', 'planner', 'calculator', 'explore', 'goals', 'profile'];
const ALIASES = { investments: 'explore' };

function readRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const route = ALIASES[hash] || hash;
  return ROUTES.includes(route) ? route : 'dashboard';
}

export function useHashRoute() {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const onChange = () => setRoute(readRoute());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = useCallback((next) => {
    window.location.hash = `/${ALIASES[next] || next}`;
    window.scrollTo({ top: 0 });
  }, []);

  return [route, navigate];
}
