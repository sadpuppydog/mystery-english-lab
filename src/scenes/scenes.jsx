import React from 'react';
import {
  rng, Glyph, Defs, Sky, Stars, Moon, Ridge, Water, Glow, Lantern, LanternString, SkyLantern, Smoke, Sparks, Firework,
  Rain, Flame, Person, Crowd, Temple, Farmhouse, Steam, Zongzi, Mooncake, Bowl, Fish, FlyingFish,
} from './parts.jsx';

// 每個節慶主題一張夜景插畫。題目作答區在畫面左側，主體一律畫在右半邊（x ≈ 760–1260）。
const NIGHT = [[0, '#070912'], [.55, '#1a1426'], [1, '#3a2018']];
const RED_NIGHT = [[0, '#0b0710'], [.6, '#2a1218'], [1, '#5a2414']];
const DAWN = [[0, '#141a33'], [.5, '#4a3150'], [.8, '#c0644a'], [1, '#f2a65e']];

// ---------- 密室：作答前的英語實驗室 ----------
export function LabScene({ id = 'lab' }) {
  const r = rng(42);
  return (
    <>
      <Defs id={id} />
      <rect width="1280" height="720" fill="#0d0b0c" />
      {/* 大窗：窗外是下雨的校園夜色 */}
      <rect x="740" y="60" width="480" height="420" fill="#121a26" />
      <Ridge seed={7} base={400} amp={60} fill="#0b1018" x0={740} x1={1220} bottom={480} step={60} sharp />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={770 + i * 90} y={330 + (i % 2) * 20} width="54" height="150" fill="#0a0e14" />)}
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={784 + i * 72} y={360 + (i % 3) * 22} width="8" height="10" fill="#f0c060" opacity={i % 2 ? .25 : .6} />)}
      <g clipPath={`url(#${id}-win)`}><Rain seed={11} n={70} /></g>
      <defs><clipPath id={`${id}-win`}><rect x="740" y="60" width="480" height="420" /></clipPath></defs>
      <path d="M740 60 H1220 V480 H740 Z M980 60 V480 M740 270 H1220" stroke="#1c1612" strokeWidth="14" fill="none" />
      <rect x="726" y="476" width="508" height="18" fill="#1c1612" />
      {/* 書架與展覽海報 */}
      <rect x="0" y="120" width="230" height="600" fill="#140f0c" />
      {[0, 1, 2, 3, 4].map((row) => <g key={row}>
        <rect x="0" y={170 + row * 110} width="230" height="8" fill="#22180f" />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={8 + i * 24} y={170 + row * 110 - 40 - r() * 30} width={16 + r() * 4} height={44 + r() * 26} fill={['#2e1f17', '#3a1c16', '#1f2420', '#2a2418'][i % 4]} />)}
      </g>)}
      <g transform="translate(470 120) rotate(-3)">
        <rect width="170" height="230" fill="#3a1712" />
        <rect x="10" y="10" width="150" height="210" fill="none" stroke="#b9873e" strokeWidth="2" />
        <Lantern id={id} x={85} y={100} s={1.1} cord={14} glow={false} />
        <Glyph ch="EXPO" x="85" y="196" textAnchor="middle" fill="#d6a94d" fontSize="20" letterSpacing="6" fontFamily="Georgia, serif" />
      </g>
      {/* 吊燈與桌面 */}
      <line x1="560" y1="0" x2="560" y2="120" stroke="#1d1712" strokeWidth="3" />
      <g className="sc-lamp"><circle cx="560" cy="150" r="230" fill={`url(#${id}-glow)`} opacity=".55" /></g>
      <path d="M528 120 H592 L604 150 H516 Z" fill="#2a2119" />
      <rect x="250" y="560" width="1030" height="30" fill="#1f1610" />
      <rect x="250" y="590" width="1030" height="130" fill="#140e0a" />
      <rect x="880" y="470" width="150" height="92" rx="4" fill="#0f1418" />
      <rect x="888" y="478" width="134" height="72" fill="#203a4a" className="sc-flicker" style={{ animationDuration: '6s' }} />
      <path d="M940 562 L930 560 H980 L970 562" fill="#0f1418" />
      {/* 封鎖線 */}
      <g transform="translate(600 700) rotate(-9)">
        <rect x="-40" y="-18" width="900" height="34" fill="#d9b23a" />
        {[0, 1, 2, 3].map((i) => <Glyph key={i} ch="KEEP OUT · 禁止進入" x={i * 220} y="6" fill="#1a1208" fontSize="15" fontWeight="700" letterSpacing="2" fontFamily="system-ui, sans-serif" />)}
      </g>
    </>
  );
}

// ---------- 22 個節慶場景 ----------
function F1({ id }) { // 除夕團圓
  return (<>
    <Defs id={id} /><Sky id={id} stops={RED_NIGHT} /><Stars seed={101} n={40} maxY={260} />
    <Firework x={900} y={130} r={70} color="#ffcf6a" seed={3} /><Firework x={1150} y={90} r={55} color="#ff7a5a" seed={8} /><Firework x={1040} y={210} r={40} color="#ffe9a8" seed={12} />
    <Ridge seed={102} base={500} amp={40} fill="#160b0b" />
    <Farmhouse x={760} y={330} s={1.15} />
    <Lantern id={id} x={830} y={400} s={.9} delay={1} /><Lantern id={id} x={1160} y={400} s={.9} delay={2.2} />
    {/* 窗內圍爐 */}
    <g transform="translate(1004 520)">
      <ellipse rx="44" ry="10" fill="#7d3416" /><Steam x={0} y={-12} n={3} h={60} />
      {[-34, -12, 12, 34].map((dx) => <circle key={dx} cx={dx} cy={-34} r="9" fill="#5a2810" />)}
    </g>
    <path d="M760 680 h520" stroke="#2a120b" strokeWidth="80" />
  </>);
}

