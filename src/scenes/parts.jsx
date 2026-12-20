import React from 'react';

// 場景共用零件：全部以 1280×720 的 SVG 座標繪製。
// 會動的元素一律包在「沒有 transform 屬性」的 <g> 裡，避免 CSS 動畫覆蓋定位。

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 裝飾用書法字：不經過自動翻譯（英文模式下仍顯示原本的春聯字）
export const Glyph = ({ ch, ...p }) => <text {...p} dangerouslySetInnerHTML={{ __html: ch }} />;

const anim = (delay, dur) => ({ animationDelay: `${delay}s`, ...(dur ? { animationDuration: `${dur}s` } : {}) });

export function Defs({ id }) {
  return (
    <defs>
      <radialGradient id={`${id}-glow`}><stop offset="0" stopColor="#ffc46b" stopOpacity=".75" /><stop offset=".45" stopColor="#ff9a3c" stopOpacity=".22" /><stop offset="1" stopColor="#ff8a2a" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}-glowRed`}><stop offset="0" stopColor="#ff6a4a" stopOpacity=".6" /><stop offset="1" stopColor="#ff3a2a" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}-glowPale`}><stop offset="0" stopColor="#fff6d8" stopOpacity=".7" /><stop offset=".5" stopColor="#ffe9b0" stopOpacity=".15" /><stop offset="1" stopColor="#ffe9b0" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}-glowGreen`}><stop offset="0" stopColor="#9fe0c0" stopOpacity=".45" /><stop offset="1" stopColor="#5fb090" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}-lan`} cx=".4" cy=".35"><stop offset="0" stopColor="#ffb070" /><stop offset=".55" stopColor="#d8432c" /><stop offset="1" stopColor="#7d1d14" /></radialGradient>
      <linearGradient id={`${id}-fire`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#fff1b0" /><stop offset=".35" stopColor="#ffb13b" /><stop offset=".75" stopColor="#e2481f" /><stop offset="1" stopColor="#8a1f10" stopOpacity="0" /></linearGradient>
      <filter id={`${id}-blur`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
      <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" /></filter>
    </defs>
  );
}

export function Sky({ id, stops }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          {stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill={`url(#${id}-sky)`} />
    </>
  );
}

export function Stars({ seed = 1, n = 60, maxY = 360, minX = 0 }) {
  const r = rng(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = minX + r() * (1280 - minX); const y = r() * maxY; const s = r() * 1.4 + .4;
        return <circle key={i} className="sc-twinkle" style={anim(-r() * 4, 2.5 + r() * 3)} cx={x} cy={y} r={s} fill="#fff4dc" opacity={.35 + r() * .5} />;
      })}
    </g>
  );
}

export function Moon({ id, x, y, r = 60, color = '#f7e9c0', halo = 3.2 }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * halo} fill={`url(#${id}-glowPale)`} />
      <circle cx={x} cy={y} r={r} fill={color} />
      <circle cx={x - r * .3} cy={y - r * .2} r={r * .16} fill="#000" opacity=".06" />
      <circle cx={x + r * .25} cy={y + r * .3} r={r * .22} fill="#000" opacity=".05" />
      <circle cx={x + r * .35} cy={y - r * .35} r={r * .1} fill="#000" opacity=".05" />
    </g>
  );
}

// 平滑或尖銳的山稜
export function Ridge({ seed, base, amp, fill, step = 80, sharp = false, opacity = 1, x0 = -40, x1 = 1320, bottom = 720 }) {
  const r = rng(seed);
  const pts = [];
  for (let x = x0; x <= x1 + step; x += step) pts.push([x, base - r() * amp]);
  let d = `M${x0} ${bottom} L${pts[0][0]} ${pts[0][1]}`;
  if (sharp) pts.slice(1).forEach(([x, y]) => { d += ` L${x} ${y}`; });
  else for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i]; const [bx, by] = pts[i + 1];
    d += ` Q${ax} ${ay} ${(ax + bx) / 2} ${(ay + by) / 2}`;
  }
  d += ` L${x1 + step} ${bottom} Z`;
  return <path d={d} fill={fill} opacity={opacity} />;
}

