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
  const [settings, setSettings] = useState({ difficulty: 'Normal', learn: true, blood: true });
  const inRun = ['play', 'pause', 'over', 'wave', 'win'].includes(screen) || ['pause', 'over'].includes(back);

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
    <div className="stage">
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
                  <span className="ver">v1.0</span>
                </div>
              </div>
              <div className="menu-right">
                <div className="menu-card profile-card">
                  <div className="sprite-icon" style={{ backgroundImage: "url('/assets/survivor.png')", backgroundSize: '112px 56px', backgroundPosition: '0px 0px' }} />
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
                  <div className="sprite-icon intro-zombie-l" style={{ width: 84, height: 84, backgroundImage: "url('/assets/zombie_green.png')", backgroundSize: '168px 84px', backgroundPosition: '0px 0px' }} />
                  <div className="splat splat-l" />
                  <div className="menu-bullet-l" />
                  <div className="sprite-icon intro-survivor" style={{ width: 104, height: 104, backgroundImage: "url('/assets/survivor.png')", backgroundSize: '208px 104px', backgroundPosition: '0px 0px' }} />
                  <div className="menu-bullet-r" />
                  <div className="splat splat-r" />
                  <div className="sprite-icon intro-zombie-r" style={{ width: 84, height: 84, backgroundImage: "url('/assets/zombie_green.png')", backgroundSize: '168px 84px', backgroundPosition: '0px 0px' }} />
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
                    ['human', 'HUMAN vs AI', '#167c94', 'You play. The zombies learn your style and adapt every wave.', 'PLAYER', 'teal', '/assets/survivor.png'],
                    ['machine', 'MACHINE vs AI', '#568e29', 'Watch a trained agent survive the adapting horde.', 'SPECTATE', 'green', '/assets/zombie_green.png'],
                    ['train', 'TRAINING ARENA', '#d12936', 'Run thousands of fast episodes to fill the Q-table.', 'TRAIN', 'red', '/assets/zombie_green.png'],
                  ].map(([id, title, col, desc, tag, tagCls, img]) => (
                    <div key={id} className={`mode-card${mode === id ? ' active' : ''}`} onClick={() => setMode(id)}>
                      <div className="mode-avatar">
                        <div className="sprite-icon" style={{ backgroundImage: `url('${img}')`, backgroundSize: '320px 128px', backgroundPosition: '-52px -34px' }} />
                      </div>
                      <div style={{ fontWeight: 900, color: col }}>{title}</div>
                      <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.4 }}>{desc}</div>
                      <span className={`ui-btn ${tagCls}`} style={{ padding: '5px 14px', fontSize: 11, boxShadow: 'none', border: 'none' }}>{tag}</span>
                    </div>
                  ))}
                </div>
                <div className="mode-footer">
                  <input className="mode-input" value={name} maxLength={16} onChange={(e) => setName(e.target.value)} aria-label="Player name" />
                  <div className="learn-bar">
                    <span>LEARNING</span>
                    {[['SLOW', '#568e29'], ['MEDIUM', '#9c6b08'], ['FAST', '#d12936']].map(([spd, bg]) => (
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
                  <button onClick={() => open('settings')}>SETTINGS</button>
                  <button onClick={start}>RESTART</button>
                  <button onClick={menu}>QUIT TO MENU</button>
                </div>
              </div>
              {s && <div style={{ fontSize: 13, fontWeight: 700, color: '#374151' }}>Wave {s.wave} · {clock(s.seconds)} · Kills {s.kills}</div>}
            </div>
          )}

          {screen === 'wave' && (
            <div className="ui-body" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ textAlign: 'center' }}>
                <h2 style={{ color: '#568e29', fontSize: 28, fontWeight: 900, margin: 0 }}>WAVE {s?.wave || 1} CLEARED</h2>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 10 }}>
                  <span className="badge-xp">+1,200 PTS</span>
                  <span className="badge-lv" style={{ background: '#d12936' }}>{s?.kills || 0} KILLS</span>
                  <span className="badge-lv">0 HITS</span>
                </div>
              </div>
              <div style={{ fontWeight: 900, fontSize: 15 }}>CHOOSE AN UPGRADE</div>
              <div className="up-grid">
                {[
                  ['QUICK RELOAD', '#167c94', 'Reload 25% faster. Great for open streets.', 'teal'],
                  ['KEVLAR VEST', '#568e29', 'Take 20% less damage from bites.', 'green'],
                  ['BEAR TRAP', '#d12936', 'Place one trap. Zombies may learn to avoid it.', 'red'],
                ].map(([t, c, d, b]) => (
                  <div key={t} className="up-card">
                    <div style={{ fontWeight: 900, color: c }}>{t}</div>
                    <div style={{ fontSize: 13, color: '#374151' }}>{d}</div>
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
                <div style={{ fontSize: 11, fontWeight: 800, color: '#d12936' }}>AI IS STUDYING YOUR MOVES...</div>
                <div className="prog-track" style={{ margin: '6px 0 0' }}><div className="prog-fill" style={{ width: '55%', background: '#d12936' }} /></div>
              </div>
            </div>
          )}

          {screen === 'win' && (
            <div className="ui-body" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ textAlign: 'center' }}>
                <h1 style={{ color: '#e8a917', fontSize: 48, fontWeight: 900, WebkitTextStroke: '2px #242c3c' }}>YOU WIN!</h1>
                <div style={{ fontSize: 14, fontWeight: 600 }}>Humans beat the learning AI. Wave {s?.wave || 10} survived.</div>
              </div>
              <div className="split-2" style={{ width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
                  <div className="sprite-icon" style={{ width: 96, height: 96, backgroundImage: "url('/assets/survivor.png')", backgroundSize: '480px 192px', backgroundPosition: '-76px -48px' }} />
                  <div style={{ fontSize: 64 }}>🏆</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="ui-card stat-row3">
                    <div><div style={{ fontSize: 11, fontWeight: 800 }}>TIME</div><b style={{ color: '#167c94', fontSize: 18 }}>{clock(s?.seconds || 0)}</b></div>
                    <div><div style={{ fontSize: 11, fontWeight: 800 }}>KILLS</div><b style={{ color: '#568e29', fontSize: 18 }}>{s?.kills || 0}</b></div>
                    <div><div style={{ fontSize: 11, fontWeight: 800 }}>ACCURACY</div><b style={{ color: '#d12936', fontSize: 18 }}>{s?.accuracy || 0}%</b></div>
                  </div>
                  <div className="ui-card">
                    <div style={{ fontSize: 11, fontWeight: 800, color: '#9c6b08', marginBottom: 6 }}>YOU vs THE ZOMBIE AI</div>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>You: {(s?.kills || 0) * 145}</div>
                    <div className="prog-track"><div className="prog-fill" style={{ width: '85%', background: '#167c94' }} /></div>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>AI: 12,300</div>
                    <div className="prog-track" style={{ marginBottom: 0 }}><div className="prog-fill" style={{ width: '60%', background: '#d12936' }} /></div>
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
                    <div style={{ color: '#d12936', fontWeight: 900, fontSize: 16 }}>YOU WERE OVERRUN</div>
                    <div className="sprite-icon" style={{ width: 64, height: 64, backgroundImage: "url('/assets/survivor.png')", backgroundSize: '320px 128px', backgroundPosition: '-50px -30px' }} />
                    <div style={{ fontSize: 28, fontWeight: 900 }}>{(s.kills * 145).toLocaleString()}</div>
                    {saved ? <span className="badge-xp">{saved}</span> : <button className="ui-btn gold" style={{ padding: '5px 12px', fontSize: 11, boxShadow: 'none', border: 'none' }} onClick={save}>SAVE SCORE</button>}
                    <div style={{ fontSize: 13, color: '#4b5563' }}>Survived {clock(s.seconds)} · Wave {s.wave}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div className="ui-card stat-row3">
                      <div><div style={{ fontSize: 11, fontWeight: 800 }}>KILLS</div><b style={{ color: '#568e29', fontSize: 20 }}>{s.kills}</b></div>
                      <div><div style={{ fontSize: 11, fontWeight: 800 }}>ACCURACY</div><b style={{ color: '#167c94', fontSize: 20 }}>{s.accuracy}%</b></div>
                      <div><div style={{ fontSize: 11, fontWeight: 800 }}>WAVE</div><b style={{ color: '#d12936', fontSize: 20 }}>{s.wave}</b></div>
                    </div>
                    <div className="ui-card">
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#568e29', marginBottom: 8 }}>WHAT THE ZOMBIES LEARNED</div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>Flanking</div>
                      <div className="prog-track"><div className="prog-fill" style={{ width: '70%', background: '#d12936' }} /></div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>Ambush near cover</div>
                      <div className="prog-track"><div className="prog-fill" style={{ width: '48%', background: '#9c6b08' }} /></div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>Chasing straight</div>
                      <div className="prog-track" style={{ marginBottom: 0 }}><div className="prog-fill" style={{ width: '22%', background: '#167c94' }} /></div>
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
