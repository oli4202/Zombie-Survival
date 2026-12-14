import { useEffect, useState } from 'react';
import { aiStats, demoAI, leaderboard, resetAI } from '../services/api.js';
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
        <div className="sprite-icon" style={{ width: 28, height: 28, backgroundImage: "url('/assets/zombie_green.png')", backgroundSize: '200% auto', backgroundPosition: 'left center' }} />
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
  const keys = [
    ['W A S D', 'Move'],
    ['Mouse', 'Aim'],
    ['Left Click', 'Shoot'],
    ['1 / 2', 'Shotgun / Pistol'],
    ['R', 'Reload (1s)'],
    ['Esc', 'Pause / Resume'],
  ];
  return (
    <>
      <TopBar title="HOW TO PLAY" />
      <div className="ui-body" style={{ gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, flex: 1 }}>
          <div className="ui-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--cyan)', letterSpacing: 0.8, marginBottom: 10 }}>CONTROLS</div>
              {keys.map(([k, v]) => (
                <div key={k} className="row" style={{ borderBottom: '1px solid var(--border-subtle)', padding: '6px 0', fontSize: 13 }}>
                  <span style={{ background: 'rgba(14,165,233,0.14)', border: '1px solid var(--cyan)', color: 'var(--cyan)', padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 800 }}>{k}</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
              Tip: Keep moving so zombies can&apos;t surround you.
            </div>
          </div>

          <div className="ui-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--green)', letterSpacing: 0.8, marginBottom: 10 }}>WEAPONS &amp; MISSION</div>
              <div style={{ marginBottom: 10, padding: 10, background: 'var(--bg-inset)', border: '1px solid var(--border-subtle)', borderRadius: 10 }}>
                <b style={{ color: 'var(--cyan)' }}>1 · SHOTGUN</b>
                <div style={{ fontSize: 12, color: 'var(--text-sub)', marginTop: 2 }}>3-bullet spread. Great for crowds.</div>
              </div>
              <div style={{ marginBottom: 10, padding: 10, background: 'var(--bg-inset)', border: '1px solid var(--border-subtle)', borderRadius: 10 }}>
                <b style={{ color: 'var(--gold)' }}>2 · PISTOL</b>
                <div style={{ fontSize: 12, color: 'var(--text-sub)', marginTop: 2 }}>Fast, accurate single shot.</div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-sub)', lineHeight: 1.5 }}>
                <b style={{ color: 'var(--green)' }}>Kill 30 zombies in 60 seconds</b> to win—otherwise you lose. Pick upgrades between waves (<b>Quick Reload</b>, <b>Kevlar Vest</b>, <b>Bear Trap</b>).
              </div>
            </div>
          </div>

          <div className="ui-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--red)', letterSpacing: 0.8, marginBottom: 10 }}>LEARNING AI ENEMY</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div className="sprite-icon" style={{ width: 48, height: 48, backgroundImage: "url('/assets/zombie_green.png')", backgroundSize: '200% auto', backgroundPosition: 'left center' }} />
                <div style={{ fontSize: 12, color: 'var(--text-sub)', lineHeight: 1.45 }}>
                  Zombies use <b style={{ color: 'var(--text-main)' }}>Q-Learning</b> to adapt every 400ms.
                </div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-sub)', lineHeight: 1.6 }}>
                • <b style={{ color: 'var(--text-main)' }}>Chase / Intercept</b> your path<br />
                • <b style={{ color: 'var(--text-main)' }}>Flank Left / Right</b> when you kite<br />
                • Earn <b style={{ color: 'var(--red)' }}>+10</b> on bite, <b style={{ color: 'var(--green)' }}>-5</b> when shot
              </div>
            </div>
            <div style={{ background: 'rgba(244,63,94,0.12)', border: '1px solid var(--red)', borderRadius: 8, color: 'var(--red)', padding: '7px 10px', fontSize: 11, fontWeight: 800, textAlign: 'center' }}>
              ⚠ ZOMBIES ADAPT TO YOUR STYLE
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
        {!rows && <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>{msg} (showing sample)</div>}
        <div className="podium">
          {top3.map((p, idx) => {
            if (!p) return null;
            const rank = idx === 0 ? 2 : idx === 1 ? 1 : 3;
            const h = rank === 1 ? 105 : rank === 2 ? 80 : 62;
            const bg = rank === 1
              ? 'linear-gradient(180deg, #f59e0b 0%, #b45309 100%)'
              : rank === 2
                ? 'linear-gradient(180deg, #0ea5e9 0%, #0369a1 100%)'
                : 'linear-gradient(180deg, #22c55e 0%, #15803d 100%)';
            const sprite = (p.type === 'MACHINE') ? '/assets/zombie_green.png' : '/assets/survivor.png';
            return (
              <div key={rank} className="pod-col">
                <div className="sprite-icon" style={{ width: 48, height: 48, backgroundImage: `url('${sprite}')`, backgroundSize: '200% auto', backgroundPosition: 'left center' }} />
                <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-main)' }}>{p.name}</div>
                <div className="pod-block" style={{ height: h, background: bg }}>#{rank}</div>
              </div>
            );
          })}
        </div>

        <div className="ui-card" style={{ padding: '6px 14px' }}>
          {filtered.length <= 3 && filtered.length === 0 && (
            <div style={{ padding: '16px 0', textAlign: 'center', color: '#94a3b8', fontWeight: 700 }}>
              No {filter.toLowerCase()} runs recorded yet.
            </div>
          )}
          {filtered.slice(3, 7).map((r, i) => (
            <div key={i} className="row" style={{ borderBottom: i < 2 ? '1px solid rgba(148,163,184,0.16)' : 'none', padding: '6px 0', fontSize: 13 }}>
              <b style={{ width: 36, color: 'var(--text-muted)' }}>#{i + 4}</b>
              <span style={{ flex: 1, fontWeight: 700 }}>{r.name}</span>
              <span style={{ width: 90, fontWeight: 800, color: (r.type === 'MACHINE') ? 'var(--green)' : 'var(--cyan)' }}>{r.type || 'HUMAN'}</span>
              <span className="tabular" style={{ width: 70, color: 'var(--text-sub)' }}>{clock(r.seconds)}</span>
              <span className="tabular" style={{ width: 50, textAlign: 'right', fontWeight: 800, color: 'var(--gold)' }}>{r.kills}</span>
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
  const [d, setD] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => aiStats().then(setD).catch(() => {});
  useEffect(() => {
    load();
    const id = setInterval(load, 2000);
    return () => clearInterval(id);
  }, []);

  const runDemo = (reward) => {
    if (busy) return;
    setBusy(true);
    demoAI(reward, reward > 0 ? 60 : 120)
      .then(() => load())
      .catch(() => {})
      .finally(() => setBusy(false));
  };

  const h = d?.history?.length >= 2 ? d.history : [12, 8, 16, 19, 21, 20, 26, 25, 34, 36, 36, 44, 42];
  const lo = Math.min(...h), hi = Math.max(...h), span = hi - lo || 1;
  const actionLabels = [
    ['chase', 'CHASE'],
    ['flank_left', 'FLANK L'],
    ['flank_right', 'FLANK R'],
    ['intercept', 'INTERCEPT'],
    ['wait', 'WAIT'],
  ];
  const distRows = [
    ['0', 'NEAR'],
    ['1', 'MID'],
    ['2', 'FAR'],
  ];
  const fallbackDist = {
    '0': [0.82, 0.34, 0.41, 0.25, -0.45],
    '1': [0.46, 0.62, 0.58, 0.71, -0.18],
    '2': [0.51, 0.39, 0.44, 0.68, -0.22],
  };
  const qByDist = d?.q_by_dist || fallbackDist;
  const cellBg = (v) =>
    v >= 0.4 ? 'rgba(34, 197, 94, 0.44)'
      : v > 0 ? 'rgba(34, 197, 94, 0.22)'
        : v === 0 ? 'rgba(148, 163, 184, 0.14)'
          : v <= -0.5 ? 'rgba(244, 63, 94, 0.46)'
            : 'rgba(244, 63, 94, 0.22)';

  const eps = d ? d.epsilon : 0.3;
  const alpha = d ? d.alpha : 0.1;
  const gamma = d ? d.gamma : 0.95;

  const trace = d?.last_trace || {
    action: 'chase',
    old_q: 0.42,
    reward: 10.0,
    future_max: 0.65,
    new_q: 1.44,
    alpha,
    gamma,
  };

  return (
    <>
      <TopBar title="AI BRAIN · Q-LEARNING" />
      <div className="ui-body" style={{ padding: '18px 30px', gap: 16 }}>
        <div className="q-grid" style={{ flex: 1, gap: 18 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="ui-card" style={{ padding: '14px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: 0.8 }}>Q-TABLE (ZOMBIE DECISIONS)</span>
                <span style={{ fontSize: 11, fontWeight: 800, color: d ? 'var(--green)' : 'var(--gold)' }}>
                  {d ? '● LIVE' : '○ SAMPLE'}
                </span>
              </div>
              <table className="q-table" style={{ fontSize: 12, borderSpacing: 6 }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left' }}>RANGE</th>
                    {actionLabels.map(([k, lbl]) => <th key={k}>{lbl}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {distRows.map(([bKey, dLbl]) => {
                    const row = qByDist[bKey] || [0, 0, 0, 0, 0];
                    const bestVal = Math.max(...row);
                    return (
                      <tr key={bKey}>
                        <td style={{ textAlign: 'left', fontSize: 12, fontWeight: 800, color: 'var(--text-sub)' }}>{dLbl}</td>
                        {actionLabels.map(([aKey], c) => {
                          const val = row[c] ?? 0;
                          const isBest = val === bestVal && bestVal !== 0;
                          return (
                            <td
                              key={aKey}
                              className="q-cell"
                              style={{
                                padding: '9px 6px',
                                background: cellBg(val),
                                outline: isBest ? '1.5px solid #fbbf24' : 'none',
                              }}
                            >
                              {val >= 0 ? `+${val.toFixed(2)}` : val.toFixed(2)}{isBest ? ' ★' : ''}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="ui-card" style={{ padding: '14px 16px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--cyan)', letterSpacing: 0.8 }}>HOW Q-VALUE UPDATES</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--gold)' }}>
                  {String(trace.action).replace('_', ' ').toUpperCase()} · Reward {trace.reward >= 0 ? `+${trace.reward}` : trace.reward}
                </span>
              </div>
              <div className="formula-box" style={{ padding: '12px 14px' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                  New Q = Old Q + α × ( Reward + γ × Max Next Q − Old Q )
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-main)' }}>
                  <span style={{ color: 'var(--green)' }}>{trace.new_q >= 0 ? `+${trace.new_q.toFixed(2)}` : trace.new_q.toFixed(2)}</span>
                  {' = '}
                  <span>{trace.old_q.toFixed(2)}</span>
                  {' + '}
                  <span style={{ color: 'var(--cyan)' }}>{trace.alpha}</span>
                  {' × ( '}
                  <span style={{ color: trace.reward >= 0 ? 'var(--green)' : 'var(--red)' }}>{trace.reward >= 0 ? `+${trace.reward}` : trace.reward}</span>
                  {' + '}
                  <span style={{ color: 'var(--gold)' }}>{trace.gamma}</span>
                  {' × '}
                  <span>{trace.future_max.toFixed(2)}</span>
                  {' − '}
                  <span>{trace.old_q.toFixed(2)}</span>
                  {' )'}
                </div>
              </div>
            </div>
          </div>

          <div className="ui-card" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 0.8, marginBottom: 10 }}>LEARNING CURVE (REWARD)</div>
              <svg viewBox="0 0 240 120" style={{ height: 150 }}>
                {[18, 60, 102].map((y) => <line key={y} x1="28" y1={y} x2="232" y2={y} stroke="var(--border-subtle)" strokeWidth="1" />)}
                <text x="2" y="21" fontSize="9" fill="var(--text-muted)">{hi.toFixed(0)}</text>
                <text x="2" y="63" fontSize="9" fill="var(--text-muted)">{((hi + lo) / 2).toFixed(0)}</text>
                <text x="2" y="105" fontSize="9" fill="var(--text-muted)">{lo.toFixed(0)}</text>
                <polyline fill="none" stroke="var(--green)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
                  points={h.map((v, i) => `${(i / (h.length - 1)) * 200 + 30},${102 - ((v - lo) / span) * 84}`).join(' ')} />
                {h.map((v, i) => (
                  <circle key={i} cx={(i / (h.length - 1)) * 200 + 30} cy={102 - ((v - lo) / span) * 84} r="3" fill="var(--green)" />
                ))}
              </svg>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, textAlign: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: 14 }}>
              <div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700 }}>ALPHA (α)</div>
                <div className="tabular" style={{ fontSize: 18, fontWeight: 800, color: 'var(--cyan)' }}>{alpha.toFixed(2)}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Learn Rate</div>
              </div>
              <div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700 }}>GAMMA (γ)</div>
                <div className="tabular" style={{ fontSize: 18, fontWeight: 800, color: 'var(--gold)' }}>{gamma.toFixed(2)}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Future Value</div>
              </div>
              <div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700 }}>EPSILON (ε)</div>
                <div className="tabular" style={{ fontSize: 18, fontWeight: 800, color: 'var(--green)' }}>{eps.toFixed(2)}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Explore</div>
              </div>
            </div>

            <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: 10 }}>
              <b style={{ color: 'var(--green)' }}>+10</b> Bite · <b style={{ color: 'var(--red)' }}>−5</b> Shot · <b style={{ color: 'var(--gold)' }}>★</b> Best Action
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="ui-btn green" style={{ padding: '8px 16px', fontSize: 12 }} disabled={busy} onClick={() => runDemo(10)}>+10 BITE</button>
            <button className="ui-btn red" style={{ padding: '8px 16px', fontSize: 12 }} disabled={busy} onClick={() => runDemo(-5)}>−5 SHOT</button>
            <button className="ui-btn" style={{ padding: '8px 14px', fontSize: 12 }} onClick={() => resetAI().then(load).catch(() => {})}>RESET</button>
          </div>
          <button className="ui-btn" style={{ padding: '8px 18px', fontSize: 12 }} onClick={onBack}>BACK</button>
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
          <div className="row"><b>Theme</b><button className="ui-btn teal" style={{ padding: '6px 14px' }} onClick={() => next('theme', ['dark', 'light'])}>{settings.theme === 'light' ? '☀ Light' : '☾ Dark'}</button></div>
          <div className="row"><b>Difficulty</b><button className="ui-btn" style={{ padding: '6px 14px' }} onClick={() => next('difficulty', ['Easy', 'Normal', 'Hard'])}>{settings.difficulty}</button></div>
          <div className="row"><b>AI learning</b><button className="ui-btn" style={{ padding: '6px 14px' }} onClick={() => next('learn', [true, false])}>{settings.learn ? 'On' : 'Off'}</button></div>
          <div className="row"><b>Blood effects</b><button className="ui-btn" style={{ padding: '6px 14px' }} onClick={() => next('blood', [true, false])}>{settings.blood ? 'On' : 'Off'}</button></div>
          <div className="row"><b>Reset AI memory</b><button className="ui-btn red" style={{ padding: '6px 14px' }} onClick={reset}>Reset</button></div>
          {note && <p style={{ marginTop: 8, color: 'var(--green)', fontWeight: 700 }}>{note}</p>}
        </div>
        <button className="ui-btn" onClick={onBack}>BACK</button>
      </div>
    </>
  );
}