function F2({ id }) { // 春節習俗
  return (<>
    <Defs id={id} /><Sky id={id} stops={RED_NIGHT} />
    <rect x="740" y="90" width="540" height="630" fill="#2a120c" />
    <rect x="800" y="130" width="420" height="590" fill="#160806" />
    {/* 兩扇紅門 */}
    {[0, 1].map((i) => <g key={i} transform={`translate(${860 + i * 152} 190)`}>
      <rect width="148" height="530" fill="#8f2618" /><rect x="10" y="12" width="128" height="506" fill="none" stroke="#5a140b" strokeWidth="4" />
      {Array.from({ length: 5 }, (_, row) => Array.from({ length: 3 }, (_, col) => <circle key={`${row}-${col}`} cx={34 + col * 40} cy={120 + row * 70} r="6" fill="#d9ab4f" />))}
    </g>)}
    {/* 倒福 */}
    <g transform="translate(1010 330) rotate(45)"><rect x="-58" y="-58" width="116" height="116" fill="#c8301f" stroke="#e8c15e" strokeWidth="3" /></g>
    <Glyph ch="福" x="1010" y="362" textAnchor="middle" transform="rotate(180 1010 330)" fontSize="80" fill="#1a0d08" fontFamily="'Noto Serif TC', serif" fontWeight="900" />
    {/* 春聯 */}
    <rect x="812" y="200" width="40" height="420" fill="#c8301f" /><rect x="1168" y="200" width="40" height="420" fill="#c8301f" />
    <rect x="900" y="140" width="220" height="40" fill="#c8301f" />
    {['春', '滿', '乾', '坤', '福', '滿', '門'].map((c, i) => <Glyph key={i} ch={c} x="832" y={244 + i * 56} textAnchor="middle" fontSize="30" fill="#1a0d08" fontFamily="'Noto Serif TC', serif" fontWeight="900" />)}
    {['天', '增', '歲', '月', '人', '增', '壽'].map((c, i) => <Glyph key={i} ch={c} x="1188" y={244 + i * 56} textAnchor="middle" fontSize="30" fill="#1a0d08" fontFamily="'Noto Serif TC', serif" fontWeight="900" />)}
    <Glyph ch="四季平安" x="1010" y="171" textAnchor="middle" fontSize="28" letterSpacing="10" fill="#1a0d08" fontFamily="'Noto Serif TC', serif" fontWeight="900" />
    <Lantern id={id} x={790} y={110} s={1.1} delay={.5} /><Lantern id={id} x={1236} y={110} s={1.1} delay={1.6} />
    {/* 鞭炮串 */}
    <g><line x1="760" y1="200" x2="760" y2="460" stroke="#3a1a10" strokeWidth="2" />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i % 2 ? 761 : 748} y={210 + i * 20} width="12" height="18" rx="2" fill="#d23a25" />)}
      <Sparks x={760} y={470} n={10} r={30} seed={21} /></g>
  </>);
}

function F3({ id }) { // 年節食物的祝福
  return (<>
    <Defs id={id} /><Sky id={id} stops={[[0, '#0e0a0a'], [1, '#2a1610']]} />
    <rect x="740" y="80" width="300" height="230" fill="#0b0f18" stroke="#2a1a10" strokeWidth="12" /><Firework x={890} y={180} r={50} seed={5} color="#ffd9a0" />
    <Lantern id={id} x={1150} y={120} s={1.2} delay={.8} />
    <Glow id={id} x={1000} y={520} r={360} opacity=".6" />
    <ellipse cx="1010" cy="560" rx="300" ry="90" fill="#9c2a1a" /><ellipse cx="1010" cy="552" rx="300" ry="90" fill="#b8341f" />
    <path d="M710 560 Q1010 700 1310 560 V720 H710 Z" fill="#7a1f13" />
    {/* 魚 */}
    <ellipse cx="900" cy="540" rx="90" ry="26" fill="#f1e8d6" /><Fish x={900} y={534} s={1.3} />
    {/* 年糕 */}
    <ellipse cx="1080" cy="560" rx="70" ry="20" fill="#f1e8d6" />
    <rect x="1040" y="500" width="80" height="54" rx="10" fill="#8a4a1c" /><ellipse cx="1080" cy="500" rx="40" ry="12" fill="#a65e26" /><circle cx="1080" cy="496" r="7" fill="#c8301f" />
    {/* 菜頭粿 */}
    <ellipse cx="1000" cy="610" rx="76" ry="18" fill="#f1e8d6" />
    {[0, 1, 2].map((i) => <rect key={i} x={950 + i * 34} y={584 - (i % 2) * 6} width="30" height="22" rx="3" fill="#efe6cf" stroke="#c9bb9c" />)}
    <Steam x={1080} y={490} n={2} h={60} /><Steam x={900} y={520} n={2} h={50} />
  </>);
}

function F4({ id }) { // 元宵燈節
  const r = rng(404);
  return (<>
    <Defs id={id} /><Sky id={id} stops={NIGHT} /><Stars seed={401} n={50} />
    <Moon id={id} x={1140} y={120} r={56} />
    <LanternString id={id} x1={700} y1={70} x2={1290} y2={60} n={7} sag={70} s={.8} seed={2} colors={[undefined, '#e0a23a', undefined, '#d9572c']} />
    <LanternString id={id} x1={720} y1={210} x2={1290} y2={230} n={6} sag={50} s={.95} seed={4} />
    {/* 燈謎紙條 */}
    <path d="M760 330 Q1020 380 1280 330" stroke="#1a100b" strokeWidth="2" fill="none" />
    {Array.from({ length: 9 }, (_, i) => { const x = 790 + i * 54; const y = 342 + Math.sin(i / 8 * Math.PI) * 24; return (
      <g key={i} transform={`translate(${x} ${y})`}><g className="sc-sway" style={{ animationDelay: `${-r() * 3}s` }}>
        <rect x="-10" y="0" width="20" height="62" fill={i % 3 ? '#e6c56a' : '#e0583a'} /><Glyph ch="?" x="0" y="38" textAnchor="middle" fontSize="20" fill="#3a1a0a" fontWeight="700" fontFamily="Georgia, serif" />
      </g></g>); })}
    <Ridge seed={405} base={600} amp={20} fill="#0d0907" />
    <Crowd x1={760} x2={1260} y={690} n={10} s={1.4} seed={6} poses={['stand', 'walk', 'hands']} />
    <Lantern id={id} x={880} y={560} s={.6} cord={0} delay={1.1} /><Lantern id={id} x={1120} y={548} s={.6} cord={0} delay={2.4} />
  </>);
}

function Boat({ x, y, s = 1, color = '#c23a22', delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="sc-bob" style={{ animationDelay: `${-delay}s` }}>
        {Array.from({ length: 8 }, (_, i) => <g key={i}><circle cx={-150 + i * 38} cy={-26} r="7" fill="#0b0806" /><line x1={-150 + i * 38} y1={-20} x2={-166 + i * 38} y2={14} stroke="#0b0806" strokeWidth="3" /></g>)}
        <path d="M-200 -10 L190 -10 Q210 -12 220 -40 L236 -50 L232 -30 L250 -36 L230 -16 Q220 6 180 10 L-180 10 Q-200 4 -214 -24 L-200 -10 Z" fill={color} />
        <path d="M-196 -2 H186" stroke="#e8b84a" strokeWidth="4" />
        <circle cx="228" cy="-38" r="3" fill="#fff" /><path d="M-214 -24 L-236 -46 L-222 -18 Z" fill={color} />
        <circle cx="160" cy="-30" r="10" fill="#e8b84a" />
      </g>
    </g>
  );
}

