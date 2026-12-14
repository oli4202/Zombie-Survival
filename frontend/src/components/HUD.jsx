export const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function HUD({ s, onWeapon }) {
  const segs = Math.ceil((s.hp / 100) * 5);
  const score = String(s.kills * 145).padStart(6, '0').replace(/(\d{3})(\d{3})/, '$1,$2');
  const target = s.targetKills || 30;
  const remaining = s.remaining ?? 60;
  const pct = Math.min(100, Math.round((s.kills / target) * 100));

  return (
    <>
      <div className="hud-card hud-tl">
        <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 1, color: 'var(--text-muted)' }}>HEALTH</div>
        <div className={`hp-segs${segs <= 2 ? ' low' : ''}`}>
          {[1, 2, 3, 4, 5].map((i) => <div key={i} className={`hp-seg${i <= segs ? ' on' : ''}`} />)}
        </div>
        <div className="tabular" style={{ fontSize: 12, fontWeight: 800, color: s.reloading ? 'var(--gold)' : 'var(--cyan)' }}>
          {s.reloading ? 'RELOADING…' : `AMMO ${s.ammo} / ${s.reserve}`}
        </div>
      </div>

      <div className="hud-card hud-tc">
        <div className="tabular" style={{ fontSize: 10, fontWeight: 800, letterSpacing: 0.9, color: 'var(--gold)' }}>
          GOAL · {s.kills}/{target} KILLS
        </div>
        <div className={`hud-timer${remaining <= 10 ? ' danger' : ''}`}>{clock(remaining)}</div>
        <div className="goal-track">
          <div className="goal-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="hud-card hud-tr">
        <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 1, color: 'var(--text-muted)' }}>SCORE</div>
        <div className="tabular" style={{ fontSize: 21, fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--text-main)' }}>{score}</div>
        <div className="tabular" style={{ fontSize: 11, fontWeight: 800, color: 'var(--green)' }}>KILLS: {s.kills} / {target}</div>
      </div>

      <div className="hud-card hud-bl">
        <div className={`weapon-pill${s.weapon !== 'pistol' ? ' active' : ''}`} onClick={() => onWeapon?.('shotgun')}>
          <span className="weapon-key">1</span>
          <span>SHOTGUN</span>
        </div>
        <div className={`weapon-pill${s.weapon === 'pistol' ? ' active' : ''}`} onClick={() => onWeapon?.('pistol')}>
          <span className="weapon-key">2</span>
          <span>PISTOL</span>
        </div>
      </div>

      <div className="hud-card hud-br">
        <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 0.9, color: s.online ? 'var(--red)' : 'var(--text-muted)' }}>
          AI ADAPTATION · {s.online ? 'FLANKING LEFT' : 'OFFLINE'}
        </div>
        <div className="prog-track" style={{ height: 8, margin: '6px 0' }}>
          <div className="prog-fill" style={{ width: s.online ? '72%' : '15%', background: s.online ? 'linear-gradient(90deg, #f43f5e, #fb7185)' : '#475569' }} />
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-sub)' }}>
          {s.online ? 'Zombies noticed you kite right.' : 'Start backend to enable learning.'}
        </div>
      </div>
    </>
  );
}
