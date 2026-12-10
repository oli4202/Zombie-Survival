import { useEffect, useState } from 'react';
import { aiStats, leaderboard, resetAI } from '../services/api.js';
import { clock } from '../components/HUD.jsx';

function useData(load) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => { load().then(setData).catch(() => setError(true)); }, []);
  return [data, error ? 'Backend not reachable. Start it and reopen this screen.' : 'Loading…'];
}

export function TopBar({ title }) {
  return (
    <div className="topbar">
      <div className="topbar-l">
        <div className="sprite-icon" style={{ width: 28, height: 28, backgroundImage: "url('/assets/zombie_green.png')", backgroundSize: '140px 56px', backgroundPosition: '-20px -14px' }} />
        <span>ZOMBIE SURVIVAL</span>
      </div>
      <div className="topbar-c">{title}</div>
      <div className="topbar-r">
        <span className="badge-lv">LV 12</span>
        <span className="badge-xp">1,250 XP</span>
      </div>
    </div>
  );
}

export function HowToPlay({ onBack }) {
  const rows = [['W A S D', 'Move'], ['Mouse', 'Aim'], ['Left click', 'Shoot'], ['R', 'Reload'], ['Esc', 'Pause']];
  return (
    <>
      <TopBar title="HOW TO PLAY" />
      <div className="ui-body" style={{ alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <div className="ui-card" style={{ width: 420 }}>
          {rows.map(([k, v]) => (
            <div key={k} className="row" style={{ borderBottom: '1px solid #e5e7eb', padding: '8px 0' }}>
              <b>{k}</b><span>{v}</span>
            </div>
          ))}
          <p style={{ color: '#568e29', fontWeight: 700, marginTop: 12 }}>
            Survive as long as you can. The zombies learn how you play.
          </p>
        </div>
        <button className="ui-btn" onClick={onBack}>BACK</button>
      </div>
    </>
  );
}

export function Leaderboard({ onBack }) {
  const [rows, msg] = useData(leaderboard);
  const [filter, setFilter] = useState('ALL');
  const samples = [
    { name: 'SURVIVOR_01', seconds: 600, kills: 190, type: 'HUMAN' },
    { name: 'DEEP_Q_BOT', seconds: 575, kills: 175, type: 'MACHINE' },
    { name: 'NIGHTOWL', seconds: 555, kills: 160, type: 'HUMAN' },
    { name: 'MEDIC_MIA', seconds: 528, kills: 141, type: 'HUMAN' },
    { name: 'Q_AGENT_v2', seconds: 450, kills: 133, type: 'MACHINE' },
  ];
  const tagged = (rows && rows.length ? rows : samples).map((r) => ({
    ...r,
    type: r.type || (/bot|ai|machine/i.test(r.name) ? 'MACHINE' : 'HUMAN'),
  }));
  const list = tagged.some((r) => r.type === 'MACHINE') ? tagged : [...tagged, ...samples.filter((s) => s.type === 'MACHINE')];
  const filtered = list.filter((r) => filter === 'ALL' || (r.type || 'HUMAN') === filter);
  const top3 = [filtered[1], filtered[0], filtered[2]];

  return (
    <>
      <TopBar title="HALL OF SURVIVORS" />
      <div className="ui-body">
        {!rows && <div style={{ fontSize: 12, color: '#6b7280', textAlign: 'center' }}>{msg} (showing sample)</div>}
        <div className="podium">
          {top3.map((p, idx) => {
            if (!p) return null;
            const rank = idx === 0 ? 2 : idx === 1 ? 1 : 3;
            const h = rank === 1 ? 105 : rank === 2 ? 80 : 62;
            const bg = rank === 1 ? '#9c6b08' : rank === 2 ? '#167c94' : '#568e29';
            const sprite = (p.type === 'MACHINE') ? '/assets/zombie_green.png' : '/assets/survivor.png';
            return (
              <div key={rank} className="pod-col">
                <div className="sprite-icon" style={{ width: 48, height: 48, backgroundImage: `url('${sprite}')`, backgroundSize: '240px 96px', backgroundPosition: '-36px -24px' }} />
                <div style={{ fontSize: 12, fontWeight: 800 }}>{p.name}</div>
                <div className="pod-block" style={{ height: h, background: bg }}>{rank}</div>
              </div>
            );
          })}
        </div>

        <div className="ui-card" style={{ padding: '6px 14px' }}>
          {filtered.length <= 3 && filtered.length === 0 && (
            <div style={{ padding: '16px 0', textAlign: 'center', color: '#6b7280', fontWeight: 700 }}>
              No {filter.toLowerCase()} runs recorded yet.
            </div>
          )}
          {filtered.slice(3, 7).map((r, i) => (
            <div key={i} className="row" style={{ borderBottom: i < 2 ? '1px solid #e5e7eb' : 'none', padding: '6px 0', fontSize: 13 }}>
              <b style={{ width: 36 }}>#{i + 4}</b>
              <span style={{ flex: 1, fontWeight: 700 }}>{r.name}</span>
              <span style={{ width: 90, fontWeight: 800, color: (r.type === 'MACHINE') ? '#568e29' : '#167c94' }}>{r.type || 'HUMAN'}</span>
              <span style={{ width: 70 }}>{clock(r.seconds)}</span>
              <span style={{ width: 50, textAlign: 'right', fontWeight: 800 }}>{r.kills}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
          <button className={`ui-btn ${filter === 'HUMAN' ? 'teal' : ''}`} onClick={() => setFilter('HUMAN')}>HUMAN</button>
          <button className={`ui-btn ${filter === 'ALL' ? 'red' : ''}`} onClick={() => setFilter('ALL')}>ALL</button>
          <button className={`ui-btn ${filter === 'MACHINE' ? 'green' : ''}`} onClick={() => setFilter('MACHINE')}>MACHINE</button>
          <button className="ui-btn" onClick={onBack}>BACK</button>
        </div>
      </div>
    </>
  );
}

export function Dashboard({ onBack }) {
  const [d] = useData(aiStats);
  const h = d?.history?.length >= 2 ? d.history : [12, 8, 16, 19, 21, 20, 26, 25, 34, 36, 36, 44, 42];
  const lo = Math.min(...h), hi = Math.max(...h), span = hi - lo || 1;
  const states = ['FAR', 'MID', 'NEAR', 'COVER', 'OPEN', 'LOW HP'];
  const actions = ['CHASE', 'FLANK', 'AMBUSH', 'SURROUND'];
  const qVals = d?.q ? Object.values(d.q) : [0.2, -0.1, 0.4, 0.3];
  const stateBias = [-0.4, 0.1, 0.2, -0.2, 0.3, 0.15];
  const cellBg = (v) => v >= 0.4 ? '#b7d7a8' : v > 0 ? '#dcebd5' : v <= -0.5 ? '#ea9999' : '#f4cccc';

  return (
    <>
      <TopBar title="AI BRAIN · Q-TABLE" />
      <div className="ui-body">
        <div className="q-grid">
          <div className="ui-card">
            <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 8 }}>ZOMBIE POLICY (STATE x ACTION)</div>
            <table className="q-table">
              <thead>
                <tr><th />{actions.map((a) => <th key={a}>{a}</th>)}</tr>
              </thead>
              <tbody>
                {states.map((st, r) => (
                  <tr key={st}>
                    <td style={{ textAlign: 'left', fontSize: 11 }}>{st}</td>
                    {actions.map((ac, c) => {
                      const base = qVals[c % qVals.length] ?? 0;
                      const val = Math.max(-1, Math.min(1, base + stateBias[r]));
                      return (
                        <td key={ac} className="q-cell" style={{ background: cellBg(val) }}>
                          {val >= 0 ? `+${val.toFixed(1)}` : val.toFixed(1)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="ui-card">
              <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 4 }}>AVG REWARD / EPISODE</div>
              <svg viewBox="0 0 240 100" style={{ height: 105 }}>
                {[15, 50, 85].map((y) => <line key={y} x1="28" y1={y} x2="232" y2={y} stroke="#e5e7eb" strokeWidth="1" />)}
                <text x="2" y="18" fontSize="8" fill="#6b7280">{hi.toFixed(1)}</text>
                <text x="2" y="53" fontSize="8" fill="#6b7280">{((hi + lo) / 2).toFixed(1)}</text>
                <text x="2" y="88" fontSize="8" fill="#6b7280">{lo.toFixed(1)}</text>
                <polyline fill="none" stroke="#568e29" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                  points={h.map((v, i) => `${(i / (h.length - 1)) * 200 + 30},${85 - ((v - lo) / span) * 70}`).join(' ')} />
                {h.map((v, i) => (
                  <circle key={i} cx={(i / (h.length - 1)) * 200 + 30} cy={85 - ((v - lo) / span) * 70} r="2.5" fill="#568e29" />
                ))}
              </svg>
            </div>
            <div className="ui-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', textAlign: 'center', gap: 6 }}>
              <div><div style={{ fontSize: 10, fontWeight: 800 }}>EPISODES</div><b style={{ color: '#167c94' }}>{d ? d.episodes : '12,840'}</b></div>
              <div><div style={{ fontSize: 10, fontWeight: 800 }}>EPSILON</div><b style={{ color: '#9c6b08' }}>{d ? d.epsilon.toFixed(2) : '0.14'}</b></div>
              <div><div style={{ fontSize: 10, fontWeight: 800 }}>ALPHA</div><b>{d ? d.alpha : '0.10'}</b></div>
              <div><div style={{ fontSize: 10, fontWeight: 800 }}>GAMMA</div><b>{d ? d.gamma : '0.95'}</b></div>
            </div>
            <div className="ui-card">
              <div style={{ fontSize: 11, fontWeight: 800, color: '#d12936', marginBottom: 4 }}>LEARNED HABITS</div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Flank when you reload · Hide behind cars</div>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="ui-btn" onClick={onBack}>BACK</button>
        </div>
      </div>
    </>
  );
}

export function Settings({ settings, setSettings, onBack }) {
  const [note, setNote] = useState('');
  const next = (key, list) => setSettings({ ...settings, [key]: list[(list.indexOf(settings[key]) + 1) % list.length] });
  const reset = () => resetAI().then(() => setNote('AI memory erased.')).catch(() => setNote('Backend not reachable.'));
  return (
    <>
      <TopBar title="SETTINGS" />
      <div className="ui-body" style={{ alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <div className="ui-card" style={{ width: 420 }}>
          <div className="row"><b>Difficulty</b><button className="ui-btn" style={{ padding: '6px 14px' }} onClick={() => next('difficulty', ['Easy', 'Normal', 'Hard'])}>{settings.difficulty}</button></div>
          <div className="row"><b>AI learning</b><button className="ui-btn" style={{ padding: '6px 14px' }} onClick={() => next('learn', [true, false])}>{settings.learn ? 'On' : 'Off'}</button></div>
          <div className="row"><b>Blood effects</b><button className="ui-btn" style={{ padding: '6px 14px' }} onClick={() => next('blood', [true, false])}>{settings.blood ? 'On' : 'Off'}</button></div>
          <div className="row"><b>Reset AI memory</b><button className="ui-btn red" style={{ padding: '6px 14px' }} onClick={reset}>Reset</button></div>
          {note && <p style={{ marginTop: 8, color: '#568e29', fontWeight: 700 }}>{note}</p>}
        </div>
        <button className="ui-btn" onClick={onBack}>BACK</button>
      </div>
    </>
  );
}