function F5({ id }) { // 端午節
  return (<>
    <Defs id={id} /><Sky id={id} stops={[[0, '#10162a'], [.6, '#2c3048'], [1, '#c2704a']]} /><Stars seed={501} n={25} maxY={160} />
    <Ridge seed={502} base={380} amp={60} fill="#1b2230" /><Ridge seed={503} base={420} amp={30} fill="#141820" />
    <Water y={440} top="#2a3550" bottom="#0a0f1a" seed={504} lines={8} />
    <Boat x={1010} y={500} s={1} delay={0} /><Boat x={940} y={610} s={1.15} color="#2f6e5a" delay={1.2} />
    <Crowd x1={740} x2={1270} y={442} n={16} s={.5} seed={7} />
    {/* 粽子與艾草 */}
    <line x1="1180" y1="0" x2="1180" y2="80" stroke="#2c1a10" strokeWidth="2" />
    {[0, 1, 2].map((i) => <Zongzi key={i} x={1180 + (i - 1) * 34} y={100 + (i % 2) * 34} s={.9} />)}
    <g transform="translate(780 0)"><path d="M0 0 Q-6 80 10 160 M10 0 Q14 90 30 150 M-14 0 Q-30 70 -16 140" stroke="#3e6a2c" strokeWidth="5" fill="none" /><path d="M-20 0 H40" stroke="#c23a22" strokeWidth="8" /></g>
  </>);
}

function F6({ id }) { // 中秋團圓
  return (<>
    <Defs id={id} /><Sky id={id} stops={[[0, '#060914'], [.7, '#17203a'], [1, '#2a2430']]} /><Stars seed={601} n={40} maxY={300} />
    <Moon id={id} x={1030} y={210} r={130} color="#fbecc0" halo={2.4} />
    <path d="M1000 220 q8 -20 20 0 q-4 16 -20 0 M1050 180 q10 -8 14 6" stroke="#d9c08a" strokeWidth="4" fill="none" opacity=".5" />
    <Ridge seed={602} base={520} amp={40} fill="#0d1018" />
    {/* 頂樓陽台與家人 */}
    <rect x="740" y="560" width="540" height="160" fill="#0c0a0a" />
    <path d="M740 560 H1280" stroke="#2a221a" strokeWidth="6" />
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <line key={i} x1={760 + i * 60} y1="560" x2={760 + i * 60} y2="610" stroke="#2a221a" strokeWidth="4" />)}
    <Person x={860} y={560} s={1.3} pose="up" /><Person x={920} y={560} s={.9} pose="hands" /><Person x={1200} y={560} s={1.25} />
    {/* 烤肉 */}
    <rect x="1040" y="520" width="90" height="16" fill="#1a1412" /><line x1="1050" y1="536" x2="1046" y2="560" stroke="#1a1412" strokeWidth="4" /><line x1="1120" y1="536" x2="1124" y2="560" stroke="#1a1412" strokeWidth="4" />
    <Glow id={id} x={1085} y={518} r={60} kind="glowRed" /><Smoke id={id} x={1060} y={440} w={80} h={40} opacity={.3} />
    {/* 柚子與月餅 */}
    <circle cx="990" cy="540" r="20" fill="#c9d36a" /><path d="M990 520 l-4 -10 l10 4" stroke="#3a5e2a" strokeWidth="3" fill="#4f7a3a" />
    <Mooncake x={1180} y={548} s={.8} />
  </>);
}

function F7({ id }) { // 清明追思
  return (<>
    <Defs id={id} /><Sky id={id} stops={[[0, '#1e2428'], [.6, '#3a4440'], [1, '#55605a']]} />
    <Ridge seed={701} base={330} amp={70} fill="#2a3430" opacity=".9" />
    <Ridge seed={702} base={440} amp={50} fill="#1f2824" />
    {/* 墓碑 */}
    {[[820, 520, 1], [960, 500, .8], [1100, 540, 1.1], [1210, 505, .75]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-80 40 Q-80 -30 0 -36 Q80 -30 80 40 Z" fill="#3c4440" /><path d="M-50 40 Q-50 -10 0 -14 Q50 -10 50 40 Z" fill="#2c3330" />
        <rect x="-16" y="-34" width="32" height="56" rx="4" fill="#59615c" />
      </g>))}
    <Ridge seed={703} base={600} amp={20} fill="#131a17" />
    {/* 香 */}
    {[1090, 1100, 1110].map((x) => <g key={x}><line x1={x} y1="580" x2={x - 2} y2="540" stroke="#8a3a1c" strokeWidth="2" /><circle cx={x - 2} cy="539" r="2" fill="#ff7a3a" /></g>)}
    <Smoke id={id} x={1100} y={470} w={30} h={60} opacity={.35} />
    {/* 撐傘的人 */}
    <Person x={940} y={640} s={1.5} pose="walk" fill="#0d1210" />
    <path d="M880 520 Q940 470 1000 520 Z" fill="#0d1210" /><line x1="940" y1="520" x2="946" y2="560" stroke="#0d1210" strokeWidth="3" />
    {/* 柳枝 */}
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${1180 + i * 22} 0 Q${1170 + i * 22} 120 ${1190 + i * 20} ${200 + i * 30}`} stroke="#3e5a36" strokeWidth="2" fill="none" opacity=".8" />)}
    <Rain seed={704} n={120} color="#cfd8de" />
  </>);
}

function F8({ id }) { // 中元普度
  return (<>
    <Defs id={id} /><Sky id={id} stops={[[0, '#05080c'], [.6, '#0f1c20'], [1, '#1d2a28']]} /><Stars seed={801} n={30} maxY={260} />
    <Temple x={800} y={200} s={.95} roof="#0c0807" wall="#1c0e0a" glowId={id} />
    {/* 燈篙 */}
    <line x1="1220" y1="40" x2="1220" y2="440" stroke="#4a3a22" strokeWidth="6" />
    <path d="M1220 40 q-20 20 -14 50" stroke="#3e6a2c" strokeWidth="4" fill="none" />
    <Lantern id={id} x={1220} y={130} s={.8} cord={8} color="#f1e3b8" />
    <Water y={440} top="#10201f" bottom="#050909" seed={802} lines={6} color="#a8e0c8" />
    {/* 普度供桌 */}
    <rect x="760" y="420" width="300" height="14" fill="#5a1d12" /><rect x="770" y="434" width="10" height="40" fill="#3a120a" /><rect x="1040" y="434" width="10" height="40" fill="#3a120a" />
    {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><rect x={780 + i * 46} y={396} width="30" height="24" fill={['#c8301f', '#d9ab4f', '#e8e0c8'][i % 3]} /><circle cx={795 + i * 46} cy={388} r="10" fill={['#e8a040', '#d33', '#9c3'][i % 3]} /></g>)}
    {/* 水燈 */}
    {[[880, 560], [1010, 620], [1140, 545], [1230, 650], [800, 650]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y})`}><g className="sc-bob" style={{ animationDelay: `${-i * .7}s` }}>
        <Glow id={id} x={0} y={-10} r={70} />
        <rect x="-22" y="-26" width="44" height="26" fill="#f3d88a" /><path d="M-28 -26 L0 -46 L28 -26 Z" fill="#c8301f" />
        <rect x="-26" y="0" width="52" height="6" fill="#5a3a1a" />
      </g></g>))}
    <Glow id={id} x={1000} y={500} r={300} kind="glowGreen" opacity=".5" />
  </>);
}

