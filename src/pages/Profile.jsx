import { useRef, useState } from 'react';
import { useAppState } from '../hooks/useAppState.jsx';
import { describeGoal } from '../calculations/goalProgress.js';
import { buildSummaryHTML } from '../services/summary.js';
import { formatINR } from '../utils/format.js';
import { formatDate, formatStamp } from '../utils/dates.js';
import Avatar, { PRESET_AVATARS } from '../components/Avatar.jsx';

/** Downscale and crop an uploaded picture to a small square so it fits comfortably in local storage. */
function resizeImage(file, size = 128) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Choose an image file.'));
    if (file.size > 5 * 1024 * 1024) return reject(new Error('Choose an image under 5 MB.'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('That file could not be read.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('That image could not be opened.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const side = Math.min(img.width, img.height);
        canvas.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function Profile() {
  const state = useAppState();
  const { user, prefs, profile, goals, savedAt, setUser, setPrefs, exportData, importData, resetAll } = state;
  const [message, setMessage] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileRef = useRef(null);
  const importRef = useRef(null);

  const completed = goals.filter((g) => describeGoal(g).completed).length;
  const notify = (text, tone = 'ok') => setMessage({ text, tone });

  const download = () => {
    const blob = new Blob([exportData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartmoney-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Your data was downloaded as a JSON file.');
  };

  const printSummary = () => {
    const win = window.open('', '_blank');
    if (!win) return notify('Your browser blocked the summary window. Allow pop-ups for this site and try again.', 'bad');
    win.document.write(buildSummaryHTML(state));
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  };

  return (
    <div className="page">
      <header className="page-head">
        <h1>Your profile</h1>
        <p className="lead">Make SmartMoney yours, and see exactly where your data lives.</p>
      </header>

      {message && <div className={`notice ${message.tone === 'bad' ? 'bad' : ''}`} role="status">{message.text}</div>}

      <section className="section" aria-labelledby="id-title">
        <h2 id="id-title">About you</h2>
        <div className="row" style={{ alignItems: 'flex-start', gap: 28 }}>
          <div className="stack" style={{ alignItems: 'flex-start' }}>
            <Avatar user={user} size={88} />
            <div className="row" style={{ gap: 8 }}>
              <button type="button" className="btn btn-small" onClick={() => fileRef.current?.click()}>Upload picture</button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  try {
                    setUser({ avatar: { type: 'image', data: await resizeImage(file) } });
                    notify('Profile picture updated.');
                  } catch (err) {
                    notify(err.message, 'bad');
                  }
                }}
              />
            </div>
          </div>
          <div className="stack" style={{ flex: 1, minWidth: 260 }}>
            <label className="field" htmlFor="pf-name">
              <span className="field-label">Name</span>
              <span className="input-wrap"><input id="pf-name" value={user.name} maxLength={40} onChange={(e) => setUser({ name: e.target.value })} placeholder="What should we call you?" /></span>
            </label>
            <div className="field">
              <span className="field-label" id="avatar-label">Or choose an avatar</span>
              <div className="segmented" role="group" aria-labelledby="avatar-label">
                {PRESET_AVATARS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className="chip"
                    aria-pressed={user.avatar?.type === 'preset' && user.avatar.id === a.id}
                    aria-label={a.label}
                    onClick={() => setUser({ avatar: { type: 'preset', id: a.id } })}
                  >
                    <Avatar user={{ avatar: { type: 'preset', id: a.id } }} size={26} />
                  </button>
                ))}
              </div>
            </div>
            <div className="grid-2">
              <label className="field" htmlFor="pf-style">
                <span className="field-label">Number style</span>
                <span className="input-wrap">
                  <select id="pf-style" value={prefs.numberStyle} onChange={(e) => setPrefs({ numberStyle: e.target.value })}>
                    <option value="indian">Indian (₹10,00,000 and lakh / crore)</option>
                    <option value="international">International (₹1,000,000 and K / M)</option>
                  </select>
                </span>
              </label>
              <div className="field">
                <span className="field-label">Currency</span>
                <span className="input-wrap"><input readOnly value="Indian rupee (₹)" aria-label="Currency" /></span>
                <span className="field-hint">SmartMoney plans in rupees only for now.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="stats-title">
        <h2 id="stats-title">Your SmartMoney</h2>
        <dl className="figures" style={{ maxWidth: 560 }}>
          <div><dt>Member since</dt><dd>{user.memberSince ? formatDate(user.memberSince) : '—'}</dd></div>
          <div><dt>Goals created</dt><dd>{goals.length}</dd></div>
          <div><dt>Goals completed</dt><dd>{completed}</dd></div>
          <div><dt>Active plans</dt><dd>{goals.length - completed}</dd></div>
          <div><dt>Current savings</dt><dd>{profile.set ? formatINR(profile.savings) : '—'}</dd></div>
        </dl>
      </section>

      <section className="section" aria-labelledby="data-title">
        <h2 id="data-title">Your data</h2>
        <dl className="figures" style={{ maxWidth: 560 }}>
          <div><dt>Storage</dt><dd>Saved on this device</dd></div>
          <div><dt>Account</dt><dd>Guest, no account</dd></div>
          <div><dt>Last saved</dt><dd>{savedAt ? formatStamp(savedAt) : 'Not saved yet'}</dd></div>
        </dl>
        <p className="section-note">
          Your numbers and goals live in this browser only. They do not sync to other devices, and clearing site data removes them.
          Export a file to move them or keep a backup.
        </p>
        <div className="row">
          <button type="button" className="btn" onClick={download}>Export my data (JSON)</button>
          <button type="button" className="btn" onClick={() => importRef.current?.click()}>Import from a file</button>
          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              if (!window.confirm('Importing replaces the data on this device. Continue?')) return;
              try {
                const count = importData(await file.text());
                notify(`Imported your data with ${count} goal${count === 1 ? '' : 's'}.`);
              } catch (err) {
                notify(err.message, 'bad');
              }
            }}
          />
          <button type="button" className="btn" onClick={printSummary}>Print summary (save as PDF)</button>
        </div>
        <div className="row">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              if (confirmDelete) { resetAll(); setConfirmDelete(false); }
              else setConfirmDelete(true);
            }}
            onBlur={() => setConfirmDelete(false)}
          >
            {confirmDelete ? 'Click again to delete everything' : 'Delete local data'}
          </button>
          <button type="button" className="btn" disabled>Delete account</button>
        </div>
        <p className="small muted">Delete account is available once you sign in. There is no account connected in this build.</p>
      </section>

      <section className="section" aria-labelledby="cloud-title">
        <h2 id="cloud-title">Sync across devices</h2>
        <p className="section-note">
          Signing in with Google would store your workspace under your account, so it can be restored on any device. That needs a cloud backend
          (Supabase or Firebase), which is not connected in this build. Guest mode works fully without it.
        </p>
        <div><button type="button" className="btn" disabled>Continue with Google</button></div>
      </section>
    </div>
  );
}
