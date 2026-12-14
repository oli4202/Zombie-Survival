import { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import GameScene from '../game/scenes/GameScene.js';
import HUD, { clock } from '../components/HUD.jsx';
import { gameOver } from '../services/api.js';
import { HowToPlay, Leaderboard, Dashboard, Settings, TopBar } from './Screens.jsx';

export default function Game() {
  const box = useRef(null), game = useRef(null);
  const [screen, setScreen] = useState('menu');
  const [back, setBack] = useState('menu');
  const [run, setRun] = useState(0);
  const [s, setStats] = useState(null);
  const [name, setName] = useState('SURVIVOR_01');
  const [mode, setMode] = useState('human');
  const [learnSpeed, setLearnSpeed] = useState('MEDIUM');
  const [saved, setSaved] = useState('');
  const [settings, setSettings] = useState({ difficulty: 'Normal', learn: true, blood: true, theme: 'dark' });
  const inRun = ['play', 'pause', 'over', 'wave', 'win'].includes(screen) || ['pause', 'over'].includes(back);
  const toggleTheme = () => setSettings((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));

  useEffect(() => {
    document.body.classList.toggle('theme-light', settings.theme === 'light');
    return () => document.body.classList.remove('theme-light');
  }, [settings.theme]);

  const start = () => { setStats(null); setSaved(''); setBack('menu'); setRun((n) => n + 1); setScreen('play'); };
  const open = (to) => { setBack(screen); setScreen(to); };
  const menu = () => { setBack('menu'); setScreen('menu'); setRun(0); };
  const pause = () => { game.current?.scene.pause('game'); setScreen('pause'); };
  const resume = () => { game.current?.scene.resume('game'); setScreen('play'); };
  const save = () => {
    setSaved('Saving…');
    gameOver({ name: name || 'SURVIVOR_01', seconds: s.seconds, kills: s.kills })
      .then(() => setSaved('Saved.')).catch(() => setSaved(''));
  };

  useEffect(() => {
    if (!run) return;
    const g = new Phaser.Game({
      type: Phaser.AUTO, width: 960, height: 540, parent: box.current,
      backgroundColor: '#625b5c', pixelArt: true, physics: { default: 'arcade' }
    });
    g.scene.add('game', GameScene, true, { settings, onStats: setStats, onOver: () => setScreen('over'), onWin: () => setScreen('win'), onWave: () => setScreen('wave') });
    game.current = g;
    return () => g.destroy(true);
  }, [run]);

  useEffect(() => {
    const key = (e) => {
      if (e.key !== 'Escape') return;
      if (screen === 'play') pause();
      else if (screen === 'pause') resume();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [screen]);

  const isLight = ['mode', 'pause', 'wave', 'win', 'over', 'how', 'board', 'ai', 'settings'].includes(screen);
  const overlayCls = screen === 'menu' ? 'overlay menu-overlay' : isLight ? 'overlay light-ui' : 'overlay';

  return (
    <div className={`stage${settings.theme === 'light' ? ' theme-light' : ''}`}>
      {inRun && <div ref={box} />}
      {screen === 'play' && s && <HUD s={s} onWeapon={(w) => { const sc = game.current?.scene.getScene('game'); if (sc) sc.weapon = w; }} />}
      {screen !== 'play' && (
        <div className={overlayCls}>
          {screen === 'menu' && (
            <div className="menu-cols">
              <div className="menu-left">
                <h1 className="menu-title"><span className="z">ZOMBIE</span><span className="s">SURVIVAL</span></h1>
                <div className="menu-stack">
                  <button className="play-btn" onClick={() => open('mode')}>PLAY</button>
                  <button onClick={() => open('ai')}>WATCH AI TRAIN</button>
                  <button onClick={() => open('board')}>LEADERBOARD</button>
                  <button onClick={() => open('settings')}>PROFILE</button>
                </div>
                <div className="menu-footer">
                  <button onClick={() => open('settings')}>SETTINGS</button>
                  <button onClick={() => open('how')}>HOW TO PLAY</button>
                  <button onClick={toggleTheme}>{settings.theme === 'dark' ? '☀ LIGHT' : '☾ DARK'}</button>
                  <span className="ver">v1.0</span>
                </div>
              </div>
              <div className="menu-right">
                <div className="menu-card profile-card">
                  <div className="sprite-icon" style={{ backgroundImage: "url('/assets/survivor.png')", backgroundSize: '200% auto', backgroundPosition: 'left center' }} />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800 }}>{name.toUpperCase()}</div>
                    <span className="lv-badge">LV 12</span>
                  </div>
                </div>
                <div className="menu-card challenge-card">
                  <div className="challenge-hdr">DAILY CHALLENGE</div>
                  <p className="challenge-txt">Survive 5 waves without being hit from the left.</p>
                  <div className="challenge-bar"><div className="challenge-fill" /></div>
                  <div className="challenge-complete"><span>COMPLETE</span></div>
                </div>
                <div className="menu-sprites">
                  <div className="sprite-icon intro-zombie-l" style={{ width: 84, height: 84, backgroundImage: "url('/assets/zombie_green.png')", backgroundSize: '200% auto', backgroundPosition: 'left center' }} />
                  <div className="splat splat-l" />
                  <div className="menu-bullet-l" />
                  <div className="sprite-icon intro-survivor" style={{ width: 104, height: 104, backgroundImage: "url('/assets/survivor.png')", backgroundSize: '200% auto', backgroundPosition: 'left center' }} />
                  <div className="menu-bullet-r" />
                  <div className="splat splat-r" />
                  <div className="sprite-icon intro-zombie-r" style={{ width: 84, height: 84, backgroundImage: "url('/assets/zombie_green.png')", backgroundSize: '200% auto', backgroundPosition: 'left center' }} />
                </div>
              </div>
            </div>
          )}

          {screen === 'mode' && (
            <>
              <TopBar title="CHOOSE YOUR FIGHT" />
              <div className="ui-body">
                <div className="mode-grid">
                  {[
                    ['human', 'HUMAN vs AI', 'var(--cyan)', 'You play. The zombies learn your style and adapt every wave.', 'PLAYER', 'teal', '/assets/survivor.png'],
                    ['machine', 'MACHINE vs AI', 'var(--green)', 'Watch a trained agent survive the adapting horde.', 'SPECTATE', 'green', '/assets/zombie_green.png'],
                    ['train', 'TRAINING ARENA', 'var(--red)', 'Run thousands of fast episodes to fill the Q-table.', 'TRAIN', 'red', '/assets/zombie_green.png'],
                  ].map(([id, title, col, desc, tag, tagCls, img]) => (
                    <div key={id} className={`mode-card${mode === id ? ' active' : ''}`} onClick={() => setMode(id)}>
                      <div className="mode-avatar">
                        <div className="sprite-icon" style={{ backgroundImage: `url('${img}')`, backgroundSize: '200% auto', backgroundPosition: 'left center' }} />
                      </div>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, letterSpacing: 0.6, color: col }}>{title}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-sub)', lineHeight: 1.45 }}>{desc}</div>
                      <span className={`ui-btn ${tagCls}`} style={{ padding: '5px 14px', fontSize: 11, boxShadow: 'none', border: 'none' }}>{tag}</span>
                    </div>
                  ))}
                </div>
                <div className="mode-footer">
                  <input className="mode-input" value={name} maxLength={16} onChange={(e) => setName(e.target.value)} aria-label="Player name" />
                  <div className="learn-bar">
                    <span>LEARNING</span>
                    {[['SLOW', '#16a34a'], ['MEDIUM', '#d97706'], ['FAST', '#e11d48']].map(([spd, bg]) => (
                      <button key={spd} style={{ background: bg, opacity: learnSpeed === spd ? 1 : 0.45 }} onClick={() => setLearnSpeed(spd)}>{spd}</button>
                    ))}
                  </div>
                  <button className="ui-btn red" style={{ minWidth: 160 }} onClick={start}>START</button>
                </div>
              </div>
            </>
          )}

          {screen === 'pause' && (
            <div className="ui-body" style={{ justifyContent: 'center', alignItems: 'center' }}>
              <div className="pause-box">
                <h2>PAUSED</h2>
                <div className="menu-stack">
                  <button className="play-btn" onClick={resume}>RESUME</button>
                  <button onClick={toggleTheme}>THEME: {settings.theme === 'dark' ? 'DARK' : 'LIGHT'}</button>
                  <button onClick={() => open('settings')}>SETTINGS</button>
                  <button onClick={start}>RESTART</button>
                  <button onClick={menu}>QUIT TO MENU</button>
                </div>
              </div>
              {s && <div className="tabular" style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-sub)' }}>Wave {s.wave} · {clock(s.seconds)} · Kills {s.kills}</div>}
            </div>
          )}

          {screen === 'wave' && (
            <div className="ui-body" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ textAlign: 'center' }}>
                <h2 style={{ color: 'var(--green)', fontSize: 30, fontWeight: 700, letterSpacing: 1.4, margin: 0 }}>WAVE {s?.wave || 1} CLEARED</h2>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 10 }}>
                  <span className="badge-xp">+1,200 PTS</span>
                  <span className="badge-lv" style={{ background: 'linear-gradient(135deg, #f43f5e, #be123c)' }}>{s?.kills || 0} KILLS</span>
                  <span className="badge-lv">UPGRADE READY</span>
                </div>
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, letterSpacing: 1, color: 'var(--text-sub)' }}>CHOOSE AN UPGRADE</div>
              <div className="up-grid">
                {[
                  ['QUICK RELOAD', 'var(--cyan)', 'Reload 25% faster. Great for open streets.', 'teal'],
                  ['KEVLAR VEST', 'var(--green)', 'Take 20% less damage from bites.', 'green'],
                  ['BEAR TRAP', 'var(--red)', 'Heal +20 HP and gain +12 reserve ammo.', 'red'],
                ].map(([t, c, d, b]) => (
                  <div key={t} className="up-card">
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, color: c }}>{t}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-sub)', lineHeight: 1.4 }}>{d}</div>
                    <button className={`ui-btn ${b}`} style={{ padding: '6px 18px', fontSize: 12, boxShadow: 'none', border: 'none' }} onClick={() => {
                      const sc = game.current?.scene.getScene('game');
                      if (sc) {
                        if (t === 'QUICK RELOAD') sc.reloadMs = Math.max(350, Math.round(sc.reloadMs * 0.75));
                        else if (t === 'KEVLAR VEST') sc.dmgMult = Math.max(0.4, sc.dmgMult * 0.8);
                        else { sc.player.hp = Math.min(100, sc.player.hp + 20); sc.reserve += 12; }
                      }
                      resume();
                    }}>PICK</button>
                  </div>
                ))}
              </div>
              <div className="ui-card" style={{ width: '65%' }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--red)', letterSpacing: 0.8 }}>AI IS STUDYING YOUR MOVES...</div>
                <div className="prog-track" style={{ margin: '6px 0 0' }}><div className="prog-fill" style={{ width: '55%', background: 'linear-gradient(90deg, #f43f5e, #fb7185)' }} /></div>
              </div>
            </div>
          )}

          {screen === 'win' && (
            <div className="ui-body" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ textAlign: 'center' }}>
                <h1 style={{ color: 'var(--gold)', fontSize: 52, fontWeight: 700, letterSpacing: 2, textShadow: '0 3px 16px rgba(245, 158, 11, 0.35)' }}>YOU WIN!</h1>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-sub)', marginTop: 4 }}>Mission complete! {s?.kills || 30} zombies eliminated in {clock(s?.seconds || 0)}.</div>
              </div>
              <div className="split-2" style={{ width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
                  <div className="sprite-icon" style={{ width: 96, height: 96, backgroundImage: "url('/assets/survivor.png')", backgroundSize: '200% auto', backgroundPosition: 'left center' }} />
                  <div className="trophy-float">🏆</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="ui-card stat-row3">
                    <div><div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>TIME</div><b className="tabular" style={{ color: 'var(--cyan)', fontSize: 20 }}>{clock(s?.seconds || 0)}</b></div>
                    <div><div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>KILLS</div><b className="tabular" style={{ color: 'var(--green)', fontSize: 20 }}>{s?.kills || 0}</b></div>
                    <div><div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>ACCURACY</div><b className="tabular" style={{ color: 'var(--red)', fontSize: 20 }}>{s?.accuracy || 0}%</b></div>
                  </div>
                  <div className="ui-card">
                    <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--gold)', letterSpacing: 0.8, marginBottom: 6 }}>YOU vs THE ZOMBIE AI</div>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>You: {(s?.kills || 0) * 145}</div>
                    <div className="prog-track"><div className="prog-fill" style={{ width: '85%', background: 'linear-gradient(90deg, #0ea5e9, #38bdf8)' }} /></div>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>AI: 12,300</div>
                    <div className="prog-track" style={{ marginBottom: 0 }}><div className="prog-fill" style={{ width: '60%', background: 'linear-gradient(90deg, #f43f5e, #fb7185)' }} /></div>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 16 }}>
                <button className="ui-btn red" onClick={start}>NEXT LEVEL</button>
                <button className="ui-btn" onClick={start}>PLAY AGAIN</button>
                <button className="ui-btn" onClick={menu}>MENU</button>
              </div>
            </div>
          )}

          {screen === 'over' && s && (
            <>
              <TopBar title="GAME OVER" />
              <div className="ui-body">
                <div className="split-2">
                  <div className="ui-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, textAlign: 'center' }}>
                    <div style={{ color: 'var(--red)', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, letterSpacing: 0.8 }}>{s.lossReason || 'YOU WERE OVERRUN'}</div>
                    <div className="sprite-icon" style={{ width: 64, height: 64, backgroundImage: "url('/assets/survivor.png')", backgroundSize: '200% auto', backgroundPosition: 'left center' }} />
                    <div className="tabular" style={{ fontSize: 30, fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--gold)' }}>{(s.kills * 145).toLocaleString()}</div>
                    {saved ? <span className="badge-xp">{saved}</span> : <button className="ui-btn gold" style={{ padding: '6px 14px', fontSize: 11 }} onClick={save}>SAVE SCORE</button>}
                    <div className="tabular" style={{ fontSize: 13, color: 'var(--text-muted)' }}>Survived {clock(s.seconds)} · Wave {s.wave}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div className="ui-card stat-row3">
                      <div><div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>KILLS</div><b className="tabular" style={{ color: 'var(--green)', fontSize: 21 }}>{s.kills}</b></div>
                      <div><div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>ACCURACY</div><b className="tabular" style={{ color: 'var(--cyan)', fontSize: 21 }}>{s.accuracy}%</b></div>
                      <div><div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>WAVE</div><b className="tabular" style={{ color: 'var(--red)', fontSize: 21 }}>{s.wave}</b></div>
                    </div>
                    <div className="ui-card">
                      <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--green)', letterSpacing: 0.8, marginBottom: 8 }}>WHAT THE ZOMBIES LEARNED</div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>Flanking</div>
                      <div className="prog-track"><div className="prog-fill" style={{ width: '70%', background: 'linear-gradient(90deg, #f43f5e, #fb7185)' }} /></div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>Ambush near cover</div>
                      <div className="prog-track"><div className="prog-fill" style={{ width: '48%', background: 'linear-gradient(90deg, #f59e0b, #fbbf24)' }} /></div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>Chasing straight</div>
                      <div className="prog-track" style={{ marginBottom: 0 }}><div className="prog-fill" style={{ width: '22%', background: 'linear-gradient(90deg, #0ea5e9, #38bdf8)' }} /></div>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
                  <button className="ui-btn red" onClick={start}>TRY AGAIN</button>
                  <button className="ui-btn" onClick={() => open('ai')}>AI BRAIN</button>
                  <button className="ui-btn" onClick={menu}>MENU</button>
                </div>
              </div>
            </>
          )}

          {screen === 'how' && <HowToPlay onBack={() => { setScreen(back); setBack('menu'); }} />}
          {screen === 'board' && <Leaderboard onBack={() => { setScreen(back); setBack('menu'); }} />}
          {screen === 'ai' && <Dashboard onBack={() => { setScreen(back); setBack('menu'); }} />}
          {screen === 'settings' && <Settings settings={settings} setSettings={setSettings} onBack={() => { setScreen(back); setBack('menu'); }} />}
        </div>
      )}
    </div>
  );
}