function F9({ id }) { // 重陽敬老
  return (<>
    <Defs id={id} /><Sky id={id} stops={[[0, '#151a33'], [.55, '#6a3d4a'], [.85, '#d0784a'], [1, '#f0b060']]} />
    <Ridge seed={901} base={330} amp={110} fill="#3a2a38" sharp step={110} />
    <Ridge seed={902} base={420} amp={90} fill="#24182a" sharp step={90} />
    {/* 山頂涼亭 */}
    <g transform="translate(1110 250)"><path d="M-60 0 Q0 -44 60 0 Z" fill="#160e14" /><path d="M-70 4 L-60 0 M70 4 L60 0" stroke="#160e14" strokeWidth="5" />
      <rect x="-46" y="0" width="6" height="46" fill="#160e14" /><rect x="40" y="0" width="6" height="46" fill="#160e14" /></g>
    <path d="M1010 500 Q1060 420 1090 330 T1110 296" stroke="#5a3a40" strokeWidth="5" strokeDasharray="10 9" fill="none" opacity=".8" />
    <path d="M740 720 L740 520 Q900 470 1010 500 Q1100 520 1280 470 V720 Z" fill="#130c11" />
    {/* 長者與孩子登高 */}
    <g><Person x={960} y={520} s={1.3} pose="walk" fill="#0a0609" /><line x1="944" y1="490" x2="934" y2="520" stroke="#0a0609" strokeWidth="3" /></g>
    <Person x={1010} y={510} s={1} pose="hands" fill="#0a0609" />
    {/* 菊花 */}
    {Array.from({ length: 14 }, (_, i) => { const r = rng(910 + i); const x = 760 + i * 38; const y = 640 + r() * 50; return (
      <g key={i} transform={`translate(${x} ${y})`}><line y2="60" stroke="#3a5a2a" strokeWidth="3" />
        {Array.from({ length: 12 }, (_, k) => <ellipse key={k} rx="3.5" ry="13" fill={i % 3 ? '#f0c040' : '#f4e2a0'} transform={`rotate(${k * 30}) translate(0 -10)`} />)}
        <circle r="5" fill="#c8801a" /></g>); })}
  </>);
}

function F10({ id }) { // 冬至吃湯圓
  return (<>
    <Defs id={id} /><rect width="1280" height="720" fill="#1a120d" />
    {/* 結霜的窗 */}
    <rect x="780" y="70" width="380" height="290" fill="#14233a" />
    <Stars seed={1001} n={20} maxY={280} minX={790} />
    {Array.from({ length: 40 }, (_, i) => { const r = rng(1010 + i); return <circle key={i} cx={790 + r() * 360} cy={80 + r() * 270} r={1 + r() * 2.5} fill="#e9f2ff" opacity={.3 + r() * .5} className="sc-snow" style={{ animationDelay: `${-r() * 8}s` }} />; })}
    <path d="M780 330 Q860 300 900 360 M1160 300 Q1100 320 1080 360" stroke="#dfe8f2" strokeWidth="18" opacity=".25" fill="none" />
    <path d="M780 70 H1160 V360 H780 Z M970 70 V360 M780 215 H1160" stroke="#3a2618" strokeWidth="12" fill="none" />
    <Glow id={id} x={1000} y={540} r={380} opacity=".7" />
    <rect x="720" y="520" width="560" height="200" fill="#5a3218" /><rect x="720" y="520" width="560" height="14" fill="#7a4520" />
    <Bowl x={990} y={500} s={1.6} /><Steam x={990} y={470} n={3} h={90} />
    <Bowl x={1180} y={540} s={.9} balls={['#fff8ee', '#e86a6a', '#fff8ee']} />
    <g transform="translate(860 520)"><rect x="-30" y="-6" width="60" height="6" fill="#d8c8a0" transform="rotate(-12)" /></g>
  </>);
}

function F11({ id }) { // 節慶食物配對
  return (<>
    <Defs id={id} /><Sky id={id} stops={NIGHT} />
    <LanternString id={id} x1={730} y1={40} x2={1290} y2={50} n={8} sag={40} s={.55} seed={7} />
    {/* 夜市攤位三格 */}
    {[0, 1, 2].map((i) => { const x = 760 + i * 176; return (
      <g key={i}>
        <rect x={x} y="220" width="168" height="400" fill="#1c130e" />
        <path d={`M${x - 6} 220 H${x + 174} L${x + 160} 170 H${x + 8} Z`} fill={['#c8301f', '#d9ab4f', '#2f6e5a'][i]} />
        {[0, 1, 2, 3].map((k) => <path key={k} d={`M${x - 6 + k * 45} 220 q22 22 45 0`} fill={['#a52414', '#b88a2c', '#22503f'][i]} />)}
        <Glow id={id} x={x + 84} y={330} r={120} opacity=".55" />
        <rect x={x} y="440" width="168" height="16" fill="#3a2414" />
      </g>); })}
    {/* 攤上的節慶食物 */}
    <Zongzi x={810} y={415} /><Zongzi x={858} y={420} s={.85} /><Zongzi x={834} y={385} s={.8} />
    <Mooncake x={990} y={420} /><Mooncake x={1050} y={426} s={.8} /><Mooncake x={1020} y={396} s={.75} />
    <Bowl x={1196} y={420} s={.7} />
    <g transform="translate(1140 410)"><rect x="-26" y="-20" width="52" height="34" rx="8" fill="#8a4a1c" /><circle cy="-20" r="6" fill="#c8301f" /></g>
    <Crowd x1={760} x2={1270} y={700} n={9} s={1.5} seed={11} poses={['stand', 'walk']} />
  </>);
}

