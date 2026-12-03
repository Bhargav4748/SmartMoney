import { useState } from 'react';
import { useAppState } from '../hooks/useAppState.jsx';
import Icon from '../components/Icon.jsx';

export default function Welcome() {
  const { completeWelcome } = useAppState();
  const [name, setName] = useState('');

  return (
    <main className="welcome">
      <div className="welcome-inner">
        <span className="brand" style={{ padding: 0 }}>
          <span className="brand-mark"><Icon name="mark" size={18} /></span>
          <span>Smart<b>Money</b></span>
        </span>

        <h1>Your money. Your reality. Your plan.</h1>
        <p className="lead">
          Understand your money, build goals that are realistic, and see what it takes to get there. No account needed to start.
        </p>

        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            completeWelcome({ name });
          }}
        >
          <label className="field" htmlFor="welcome-name">
            <span className="field-label">What should we call you? (optional)</span>
            <span className="input-wrap">
              <input id="welcome-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="given-name" />
            </span>
          </label>
          <div className="row">
            <button type="submit" className="btn btn-primary">Continue as guest</button>
            <button type="button" className="btn" disabled aria-describedby="google-note">Continue with Google</button>
          </div>
          <p id="google-note" className="small muted">
            Google sign-in needs a cloud project (Supabase or Firebase), which is not connected in this build. As a guest your data stays on this device.
            You can export it any time from your profile.
          </p>
        </form>
      </div>
    </main>
  );
}
