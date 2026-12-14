export const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function HUD({ s, onWeapon }) {
  const segs = Math.ceil((s.hp / 100) * 5);
  const score = String(s.kills * 145).padStart(6, '0').replace(/(\d{3})(\d{3})/, '$1,$2');
  return (
    <>
      <div className="hud-card hud-tl">
        <div style={{ fontSize: 11, fontWeight: 800 }}>HEALTH</div>
        <div className="hp-segs">
          {[1, 2, 3, 4, 5].map((i) => <div key={i} className={`hp-seg${i <= segs ? ' on' : ''}`} />)}
        </div>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#167c94' }}>
          {s.reloading ? 'RELOADING…' : `AMMO ${s.ammo}/${s.reserve}`}
        </div>
      </div>

      <div className="hud-card hud-tc">
        <div style={{ fontSize: 11, fontWeight: 800, color: '#9c6b08' }}>WAVE {s.wave}</div>
        <div style={{ fontSize: 22, fontWeight: 900 }}>{clock(s.seconds)}</div>
      </div>

      <div className="hud-card hud-tr">
        <div style={{ fontSize: 11, fontWeight: 800 }}>SCORE</div>
        <div style={{ fontSize: 20, fontWeight: 900 }}>{score}</div>
        <div style={{ fontSize: 11, fontWeight: 800, color: '#568e29' }}>KILLS: {s.kills}</div>
      </div>

      <div className="hud-card hud-bl" style={{ cursor: 'pointer' }}>
        <span onClick={() => onWeapon?.('shotgun')} style={{ background: s.weapon !== 'pistol' ? '#167c94' : '#dfd8c8', color: s.weapon !== 'pistol' ? '#fff' : '#1d222b', padding: '3px 7px' }}>1</span>
        <span onClick={() => onWeapon?.('shotgun')} style={{ color: s.weapon !== 'pistol' ? '#1d222b' : '#6b7280' }}>SHOTGUN</span>
        <span onClick={() => onWeapon?.('pistol')} style={{ background: s.weapon === 'pistol' ? '#167c94' : '#dfd8c8', color: s.weapon === 'pistol' ? '#fff' : '#1d222b', padding: '3px 7px' }}>2</span>
        <span onClick={() => onWeapon?.('pistol')} style={{ color: s.weapon === 'pistol' ? '#1d222b' : '#6b7280' }}>PISTOL</span>
      </div>

      <div className="hud-card hud-br">
        <div style={{ fontSize: 11, fontWeight: 800, color: '#d12936' }}>
          AI ADAPTATION · {s.online ? 'FLANKING LEFT' : 'OFFLINE'}
        </div>
        <div className="prog-track" style={{ height: 10, margin: '6px 0' }}>
          <div className="prog-fill" style={{ width: s.online ? '72%' : '15%', background: '#d12936' }} />
        </div>
        <div style={{ fontSize: 12, color: '#242c3c' }}>
          {s.online ? 'Zombies noticed you kite right.' : 'Start backend to enable learning.'}
        </div>
      </div>
    </>
  );
}