function F12({ id }) { // 節慶時間排序
  const icons = ['燈', '舟', '月', '菊'];
  return (<>
    <Defs id={id} /><Sky id={id} stops={NIGHT} /><Stars seed={1201} n={50} />
    {/* 月相弧線 */}
    {Array.from({ length: 8 }, (_, i) => { const a = Math.PI * (1 - i / 7); const x = 1010 + Math.cos(a) * 250; const y = 330 - Math.sin(a) * 230; const ph = i / 7; return (
      <g key={i}><circle cx={x} cy={y} r="22" fill="#f4e6be" /><circle cx={x + 44 * (ph < .5 ? ph : ph - 1)} cy={y} r="22" fill="#141020" opacity={i === 0 || i === 7 ? 0 : .92} /></g>); })}
    {/* 農曆轉盤 */}
    <g transform="translate(1010 470)">
      <circle r="150" fill="#2a1a12" stroke="#c9a24a" strokeWidth="3" />
      <circle r="104" fill="#3a2416" stroke="#c9a24a" strokeWidth="1.5" />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1="0" y1="-104" x2="0" y2="-150" stroke="#c9a24a" strokeWidth="1.5" transform={`rotate(${i * 30})`} />)}
      {Array.from({ length: 12 }, (_, i) => <Glyph key={i} ch={String(i + 1)} x="0" y="-122" textAnchor="middle" fontSize="16" fill="#e8d4a0" fontFamily="Georgia, serif" transform={`rotate(${i * 30 + 15})`} />)}
      <g className="sc-spin"><path d="M0 0 L0 -96" stroke="#e8c15e" strokeWidth="4" strokeLinecap="round" /><circle r="10" fill="#e8c15e" /></g>
      {icons.map((c, i) => <g key={i} transform={`rotate(${[15, 135, 225, 255][i]}) translate(0 -70) rotate(${-[15, 135, 225, 255][i]})`}><circle r="18" fill="#c8301f" /><Glyph ch={c} x="0" y="7" textAnchor="middle" fontSize="18" fill="#fff2d0" fontFamily="'Noto Serif TC', serif" fontWeight="700" /></g>)}
    </g>
    {/* 飄落的日曆紙 */}
    {[[800, 200, -12], [1230, 260, 14], [850, 600, 8]].map(([x, y, rot], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}><g className="sc-sway" style={{ animationDelay: `${-i}s` }}><rect x="-30" y="-36" width="60" height="72" fill="#efe3c6" /><rect x="-30" y="-36" width="60" height="16" fill="#c8301f" /><Glyph ch={String([1, 5, 8][i])} x="0" y="24" textAnchor="middle" fontSize="30" fill="#2b2118" fontFamily="Georgia, serif" /></g></g>))}
  </>);
}

function F13({ id }) { // 認識媽祖信仰
  return (<>
    <Defs id={id} /><Sky id={id} stops={[[0, '#081020'], [.6, '#1a2a44'], [1, '#3a3040']]} /><Stars seed={1301} n={40} maxY={240} />
    <Moon id={id} x={1200} y={90} r={36} />
    <Water y={360} top="#1a2c44" bottom="#0a1424" seed={1302} lines={6} />
    <g transform="translate(1210 380)"><g className="sc-bob"><path d="M-40 0 H40 L28 16 H-28 Z" fill="#0b0f16" /><line y1="0" y2="-50" stroke="#0b0f16" strokeWidth="3" /><path d="M0 -48 L26 -10 H0 Z" fill="#0b0f16" /></g></g>
    <Temple x={760} y={330} s={1.05} glowId={id} />
    <Lantern id={id} x={830} y={340} s={.75} delay={.3} /><Lantern id={id} x={1150} y={340} s={.75} delay={1.4} />
    {/* 香爐 */}
    <rect x="740" y="560" width="540" height="160" fill="#140b08" />
    <g transform="translate(980 600)"><path d="M-60 -30 H60 L50 20 H-50 Z" fill="#5a4220" /><rect x="-70" y="-38" width="140" height="10" fill="#7a5a2a" />
      <path d="M-40 20 L-46 40 M40 20 L46 40" stroke="#5a4220" strokeWidth="8" />
      {[-20, -6, 8, 22].map((x) => <g key={x}><line x1={x} y1="-38" x2={x + 2} y2="-80" stroke="#8a3a1c" strokeWidth="2" /><circle cx={x + 2} cy="-81" r="2.5" fill="#ff7a3a" /></g>)}
    </g>
    <Smoke id={id} x={990} y={440} w={60} h={80} opacity={.4} /><Smoke id={id} x={1040} y={360} w={90} h={60} opacity={.25} delay={4} />
  </>);
}

function Palanquin({ x, y, s = 1, color = '#c8301f', flag = '#e8c15e' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform="translate(0 30)"><g className="sc-bob">
        <line x1="-150" y1="-90" x2="150" y2="-90" stroke="#3a1a0c" strokeWidth="8" />
        <rect x="-50" y="-170" width="100" height="80" fill={color} stroke="#e8c15e" strokeWidth="3" />
        <rect x="-30" y="-150" width="60" height="50" fill="#f3d27a" opacity=".85" />
        <path d="M-70 -170 Q0 -200 70 -170 L60 -186 Q0 -214 -60 -186 Z" fill="#e8c15e" />
        <circle cy="-210" r="8" fill="#e8c15e" />
        <path d="M60 -190 L66 -260" stroke="#3a1a0c" strokeWidth="3" /><path d="M66 -260 L110 -240 L66 -222 Z" fill={flag} />
      </g></g>
      {[-120, -70, 70, 120].map((px) => <Person key={px} x={px} y={0} s={1.15} pose="shoulder" />)}
    </g>
  );
}

function F14({ id }) { // 大甲媽祖遶境進香
  return (<>
    <Defs id={id} /><Sky id={id} stops={RED_NIGHT} /><Stars seed={1401} n={30} maxY={220} />
    <Smoke id={id} x={900} y={420} w={260} h={90} opacity={.35} color="#e8c8b0" /><Smoke id={id} x={1150} y={380} w={200} h={70} opacity={.25} delay={6} color="#e8c8b0" />
    <rect x="740" y="560" width="540" height="160" fill="#1a0e0a" />
    <path d="M740 600 Q1010 560 1280 600 V720 H740 Z" fill="#241410" />
    {/* 涼傘與令旗 */}
    <g transform="translate(830 420)"><path d="M-46 0 Q0 -40 46 0 Z" fill="#d9ab4f" /><path d="M-46 0 V40 H46 V0" fill="#c8301f" opacity=".85" /><line y1="-30" y2="150" stroke="#3a1a0c" strokeWidth="4" /></g>
    <Palanquin x={1010} y={600} s={1.05} />
    {[[1180, 470, '#c8301f'], [1230, 500, '#e8c15e'], [770, 500, '#2f6e5a']].map(([x, y, c], i) => <g key={i}><line x1={x} y1={y} x2={x} y2={y + 120} stroke="#3a1a0c" strokeWidth="3" /><path d={`M${x} ${y} L${x + 40} ${y + 18} L${x} ${y + 36} Z`} fill={c} /></g>)}
    <Crowd x1={750} x2={1270} y={710} n={13} s={1.1} seed={14} poses={['stand', 'walk', 'hands']} />
    <Sparks x={880} y={570} n={16} r={50} seed={31} /><Sparks x={1180} y={590} n={14} r={44} seed={32} color="#ffe9a8" />
  </>);
}

