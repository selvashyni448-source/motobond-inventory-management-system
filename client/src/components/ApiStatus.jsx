import { useEffect, useState } from 'react';
import { api } from '../api.js';

// Small status light in the portal sidebar: API reachable? Atlas connected?
export default function ApiStatus() {
  const [state, setState] = useState({ tone: 'wait', text: 'Checking server…' });

  useEffect(() => {
    let alive = true;
    const check = async () => {
      try {
        const h = await api.get('/health');
        if (!alive) return;
        if (h.database === 'connected') setState({ tone: 'ok', text: 'API and MongoDB connected' });
        else setState({ tone: 'warn', text: 'API running, MongoDB not connected' });
      } catch {
        if (alive) setState({ tone: 'bad', text: 'API offline. Start it with npm run dev' });
      }
    };
    check();
    const t = setInterval(check, 8000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  return (
    <div className={`api-status ${state.tone}`} role="status">
      <i /> <span>{state.text}</span>
    </div>
  );
}