export function Water({ y, top = '#1b2a3d', bottom = '#0a111c', seed = 3, lines = 7, color = '#9fc3e0' }) {
  const r = rng(seed);
  return (
    <g>
      <defs>
        <linearGradient id={`water-${seed}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient>
      </defs>
      <rect x="0" y={y} width="1280" height={720 - y} fill={`url(#water-${seed})`} />
      {Array.from({ length: lines }, (_, i) => {
        const yy = y + 12 + i * ((720 - y) / lines); const x = r() * 1000 - 100; const w = 120 + r() * 260;
        return <g key={i} className="sc-wave" style={anim(-r() * 6, 5 + r() * 4)}><path d={`M${x} ${yy} q${w / 4} -4 ${w / 2} 0 t${w / 2} 0`} stroke={color} strokeWidth="1.6" fill="none" opacity={.15 + r() * .2} /></g>;
      })}
    </g>
  );
}

export function Glow({ id, x, y, r = 80, kind = 'glow', opacity = 1 }) {
  return <circle cx={x} cy={y} r={r} fill={`url(#${id}-${kind})`} opacity={opacity} />;
}

export function Lantern({ id, x, y, s = 1, color, delay = 0, cord = 26, glow = true }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="sc-sway" style={anim(-delay, 3.5 + (delay % 2))}>
        <line x1="0" y1={-cord - 24} x2="0" y2="-24" stroke="#2a1a12" strokeWidth="2" />
        {glow && <circle r="70" fill={`url(#${id}-glow)`} className="sc-flicker" style={anim(-delay * 1.3)} />}
        <rect x="-11" y="-30" width="22" height="7" rx="2" fill="#d6a94d" />
        <ellipse rx="25" ry="24" fill={color || `url(#${id}-lan)`} />
        <path d="M-12 -22 Q-20 0 -12 22 M0 -24 V24 M12 -22 Q20 0 12 22" stroke="#7b1d12" strokeWidth="1.5" fill="none" opacity=".55" />
        <rect x="-11" y="22" width="22" height="7" rx="2" fill="#d6a94d" />
        <path d="M-6 29 L-8 46 M0 29 V48 M6 29 L8 46" stroke="#e0b04f" strokeWidth="2" />
      </g>
    </g>
  );
}

export function LanternString({ id, x1, y1, x2, y2, n, sag = 40, s = .8, colors, seed = 1 }) {
  const r = rng(seed);
  const cx = (x1 + x2) / 2; const cy = Math.max(y1, y2) + sag;
  const at = (t) => [(1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t * t * x2, (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t * t * y2];
  return (
    <g>
      <path d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`} stroke="#1a100b" strokeWidth="2" fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = at((i + .5) / n);
        return <Lantern key={i} id={id} x={x} y={y + 32 * s} s={s} cord={8} delay={r() * 4} color={colors ? colors[i % colors.length] : undefined} />;
      })}
    </g>
  );
}

export function SkyLantern({ id, x, y, s = 1, dur = 30, delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="sc-rise" style={anim(-delay, dur)}>
        <circle r="46" cy="-8" fill={`url(#${id}-glow)`} />
        <path d="M-15 -30 L15 -30 L19 12 Q0 18 -19 12 Z" fill="#ffd690" />
        <path d="M-15 -30 L15 -30 L19 12 Q0 18 -19 12 Z" fill="#ff9e45" opacity=".35" />
        <path d="M-7 -28 L-9 12 M7 -28 L9 12" stroke="#c9782f" strokeWidth="1" opacity=".5" />
        <ellipse cy="12" rx="12" ry="3" fill="#fff3c4" />
      </g>
    </g>
  );
}

export function Smoke({ id, x, y, w = 160, h = 60, opacity = .35, color = '#d8cfc4', delay = 0 }) {
  return (
    <g className="sc-drift" style={anim(-delay, 14 + (delay % 5))}>
      <ellipse cx={x} cy={y} rx={w} ry={h} fill={color} opacity={opacity} filter={`url(#${id}-blur)`} />
    </g>
  );
}

export function Sparks({ x, y, n = 14, r: radius = 60, seed = 1, color = '#ffd27a', width = 2 }) {
  const r = rng(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = r() * Math.PI * 2; const d0 = radius * (.2 + r() * .3); const d1 = radius * (.6 + r() * .5);
        return <line key={i} className="sc-spark" style={anim(-r() * 1.6, 1.2 + r() * 1.2)} x1={x + Math.cos(a) * d0} y1={y + Math.sin(a) * d0} x2={x + Math.cos(a) * d1} y2={y + Math.sin(a) * d1} stroke={color} strokeWidth={width} strokeLinecap="round" />;
      })}
    </g>
  );
}

export function Firework({ x, y, r = 70, color = '#ffcf6a', seed = 1, n = 22 }) {
  const rr = rng(seed);
  return (
    <g className="sc-burst" style={anim(-rr() * 4, 3.4 + rr() * 1.5)}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        return <line key={i} x1={x + Math.cos(a) * r * .25} y1={y + Math.sin(a) * r * .25} x2={x + Math.cos(a) * r} y2={y + Math.sin(a) * r} stroke={color} strokeWidth="2" strokeLinecap="round" />;
      })}
      <circle cx={x} cy={y} r={r * .12} fill={color} />
    </g>
  );
}