function F15({ id }) { // 白沙屯媽祖進香
  return (<>
    <Defs id={id} /><Sky id={id} stops={DAWN} /><Stars seed={1501} n={15} maxY={120} />
    <Water y={420} top="#7a5a6a" bottom="#1a1a2a" seed={1502} lines={7} color="#ffd8b0" />
    <rect x="0" y="440" width="1280" height="4" fill="#ffd090" opacity=".4" />
    {/* 海邊風車 */}
    {[870, 1000, 1150].map((x, i) => <g key={x} transform={`translate(${x} ${260 + i * 10})`}><line y2="170" stroke="#1d1a26" strokeWidth="4" />
      <g className="sc-spin" style={{ animationDuration: `${9 + i * 2}s` }}>{[0, 120, 240].map((a) => <path key={a} d="M0 0 L-3 -70 L3 -70 Z" fill="#1d1a26" transform={`rotate(${a})`} />)}</g></g>)}
    <path d="M740 520 Q1010 480 1280 510 V720 H740 Z" fill="#1d1418" />
    <Palanquin x={1060} y={590} s={.95} color="#e888a8" flag="#f4a6c0" />
    {/* 粉紅進香旗與隨香客 */}
    <Crowd x1={760} x2={940} y={600} n={6} s={1} seed={15} poses={['walk']} />
    <Crowd x1={1180} x2={1270} y={605} n={3} s={1} seed={16} poses={['walk']} />
    {[790, 860, 1210].map((x, i) => <g key={x}><line x1={x} y1="470" x2={x} y2="560" stroke="#1d1418" strokeWidth="3" /><path d={`M${x} 470 L${x + 34} 484 L${x} 498 Z`} fill="#f4a6c0" /></g>)}
    <path d="M740 660 H1280" stroke="#2a2026" strokeWidth="6" /><path d="M740 680 H1280" stroke="#2a2026" strokeWidth="6" />
    {Array.from({ length: 14 }, (_, i) => <rect key={i} x={746 + i * 40} y="656" width="10" height="30" fill="#2a2026" />)}
  </>);
}

function F16({ id }) { // 東港迎王
  return (<>
    <Defs id={id} /><Sky id={id} stops={DAWN} />
    <Water y={430} top="#8a5a52" bottom="#1a1420" seed={1601} lines={6} color="#ffd0a0" />
    <path d="M700 500 Q1000 470 1290 490 V720 H700 Z" fill="#2a1a14" />
    <Glow id={id} x={1010} y={380} r={320} kind="glowRed" />
    {/* 王船 */}
    <g transform="translate(1010 470)">
      <path d="M-230 -40 L210 -40 Q250 -40 260 -110 L280 -110 L270 -20 Q250 10 200 14 L-200 14 Q-250 0 -260 -80 L-240 -80 Z" fill="#7a2418" />
      <path d="M-220 -30 H200" stroke="#e8c15e" strokeWidth="5" /><path d="M-210 -10 H190" stroke="#2f6e5a" strokeWidth="5" />
      <circle cx="232" cy="-60" r="12" fill="#f4e6be" /><circle cx="232" cy="-60" r="5" fill="#1a0d08" />
      {[-130, 0, 120].map((mx, i) => <g key={mx}><line x1={mx} y1="-40" x2={mx} y2={-250 + i * 20} stroke="#2a120c" strokeWidth="6" />
        <path d={`M${mx} ${-240 + i * 20} Q${mx + 70} ${-180 + i * 20} ${mx} ${-110}`} fill="#e9d6a8" opacity=".9" /></g>)}
    </g>
    {Array.from({ length: 10 }, (_, i) => <Flame key={i} id={id} x={790 + i * 50} y={512} w={56} h={60 + (i % 3) * 30} delay={i * .37} />)}
    <Sparks x={960} y={300} n={20} r={120} seed={41} /><Sparks x={1120} y={260} n={16} r={90} seed={42} color="#ffe9a8" />
    <Smoke id={id} x={1050} y={160} w={260} h={90} opacity={.35} color="#5a4a4a" />
    <Crowd x1={750} x2={1270} y={700} n={12} s={1.2} seed={17} poses={['stand', 'hands']} />
  </>);
}

function F17({ id }) { // 鹽水蜂炮
  const r = rng(1701);
  return (<>
    <Defs id={id} /><Sky id={id} stops={[[0, '#05050a'], [.7, '#1a0f12'], [1, '#3a1a10']]} />
    <Smoke id={id} x={1000} y={300} w={300} h={140} opacity={.3} color="#c8b0a0" />
    {/* 炮城 */}
    <g transform="translate(1010 330)">
      <rect x="-90" y="0" width="180" height="230" fill="#4a1a10" stroke="#e8c15e" strokeWidth="3" />
      {Array.from({ length: 7 }, (_, row) => Array.from({ length: 9 }, (_, col) => <circle key={`${row}-${col}`} cx={-72 + col * 18} cy={16 + row * 30} r="4" fill="#e8c15e" />))}
      <path d="M-110 0 L0 -60 L110 0 Z" fill="#c8301f" /><line x1="-80" y1="230" x2="-80" y2="300" stroke="#2a120c" strokeWidth="8" /><line x1="80" y1="230" x2="80" y2="300" stroke="#2a120c" strokeWidth="8" />
    </g>
    <Glow id={id} x={1010} y={420} r={300} />
    {/* 四射的炮火 */}
    {Array.from({ length: 46 }, (_, i) => { const a = -Math.PI * r(); const x0 = 1010 + (r() - .5) * 160; const y0 = 360 + r() * 200; const len = 120 + r() * 280; return (
      <line key={i} className="sc-streak" style={{ animationDelay: `${-r() * 1.5}s`, animationDuration: `${.8 + r() * .9}s` }} x1={x0} y1={y0} x2={x0 + Math.cos(a) * len} y2={y0 + Math.sin(a) * len * .8} stroke={r() > .3 ? '#ffd27a' : '#fff4d0'} strokeWidth={1.5 + r() * 1.5} strokeLinecap="round" />); })}
    <Sparks x={900} y={500} n={18} r={70} seed={44} /><Sparks x={1130} y={470} n={18} r={70} seed={45} />
    {/* 戴安全帽的群眾 */}
    {Array.from({ length: 11 }, (_, i) => { const x = 760 + i * 50; return <g key={i}><Person x={x} y={720} s={1.5} fill="#0a0604" /><path d={`M${x - 15} ${625} Q${x} ${598} ${x + 15} ${625} Z`} fill={['#e8c15e', '#ddd', '#c8301f'][i % 3]} /></g>; })}
  </>);
}

function F18({ id }) { // 平溪天燈
  const r = rng(1801);
  return (<>
    <Defs id={id} /><Sky id={id} stops={[[0, '#05070f'], [.6, '#141a30'], [1, '#2a2030']]} /><Stars seed={1802} n={45} />
    {Array.from({ length: 16 }, (_, i) => <SkyLantern key={i} id={id} x={760 + r() * 500} y={640 + r() * 80} s={.5 + r() * .7} dur={22 + r() * 18} delay={r() * 40} />)}
    <Ridge seed={1803} base={470} amp={110} fill="#101420" sharp step={100} />
    <Ridge seed={1804} base={560} amp={60} fill="#0a0c14" />
    {/* 鐵道 */}
    <path d="M740 660 L1280 620" stroke="#2a2a30" strokeWidth="6" /><path d="M740 690 L1280 650" stroke="#2a2a30" strokeWidth="6" />
    {Array.from({ length: 14 }, (_, i) => <line key={i} x1={750 + i * 40} y1={660 - i * 3} x2={750 + i * 40} y2={690 - i * 3} stroke="#2a2a30" strokeWidth="5" />)}
    {/* 正在放天燈的人 */}
    <Person x={1030} y={650} s={1.5} pose="up" /><Person x={1090} y={646} s={1.4} pose="up" flip />
    <g transform="translate(1060 520) scale(1.4)"><circle r="46" cy="-8" fill={`url(#${id}-glow)`} /><path d="M-15 -30 L15 -30 L19 12 Q0 18 -19 12 Z" fill="#ffd690" /><ellipse cy="12" rx="12" ry="3" fill="#fff3c4" /></g>
  </>);
}

function F19({ id }) { // 苗栗𪹚龍
  const segs = 11;
  return (<>
    <Defs id={id} /><Sky id={id} stops={RED_NIGHT} />
    <Smoke id={id} x={1000} y={380} w={320} h={120} opacity={.35} color="#d8c0b0" />
    <rect x="740" y="600" width="540" height="120" fill="#140a08" />
    {/* 龍身 */}
    <g className="sc-dragon">
      {Array.from({ length: segs }, (_, i) => { const x = 790 + i * 42; const y = 420 + Math.sin(i * .8) * 50; return (
        <g key={i}><line x1={x} y1={y} x2={x} y2={y + 120} stroke="#3a1a0c" strokeWidth="4" />
          <ellipse cx={x} cy={y} rx="30" ry="24" fill={i % 2 ? '#d9ab4f' : '#c8301f'} stroke="#f3d27a" strokeWidth="2" />
          <path d={`M${x - 14} ${y - 20} L${x} ${y - 36} L${x + 14} ${y - 20}`} fill="#e8c15e" /></g>); })}
      <g transform="translate(1250 400)"><path d="M-30 -30 Q20 -40 40 -10 Q50 10 20 20 L-30 24 Z" fill="#c8301f" stroke="#f3d27a" strokeWidth="2" />
        <circle cx="10" cy="-12" r="6" fill="#fff" /><circle cx="12" cy="-12" r="3" fill="#000" /><path d="M-10 -32 L-20 -60 M6 -34 L4 -64" stroke="#e8c15e" strokeWidth="4" strokeLinecap="round" />
        <path d="M30 14 Q60 24 50 40" stroke="#e8c15e" strokeWidth="3" fill="none" /></g>
    </g>
    {Array.from({ length: segs }, (_, i) => <Person key={i} x={790 + i * 42} y={620} s={1.05} pose="carry" />)}
    {[[860, 470], [960, 380], [1080, 460], [1180, 380], [1000, 520]].map(([x, y], i) => <Sparks key={i} x={x} y={y} n={16} r={60} seed={50 + i} color={i % 2 ? '#ffe9a8' : '#ffd27a'} />)}
    <Crowd x1={750} x2={1270} y={720} n={12} s={1.2} seed={19} poses={['stand', 'hands']} />
  </>);
}

function F20({ id }) { // 阿美族豐年祭
  const n = 14;
  return (<>
    <Defs id={id} /><Sky id={id} stops={[[0, '#060a16'], [.6, '#16203a'], [1, '#2a2a3a']]} /><Stars seed={2001} n={50} />
    <Moon id={id} x={860} y={110} r={40} />
    <Water y={360} top="#1a2440" bottom="#0e1424" seed={2002} lines={4} />
    <path d="M700 420 Q1000 380 1300 420 V720 H700 Z" fill="#141018" />
    <Glow id={id} x={1010} y={520} r={260} />
    <Flame id={id} x={1010} y={560} w={90} h={150} /><Flame id={id} x={990} y={560} w={50} h={100} delay={.4} /><Flame id={id} x={1035} y={562} w={46} h={90} delay={.7} />
    <Sparks x={1010} y={400} n={12} r={60} seed={61} />
    {/* 手牽手的圓圈舞 */}
    <g className="sc-dance">
      {Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; const x = 1010 + Math.cos(a) * 220; const y = 560 + Math.sin(a) * 70; const s = .9 + (Math.sin(a) + 1) * .25; const back = Math.sin(a) < 0; return (
        <g key={i} opacity={back ? .75 : 1}><Person x={x} y={y + 40 * s} s={s} pose="wide" fill="#0b0708" />
          <path d={`M${x - 6 * s} ${y + 40 * s - 70 * s} l${-4 * s} ${-20 * s} M${x} ${y + 40 * s - 72 * s} l0 ${-24 * s} M${x + 6 * s} ${y + 40 * s - 70 * s} l${4 * s} ${-20 * s}`} stroke={i % 3 ? '#f0d690' : '#f4efe4'} strokeWidth={3 * s} strokeLinecap="round" />
          <rect x={x - 10 * s} y={y + 40 * s - 50 * s} width={20 * s} height={8 * s} fill="#c8301f" /></g>); })}
    </g>
  </>);
}

function F21({ id }) { // 布農族射耳祭
  return (<>
    <Defs id={id} /><Sky id={id} stops={[[0, '#0a0d18'], [.55, '#26304a'], [.85, '#6a5a6a'], [1, '#c08a62']]} /><Stars seed={2101} n={35} maxY={200} />
    <Ridge seed={2102} base={330} amp={140} fill="#1c2232" sharp step={120} />
    <Ridge seed={2103} base={430} amp={90} fill="#121624" sharp step={90} />
    {/* 樹林 */}
    {Array.from({ length: 10 }, (_, i) => { const x = 760 + i * 56; const h = 120 + (i % 3) * 40; return <path key={i} d={`M${x} ${520} L${x + 22} ${520 - h} L${x + 44} ${520} Z`} fill="#0d121a" />; })}
    <rect x="740" y="520" width="540" height="200" fill="#0e0c10" />
    {/* 靶架與獸耳 */}
    <g transform="translate(1190 520)"><line y1="0" y2="-200" stroke="#3a2a1c" strokeWidth="8" /><line x1="-40" y1="-170" x2="40" y2="-170" stroke="#3a2a1c" strokeWidth="6" />
      <path d="M-18 -170 Q-36 -130 -14 -110 Q-4 -140 -18 -170 Z M18 -170 Q36 -130 14 -110 Q4 -140 18 -170 Z" fill="#8a5a3a" /></g>
    {/* 射手 */}
    <Person x={960} y={600} s={1.7} pose="bow" flip />
    <line x1="1014" y1="505" x2="1150" y2="370" stroke="#d9c9a0" strokeWidth="1.5" strokeDasharray="6 8" opacity=".6" />
    <Person x={800} y={640} s={1.1} pose="stand" /><Person x={760} y={642} s={1.2} pose="hands" />
    <Glow id={id} x={880} y={560} r={260} opacity=".8" /><Flame id={id} x={870} y={650} w={50} h={80} /><Flame id={id} x={890} y={652} w={36} h={60} delay={.3} />
    {/* 小米 */}
    {Array.from({ length: 12 }, (_, i) => { const x = 1000 + i * 24; return <g key={i}><path d={`M${x} 720 Q${x + 4} 650 ${x + 12} 620`} stroke="#5a6a2a" strokeWidth="3" fill="none" /><path d={`M${x + 12} 620 q10 10 6 40`} stroke="#d9b04a" strokeWidth="7" fill="none" strokeLinecap="round" /></g>; })}
  </>);
}