export function Rain({ seed = 9, n = 90, color = '#b8c7d6' }) {
  const r = rng(seed);
  return (
    <g className="sc-rain">
      {Array.from({ length: n }, (_, i) => {
        const x = r() * 1400 - 60; const y = r() * 760 - 40;
        return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 26} stroke={color} strokeWidth="1.2" opacity={.18 + r() * .25} />;
      })}
    </g>
  );
}

export function Flame({ id, x, y, w = 40, h = 90, delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="sc-flame" style={anim(-delay, .9 + (delay % .6))}>
        <path d={`M${-w / 2} 0 Q${-w / 2} ${-h * .5} 0 ${-h} Q${w / 2} ${-h * .5} ${w / 2} 0 Z`} fill={`url(#${id}-fire)`} />
        <path d={`M${-w / 5} 0 Q${-w / 5} ${-h * .3} 0 ${-h * .5} Q${w / 5} ${-h * .3} ${w / 5} 0 Z`} fill="#fff4c2" opacity=".8" />
      </g>
    </g>
  );
}

// 人物剪影：腳底在 (x, y)
export function Person({ x, y, s = 1, pose = 'stand', fill = '#0b0806', flip = false }) {
  const arms = {
    stand: 'M-9 -48 L-13 -24 M9 -48 L13 -24',
    walk: 'M-9 -48 L-16 -28 M9 -48 L15 -30',
    up: 'M-9 -48 L-20 -74 M9 -48 L20 -74',
    carry: 'M-9 -48 L-10 -78 M9 -48 L10 -78',
    wide: 'M-9 -48 L-26 -40 M9 -48 L26 -40',
    bow: 'M-9 -48 L-30 -56 M9 -48 L16 -56',
    hands: 'M-9 -48 L-24 -30 M9 -48 L24 -30',
    shoulder: 'M-9 -48 L-13 -60 M9 -48 L14 -26',
  }[pose] || '';
  const legs = pose === 'walk' ? 'M-4 -18 L-12 0 M4 -18 L10 0' : 'M-4 -18 L-6 0 M4 -18 L6 0';
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} fill={fill} stroke={fill}>
      <circle cy="-64" r="8.5" stroke="none" />
      <path d="M-10 -52 Q0 -56 10 -52 L11 -18 L-11 -18 Z" stroke="none" />
      <path d={arms} strokeWidth="5.5" strokeLinecap="round" fill="none" />
      <path d={legs} strokeWidth="6.5" strokeLinecap="round" fill="none" />
      {pose === 'bow' && <path d="M-32 -82 Q-48 -56 -32 -30" strokeWidth="2.5" fill="none" />}
      {pose === 'bow' && <line x1="-32" y1="-82" x2="-32" y2="-30" strokeWidth="1" opacity=".7" />}
    </g>
  );
}

export function Crowd({ x1, x2, y, n, seed = 5, s = 1, fill = '#0a0705', poses }) {
  const r = rng(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = x1 + (x2 - x1) * (i / Math.max(1, n - 1)) + (r() - .5) * 16;
        const pose = poses ? poses[Math.floor(r() * poses.length)] : 'stand';
        return <Person key={i} x={x} y={y + r() * 10} s={s * (.85 + r() * .3)} pose={pose} fill={fill} flip={r() > .5} />;
      })}
    </g>
  );
}

// 燕尾脊廟宇（寬 400 的區域座標）
export function Temple({ x, y, s = 1, roof = '#1a0d09', wall = '#2b130d', glowId, doors = true }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="20" y="80" width="360" height="130" fill={wall} />
      {[40, 110, 290, 360].map((px) => <rect key={px} x={px - 8} y="84" width="16" height="126" fill="#5a1d12" />)}
      {doors && <><rect x="150" y="110" width="100" height="100" fill="#7d2416" /><line x1="200" y1="110" x2="200" y2="210" stroke="#3a0f08" strokeWidth="3" />
        {[0, 1, 2, 3].map((i) => <g key={i}><circle cx={170} cy={125 + i * 22} r="3" fill="#d6a94d" /><circle cx={230} cy={125 + i * 22} r="3" fill="#d6a94d" /></g>)}</>}
      <path d="M30 -30 Q50 0 70 2 L330 2 Q350 0 370 -30 L362 12 L348 14 Q380 60 425 64 L410 84 L-10 84 L-25 64 Q20 60 52 14 L38 12 Z" fill={roof} />
      <path d="M150 -4 Q170 -22 186 -10 M250 -4 Q230 -22 214 -10" stroke={roof} strokeWidth="6" fill="none" />
      <circle cx="200" cy="-12" r="8" fill="#c9a24a" />
      {glowId && <><circle cx="80" cy="120" r="60" fill={`url(#${glowId}-glow)`} /><circle cx="320" cy="120" r="60" fill={`url(#${glowId}-glow)`} /></>}
    </g>
  );
}