function F22({ id }) { // 雅美（達悟）族飛魚文化
  return (<>
    <Defs id={id} /><Sky id={id} stops={[[0, '#03060e'], [.6, '#0c1830'], [1, '#14223a']]} /><Stars seed={2201} n={60} />
    <Ridge seed={2202} base={360} amp={90} fill="#0a1220" x0={700} />
    <Water y={400} top="#0e2038" bottom="#040a14" seed={2203} lines={9} />
    <Glow id={id} x={1060} y={430} r={240} />
    {/* 拼板舟 */}
    <g transform="translate(1040 500)"><g className="sc-bob">
      <path d="M-180 -60 Q-170 20 0 24 Q170 20 180 -60 Q120 -6 0 -6 Q-120 -6 -180 -60 Z" fill="#f2ece0" />
      <path d="M-150 -26 Q0 14 150 -26" stroke="#b8301f" strokeWidth="5" fill="none" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-110 + i * 26} ${2 + Math.abs(i - 4) * -2} l13 -14 l13 14`} stroke="#1a1410" strokeWidth="3" fill="none" />)}
      <circle cx="-120" cy="-12" r="14" fill="none" stroke="#b8301f" strokeWidth="4" /><circle cx="-120" cy="-12" r="6" fill="#1a1410" />
      <circle cx="120" cy="-12" r="14" fill="none" stroke="#b8301f" strokeWidth="4" /><circle cx="120" cy="-12" r="6" fill="#1a1410" />
      <Person x={-40} y={-8} s={.9} pose="hands" /><Person x={40} y={-8} s={.9} pose="up" />
      <line x1="40" y1="-80" x2="30" y2="-110" stroke="#3a2a1c" strokeWidth="4" />
    </g></g>
    <Flame id={id} x={1068} y={392} w={30} h={60} />
    {[[860, 520, 0], [920, 470, 1.4], [1220, 520, 2.4], [1180, 460, 3.2], [800, 460, .8]].map(([x, y, d], i) => <FlyingFish key={i} x={x} y={y} s={.9 + (i % 2) * .3} delay={d} />)}
  </>);
}

export const SCENES = {
  f1: { Scene: F1, flavor: 'lantern', caption: '除夕夜，家人圍著火鍋吃年夜飯，一起守歲迎接新年。' },
  f2: { Scene: F2, flavor: 'temple', caption: '大門貼上春聯與倒貼的「福」字，象徵新的一年福氣到來。' },
  f3: { Scene: F3, flavor: 'lantern', caption: '年糕、魚、菜頭粿上桌，寄託年年高升、年年有餘與好彩頭的祝福。' },
  f4: { Scene: F4, flavor: 'lantern', caption: '正月十五月圓之夜，街上掛滿花燈，大家提燈籠、猜燈謎。' },
  f5: { Scene: F5, flavor: 'river', caption: '農曆五月初五，河上龍舟競渡，家家戶戶包粽子、掛艾草與菖蒲。' },
  f6: { Scene: F6, flavor: 'lantern', caption: '八月十五月最圓，家人賞月、吃月餅和柚子，臺灣還流行中秋烤肉。' },
  f7: { Scene: F7, flavor: 'solemn', caption: '清明時節細雨紛紛，家人上山掃墓，追思祖先。' },
  f8: { Scene: F8, flavor: 'solemn', caption: '農曆七月普度，擺桌祭拜，並豎燈篙、放水燈。' },
  f9: { Scene: F9, flavor: 'solemn', caption: '九月初九重陽節，登高望遠、賞菊，也是敬老的節日。' },
  f10: { Scene: F10, flavor: 'lantern', caption: '冬至夜最長，家人圍坐吃湯圓，象徵團圓圓滿。' },
  f11: { Scene: F11, flavor: 'lantern', caption: '粽子配端午、月餅配中秋、年糕配春節——每樣節慶食物都有自己的日子。' },
  f12: { Scene: F12, flavor: 'lantern', caption: '同一個農曆年裡，節慶依序登場：春節、元宵、端午、中元、中秋、重陽。' },
  f13: { Scene: F13, flavor: 'temple', caption: '媽祖是守護海上平安的女神，廟前香火不斷，是許多沿海居民的信仰中心。' },
  f14: { Scene: F14, flavor: 'temple', caption: '大甲媽祖遶境進香從臺中大甲鎮瀾宮出發，信眾一路跟著神轎徒步前行。' },
  f15: { Scene: F15, flavor: 'temple', caption: '白沙屯媽祖徒步進香前往北港朝天宮，沒有固定路線，信眾沿路跟隨。' },
  f16: { Scene: F16, flavor: 'temple', caption: '東港迎王平安祭典通常每三年舉行一次，最後以送王船祈求平安。' },
  f17: { Scene: F17, flavor: 'temple', caption: '元宵夜，鹽水的炮城點燃，萬炮齊發，民眾戴上安全帽參與。' },
  f18: { Scene: F18, flavor: 'lantern', caption: '元宵時節在平溪放天燈，把願望寫在燈上，讓它飛向夜空。' },
  f19: { Scene: F19, flavor: 'temple', caption: '苗栗元宵節的𪹚龍，以鞭炮炸龍，祈求平安與興旺。' },
  f20: { Scene: F20, flavor: 'harvest', caption: '阿美族豐年祭時，族人手牽手圍成圓圈歌舞，感謝收成、凝聚部落。' },
  f21: { Scene: F21, flavor: 'harvest', caption: '布農族射耳祭祈求狩獵豐收，也透過祭儀傳承狩獵知識與部落文化。' },
  f22: { Scene: F22, flavor: 'river', caption: '飛魚季時，達悟族人划著拼板舟出海捕飛魚，延續蘭嶼的海洋文化。' },
};