// 三合院屋頂與牆（寬 400）
export function Farmhouse({ x, y, s = 1, fill = '#160d09', windowGlow = true }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-20 70 Q100 40 200 30 Q300 40 420 70 L420 80 L-20 80 Z" fill={fill} />
      <path d="M-26 72 L-34 60 M426 72 L434 60" stroke={fill} strokeWidth="6" strokeLinecap="round" />
      <rect x="0" y="78" width="400" height="120" fill="#24150e" />
      <rect x="0" y="78" width="400" height="10" fill="#120a07" />
      {windowGlow && <>
        <rect x="40" y="110" width="70" height="56" fill="#f2b45f" /><path d="M75 110 V166 M40 138 H110" stroke="#5a2c14" strokeWidth="4" />
        <rect x="290" y="110" width="70" height="56" fill="#f2b45f" /><path d="M325 110 V166 M290 138 H360" stroke="#5a2c14" strokeWidth="4" />
      </>}
      <rect x="160" y="100" width="80" height="98" fill="#e9a04c" />
    </g>
  );
}

export function Steam({ x, y, n = 3, h = 70 }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} className="sc-steam" style={anim(-i * 1.1, 3.4)}>
          <path d={`M${x + (i - (n - 1) / 2) * 16} ${y} q-10 ${-h / 4} 0 ${-h / 2} t0 ${-h / 2}`} stroke="#f5eee0" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".35" />
        </g>
      ))}
    </g>
  );
}

export function Zongzi({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -26 L24 16 L-24 16 Z" fill="#4f7a3a" stroke="#2c4a20" strokeWidth="2" strokeLinejoin="round" />
      <path d="M-14 -2 L14 -2 M-19 8 L19 8" stroke="#c9b27a" strokeWidth="2.5" />
      <path d="M-10 -10 L6 16" stroke="#3a5e2a" strokeWidth="1.5" />
    </g>
  );
}

export function Mooncake({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse rx="30" ry="12" cy="8" fill="#8a5424" />
      <ellipse rx="30" ry="12" fill="#c9883f" />
      <ellipse rx="20" ry="7" fill="none" stroke="#8a5424" strokeWidth="2" />
      <path d="M-8 0 H8 M0 -4 V4" stroke="#8a5424" strokeWidth="2" />
    </g>
  );
}

export function Bowl({ x, y, s = 1, balls = ['#fff8ee', '#e86a6a', '#fff8ee', '#f29a9a', '#fff8ee'] }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse rx="60" ry="14" fill="#efe3c8" />
      <ellipse rx="54" ry="10" fill="#d9c59a" />
      {balls.map((c, i) => <circle key={i} cx={-30 + i * 15} cy={-2 + (i % 2) * 4} r="8" fill={c} />)}
      <path d="M-60 0 Q-56 48 0 50 Q56 48 60 0" fill="#f1e8d6" />
      <path d="M-52 18 Q0 30 52 18" stroke="#2f6e9e" strokeWidth="3" fill="none" />
      <ellipse cy="50" rx="24" ry="5" fill="#c9bb9c" />
    </g>
  );
}

export function Fish({ x, y, s = 1, fill = '#d2643c' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-40 0 Q-10 -22 26 0 Q-10 22 -40 0 Z" fill={fill} />
      <path d="M24 0 L46 -16 L42 0 L46 16 Z" fill={fill} />
      <circle cx="-26" cy="-3" r="2.5" fill="#1a0d08" />
      <path d="M-8 -12 Q-2 0 -8 12" stroke="#8a3218" strokeWidth="1.5" fill="none" />
    </g>
  );
}

export function FlyingFish({ x, y, s = 1, delay = 0, fill = '#bcd6ea' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="sc-leap" style={anim(-delay, 4.5)}>
        <path d="M-30 0 Q0 -8 26 0 Q0 7 -30 0 Z" fill={fill} />
        <path d="M-4 -2 L18 -22 L10 -2 Z M-4 2 L16 18 L8 2 Z" fill={fill} opacity=".85" />
        <path d="M-30 0 L-42 -9 L-38 0 L-44 8 Z" fill={fill} />
      </g>
    </g>
  );
}
