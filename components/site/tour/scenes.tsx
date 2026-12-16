// (it. 763) The tour's scenes: what each one shows (an SVG drawn from the scene's own clock `t`, in ms — it stops when
// the tour is paused) and what the voice says. A scene lasts `minMs`, or until the voice has said its words, whichever
// is longer. Words are for a child of about 13 (Julian): short sentences, "you", nothing technical
import type { ReactElement } from 'react';

// (it. 769) `sync`: [a word of `say`, a moment of the picture] — with the voice on, the picture waits at that moment
// until the voice has reached that word (each word looked for after the one before)
export type Scene = { chapter: number; say: string; minMs: number; Visual: (p: { t: number }) => ReactElement; sync?: [string, number][] };
const bare = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
export const syncMarks = (sc: Scene): { w: number; ms: number }[] => {
  const ws = sc.say.split(/\s+/).filter(Boolean).map(bare);
  const out: { w: number; ms: number }[] = [];
  let from = 0;
  for (const [word, ms] of sc.sync ?? []) {
    const at = ws.indexOf(bare(word), from);
    if (at < 0) continue;
    out.push({ w: at, ms });
    from = at + 1;
  }
  return out;
};
// (the progress bar's parts — a chapter can be pressed to go to it; the ones not made yet are dimmed)
export const CHAPTERS = ['Start', 'Grades', 'Buttons', 'Explain', 'Voice', 'Account'];

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => { const c = clamp(x); return c < 0.5 ? 2 * c * c : 1 - (-2 * c + 2) ** 2 / 2; };
// 0 → 1 between a and b ms
const seg = (t: number, a: number, b: number) => ease((t - a) / (b - a));
// in at a..a+d, out at b..b+d
const life = (t: number, a: number, b: number, d = 500) => Math.min(seg(t, a, a + d), 1 - seg(t, b, b + d));
const pop = (t: number, a: number) => { const x = clamp((t - a) / 380); return x <= 0 ? 0 : 1 + Math.sin(x * Math.PI) * 0.25 * (1 - x); };

const INK = '#e8f0f6';
const CY = '#5feded';
const AMB = '#fbbf24';
const FONT = 'inherit';

// A stacked fraction drawn in SVG: n over d, its bar horizontal (as everywhere in the app)
const Frac = ({ x, y, n, d, s = 30, fill = INK }: { x: number; y: number; n: string; d: string; s?: number; fill?: string }) => (
  <g fill={fill} fontWeight={800} fontSize={s} textAnchor="middle" fontFamily={FONT}>
    <text x={x} y={y - s * 0.18}>{n}</text>
    <rect x={x - s * 0.42} y={y - s * 0.02} width={s * 0.84} height={s * 0.09} rx={s * 0.04} />
    <text x={x} y={y + s * 0.86}>{d}</text>
  </g>
);

// ——— 1 · Start: the trailer's opening — a column addition with its carry, a line drawn on a graph, quarters that make
// a whole, then the name ———
function Opening({ t }: { t: number }): ReactElement {
  // the addition 47 + 38 = 85
  const a = life(t, 0, 4100);
  const ones = 300, tens = 254, plus = 196;
  const hiOnes = life(t, 800, 2000, 300), hiTens = life(t, 2500, 3500, 300);
  const hop = clamp((t - 1500) / 800);
  const cx = ones + (tens - ones) * hop, cy = 262 - (262 - 86) * hop - Math.sin(hop * Math.PI) * 60;
  // the graph: y = 2x + 1
  const g = life(t, 4300, 8000);
  const draw = seg(t, 4900, 6300);
  const O = { x: 120, y: 300 }, U = 34;
  const P = (x: number, y: number) => ({ x: O.x + x * U, y: O.y - y * U });
  const L0 = P(-0.5, 0), L1 = P(3.5, 8);
  const L1d = { x: L0.x + (L1.x - L0.x) * draw, y: L0.y + (L1.y - L0.y) * draw };
  const dotK = seg(t, 6400, 7700);
  const dot = P(-0.5 + 3.4 * dotK, 0 + 6.8 * dotK);
  // the quarters: ¾ + ¼ = 1
  const q = life(t, 8100, 11200);
  const pie = { x: 150, y: 185, r: 78 };
  const wedge = (k: number) => {
    const a0 = -Math.PI / 2 + (k * Math.PI) / 2, a1 = a0 + Math.PI / 2;
    return `M${pie.x} ${pie.y}L${pie.x + pie.r * Math.cos(a0)} ${pie.y + pie.r * Math.sin(a0)}A${pie.r} ${pie.r} 0 0 1 ${pie.x + pie.r * Math.cos(a1)} ${pie.y + pie.r * Math.sin(a1)}Z`;
  };
  const qIn = [8500, 8850, 9200, 9900].map(s => seg(t, s, s + 350));
  const whole = seg(t, 10300, 10800);
  // the name
  const n = seg(t, 11300, 12200), sub = seg(t, 12000, 12900);
  return (
    <g fontFamily={FONT}>
      {a > 0 && (
        <g opacity={a}>
          <rect x={ones - 26} y={110} width={52} height={170} rx={12} fill={CY} opacity={0.14 * hiOnes} />
          <rect x={tens - 26} y={110} width={52} height={170} rx={12} fill={CY} opacity={0.14 * hiTens} />
          <g fontSize={64} fontWeight={800} textAnchor="middle" fill={INK}>
            <text x={tens} y={160}>4</text><text x={ones} y={160}>7</text>
            <text x={plus} y={228}>+</text><text x={tens} y={228}>3</text><text x={ones} y={228}>8</text>
          </g>
          <rect x={plus - 30} y={246} width={ones + 30 - plus + 30} height={4} rx={2} fill="#9fb0bd" />
          {hop > 0 && hop < 1.0001 && <text x={cx} y={cy} fontSize={30} fontWeight={800} textAnchor="middle" fill={AMB} filter="url(#tourGlow)">1</text>}
          <g fontSize={64} fontWeight={800} textAnchor="middle" fill={CY} filter="url(#tourGlow)">
            {t > 1700 && <text x={ones} y={312} transform={`translate(${ones} 290) scale(${pop(t, 1700)}) translate(${-ones} -290)`}>5</text>}
            {t > 3300 && <text x={tens} y={312} transform={`translate(${tens} 290) scale(${pop(t, 3300)}) translate(${-tens} -290)`}>8</text>}
          </g>
        </g>
      )}
      {g > 0 && (
        <g opacity={g}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map(k => <line key={`h${k}`} x1={O.x - 30} x2={O.x + 9 * U} y1={O.y - k * U} y2={O.y - k * U} stroke="#1d2c33" strokeWidth={1} />)}
          {[1, 2, 3, 4, 5, 6, 7, 8].map(k => <line key={`v${k}`} y1={O.y + 20} y2={O.y - 8.4 * U} x1={O.x + k * U} x2={O.x + k * U} stroke="#1d2c33" strokeWidth={1} />)}
          <line x1={O.x - 30} x2={O.x + 9 * U} y1={O.y} y2={O.y} stroke="#9fb0bd" strokeWidth={2} />
          <line x1={O.x} x2={O.x} y1={O.y + 20} y2={O.y - 8.4 * U} stroke="#9fb0bd" strokeWidth={2} />
          {draw > 0 && <line x1={L0.x} y1={L0.y} x2={L1d.x} y2={L1d.y} stroke={AMB} strokeWidth={4} strokeLinecap="round" filter="url(#tourGlow)" />}
          {dotK > 0 && <circle cx={dot.x} cy={dot.y} r={7} fill={CY} filter="url(#tourGlow)" />}
          <text x={O.x + 5.4 * U} y={O.y - 7.2 * U} fontSize={30} fontWeight={800} fill={AMB} opacity={seg(t, 5900, 6500)}>y = 2x + 1</text>
        </g>
      )}
      {q > 0 && (
        <g opacity={q}>
          <circle cx={pie.x} cy={pie.y} r={pie.r} fill="none" stroke="#2a3d46" strokeWidth={2} />
          {qIn.map((k, i) => k > 0 && (
            <path key={i} d={wedge(i)} fill={i < 3 ? CY : AMB} opacity={0.85 * k} stroke="#0a1317" strokeWidth={2}
              transform={`translate(${pie.x} ${pie.y}) scale(${0.6 + 0.4 * k}) translate(${-pie.x} ${-pie.y})`} />
          ))}
          <circle cx={pie.x} cy={pie.y} r={pie.r + 6} fill="none" stroke={CY} strokeWidth={3} opacity={whole} filter="url(#tourGlow)" />
          <g opacity={seg(t, 9000, 9500)}><Frac x={292} y={178} n="3" d="4" s={40} fill={CY} /></g>
          <text x={330} y={196} fontSize={40} fontWeight={800} fill={INK} textAnchor="middle" opacity={seg(t, 9500, 9900)}>+</text>
          <g opacity={seg(t, 9900, 10300)}><Frac x={368} y={178} n="1" d="4" s={40} fill={AMB} /></g>
          <text x={420} y={196} fontSize={40} fontWeight={800} fill={INK} textAnchor="middle" opacity={whole} filter="url(#tourGlow)">= 1</text>
        </g>
      )}
      {n > 0 && (
        <g textAnchor="middle">
          <text x={240} y={178} fontSize={58} fontWeight={900} fill="url(#tourTitle)" opacity={n} transform={`translate(0 ${(1 - n) * 14})`}>Math Explorer</text>
          <text x={240} y={222} fontSize={18} fontWeight={700} letterSpacing="0.12em" fill="#9fc3d1" opacity={sub}>GRADES 1 TO 12 · STEP BY STEP · WITH A VOICE</text>
        </g>
      )}
    </g>
  );
}

// (the gradients and glows every scene uses — drawn once, in the window's picture)
export const Defs = (): ReactElement => (
  <defs>
    <linearGradient id="tourTitle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4fbff" /><stop offset="0.55" stopColor="#a9d2e6" /><stop offset="1" stopColor="#6f9fbd" /></linearGradient>
    {/* (it. 799, Julian — variant B) "Happy learning!": a sunset, amber → orange → pink, left to right */}
    <linearGradient id="tourHappy" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fbbf24" /><stop offset="0.5" stopColor="#fb923c" /><stop offset="1" stopColor="#f472b6" /></linearGradient>
    <linearGradient id="tourCard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2c35" /><stop offset="1" stopColor="#0f1b21" /></linearGradient>
    <linearGradient id="tourSaid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a7f3c0" /><stop offset="0.34" stopColor="#4ade80" /><stop offset="0.68" stopColor="#22c55e" /><stop offset="1" stopColor="#16a34a" /></linearGradient>
    <filter id="tourGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    <filter id="tourShadow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="2" stdDeviation="1.6" floodColor="#000" floodOpacity="0.7" /></filter>
  </defs>
);

// ——— the pieces the scenes share ———
// A hand (a pointer) that goes from place to place (`keys`, each at its time) and taps where `tap` is set: a ring
// spreads from the tap and the pointer presses down a little
type Key = { at: number; x: number; y: number; tap?: boolean };
function Pointer({ t, keys }: { t: number; keys: Key[] }): ReactElement | null {
  if (t < keys[0].at - 400) return null;
  let x = keys[0].x, y = keys[0].y;
  for (let j = 1; j < keys.length; j++) {
    const a = keys[j - 1], b = keys[j];
    if (t >= b.at) { x = b.x; y = b.y; continue; }
    if (t >= a.at) { const f = ease((t - a.at) / (b.at - a.at)); x = a.x + (b.x - a.x) * f; y = a.y + (b.y - a.y) * f; }
    break;
  }
  const press = keys.some(k => k.tap && t >= k.at && t < k.at + 200) ? 0.86 : 1;
  return (
    // (it fades away a second after its last move)
    <g opacity={Math.min(seg(t, keys[0].at - 400, keys[0].at), 1 - seg(t, keys[keys.length - 1].at + 900, keys[keys.length - 1].at + 1400))} pointerEvents="none">
      {keys.filter(k => k.tap && t >= k.at && t < k.at + 650).map(k => {
        const f = (t - k.at) / 650;
        return <circle key={k.at} cx={k.x} cy={k.y} r={6 + 24 * f} fill="none" stroke="#e6f6ff" strokeWidth={2.5} opacity={1 - f} />;
      })}
      <g transform={`translate(${x} ${y}) scale(${press})`}>
        <path d="M0 0L0 25L6.6 19.2L11.2 29L15.8 27L11.4 17.4L19.6 17.4Z" fill="#f3f7fa" stroke="#0b151b" strokeWidth={1.7} strokeLinejoin="round" filter="url(#tourShadow)" />
      </g>
    </g>
  );
}
// A rounded box with words: a button, a chip, a card. `on`: lit in its colour
function Pill({ x, y, w, h, label, c = CY, on = 0, fs = 16, op = 1, r = 9 }: { x: number; y: number; w: number; h: number; label: string; c?: string; on?: number; fs?: number; op?: number; r?: number }): ReactElement {
  return (
    <g opacity={op}>
      <rect x={x} y={y} width={w} height={h} rx={r} fill="url(#tourCard)" stroke={on > 0.01 ? c : '#2c3d47'} strokeWidth={on > 0.01 ? 2 : 1.3} />
      {on > 0.01 && <rect x={x} y={y} width={w} height={h} rx={r} fill={c} opacity={0.16 * on} filter="url(#tourGlow)" />}
      <text x={x + w / 2} y={y + h / 2 + fs * 0.36} fontSize={fs} fontWeight={800} textAnchor="middle" fill={on > 0.5 ? c : '#cfdae2'}>{label}</text>
    </g>
  );
}
// (a moment between a and b: 1 inside, eased at the edges)
const during = (t: number, a: number, b: number, d = 250) => Math.min(seg(t, a, a + d), 1 - seg(t, b, b + d));

// ——— 2 · Grades: the three schools, the grades, the topics ———
const SCHOOLS = [
  { n: 'Elementary', g: 'Grades 1–5', m: '+  −  ×  ÷', c: CY },
  { n: 'Middle', g: 'Grades 6–8', m: 'ax + b = 0', c: AMB },
  { n: 'High', g: 'Grades 9–12', m: 'a² + b² = c²', c: '#e8679b' },
];
function Grades({ t }: { t: number }): ReactElement {
  const chosen = seg(t, 3300, 3700);
  const grade = seg(t, 5800, 6100);
  return (
    <g fontFamily={FONT}>
      <path d="M30 168 C 140 150, 340 186, 450 168" fill="none" stroke="#3a4b55" strokeWidth={5} strokeLinecap="round" strokeDasharray="1 11"
        opacity={seg(t, 0, 500)} />
      {SCHOOLS.map((sc, j) => {
        const x = 18 + j * 150, inn = seg(t, 500 + j * 350, 1000 + j * 350);
        const lit = j === 0 ? chosen : 0;
        const dim = j === 0 ? 1 : 1 - 0.6 * chosen;
        return (
          <g key={sc.n} opacity={inn * dim} transform={`translate(0 ${(1 - inn) * 16})`}>
            <rect x={x} y={34} width={144} height={118} rx={14} fill="url(#tourCard)" stroke={lit > 0.01 ? sc.c : '#2c3d47'} strokeWidth={lit > 0.01 ? 2.4 : 1.4} />
            {lit > 0.01 && <rect x={x} y={34} width={144} height={118} rx={14} fill={sc.c} opacity={0.12 * lit} filter="url(#tourGlow)" />}
            <text x={x + 72} y={70} fontSize={20} fontWeight={900} textAnchor="middle" fill={sc.c}>{sc.n}</text>
            <text x={x + 72} y={94} fontSize={14} fontWeight={700} textAnchor="middle" fill="#9fb0bd">{sc.g}</text>
            <text x={x + 72} y={130} fontSize={18} fontWeight={800} textAnchor="middle" fill={INK}>{sc.m}</text>
          </g>
        );
      })}
      {[1, 2, 3, 4, 5].map((g, j) => {
        const inn = seg(t, 3800 + j * 140, 4200 + j * 140), lit = g === 3 ? grade : 0;
        const cx = 140 + j * 50;
        return (
          <g key={g} opacity={inn} transform={`translate(${cx} 222) scale(${0.6 + 0.4 * inn}) translate(${-cx} -222)`}>
            <circle cx={cx} cy={222} r={20} fill={lit > 0.01 ? CY : 'url(#tourCard)'} fillOpacity={lit > 0.01 ? 0.9 * lit : 1} stroke={lit > 0.01 ? CY : '#3a4b55'} strokeWidth={2} filter={lit > 0.5 ? 'url(#tourGlow)' : undefined} />
            <text x={cx} y={229} fontSize={20} fontWeight={900} textAnchor="middle" fill={lit > 0.5 ? '#06222a' : INK}>{g}</text>
          </g>
        );
      })}
      <text x={240} y={190} fontSize={14} fontWeight={700} textAnchor="middle" fill="#7d8a96" opacity={seg(t, 3800, 4300)} letterSpacing="0.14em">YOUR GRADE</text>
      {['Addition', 'Subtraction', 'Multiplication', 'Fractions'].map((n, j) => {
        const w = [96, 112, 132, 98][j], x = [8, 110, 228, 366][j] + 2;
        return <Pill key={n} x={x} y={278} w={w} h={40} label={n} fs={15} op={seg(t, 6400 + j * 260, 6900 + j * 260)} c={[CY, '#ff5c93', '#4ade80', '#ff7a45'][j]} on={j === 3 ? seg(t, 8800, 9100) : 0} />;
      })}
      <text x={240} y={262} fontSize={14} fontWeight={700} textAnchor="middle" fill="#7d8a96" opacity={seg(t, 6400, 6900)} letterSpacing="0.14em">YOUR TOPIC</text>
      <Pointer t={t} keys={[{ at: 2400, x: 440, y: 330 }, { at: 3200, x: 92, y: 110 }, { at: 3300, x: 92, y: 110, tap: true }, { at: 5600, x: 242, y: 228 }, { at: 5800, x: 242, y: 228, tap: true }, { at: 8600, x: 418, y: 302 }, { at: 8800, x: 418, y: 302, tap: true }]} />
    </g>
  );
}

// ——— 3 · Buttons: Learn, Show me, Try it, Test; then the road button and Log out ———
const ACTS = [
  { n: 'Learn', d: 'The idea, simply.', at: 1500 },
  { n: 'Show me', d: 'An example, step by step.', at: 3900 },
  { n: 'Try it', d: 'Your turn, with a hint.', at: 6300 },
  { n: 'Test', d: 'Timed, with a score.', at: 8800 },
];
const ActIcon = ({ k, x, y, c }: { k: number; x: number; y: number; c: string }) => (
  <g transform={`translate(${x} ${y})`} fill="none" stroke={c} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
    {k === 0 && <><path d="M-14 -10h11a3 3 0 0 1 3 3v19a3 3 0 0 0-3-3h-11z" /><path d="M14 -10H3a3 3 0 0 0-3 3v19a3 3 0 0 1 3-3h11z" /></>}
    {k === 1 && <><path d="M-16 0c4-7 9-10 16-10s12 3 16 10c-4 7-9 10-16 10s-12-3-16-10z" /><circle cx={0} cy={0} r={4.5} fill={c} /></>}
    {k === 2 && <><path d="M-11 11l3-9 14-14 6 6-14 14z" /><path d="M2 -8l6 6" /></>}
    {k === 3 && <><circle cx={0} cy={2} r={11} /><path d="M0 2v-6M-4 -14h8M0 -14v3" /></>}
  </g>
);
function Buttons({ t }: { t: number }): ReactElement {
  const cardsIn = seg(t, 0, 600);
  const lit = (j: number) => during(t, ACTS[j].at, j < 3 ? ACTS[j + 1].at - 100 : 11200);
  const bar = seg(t, 11200, 11800);
  const dialog = during(t, 13900, 16600, 300);
  return (
    <g fontFamily={FONT}>
      <g opacity={cardsIn}>
        {['Addition', 'Subtraction', 'Multiplication', 'Division'].map((n, j) => <Pill key={n} x={20 + j * 112} y={24} w={104} h={32} label={n} fs={13} r={7} c={CY} on={j === 0 ? 1 : 0} />)}
        {ACTS.map((a, j) => {
          const l = lit(j), x = 20 + j * 112;
          return (
            <g key={a.n} transform={`translate(0 ${-6 * l})`}>
              <rect x={x} y={76} width={104} height={104} rx={14} fill="url(#tourCard)" stroke={l > 0.01 ? AMB : '#2c3d47'} strokeWidth={l > 0.01 ? 2.4 : 1.4} />
              {l > 0.01 && <rect x={x} y={76} width={104} height={104} rx={14} fill={AMB} opacity={0.14 * l} filter="url(#tourGlow)" />}
              <ActIcon k={j} x={x + 52} y={116} c={l > 0.5 ? AMB : '#cfdae2'} />
              <text x={x + 52} y={160} fontSize={17} fontWeight={900} textAnchor="middle" fill={l > 0.5 ? AMB : INK}>{a.n}</text>
            </g>
          );
        })}
      </g>
      {ACTS.map((a, j) => <text key={a.n} x={240} y={222} fontSize={20} fontWeight={800} textAnchor="middle" fill={INK} opacity={lit(j)}>{a.d}</text>)}
      <g opacity={bar}>
        <line x1={20} x2={460} y1={262} y2={262} stroke="#22313a" strokeWidth={1.5} />
        <Pill x={20} y={282} w={124} h={40} label="‹ Roadmap" fs={16} c="#a5f3fc" on={during(t, 12100, 13500)} />
        <Pill x={346} y={282} w={114} h={40} label="Log out" fs={16} c="#f87171" on={during(t, 13700, 16600)} />
        <text x={150} y={252} fontSize={15} fontWeight={700} fill="#a5f3fc" opacity={during(t, 12200, 13500)}>Back to your grades</text>
      </g>
      {dialog > 0 && <rect x={0} y={0} width={480} height={360} fill="#0a1317" opacity={0.6 * dialog} />}
      {dialog > 0 && (
        <g opacity={dialog} transform={`translate(0 ${(1 - dialog) * 10})`}>
          <rect x={150} y={176} width={244} height={90} rx={12} fill="#13232b" stroke="#f87171" strokeWidth={1.6} filter="url(#tourShadow)" />
          <text x={272} y={206} fontSize={16} fontWeight={800} textAnchor="middle" fill={INK}>Log out now?</text>
          <Pill x={172} y={220} w={92} h={32} label="Stay" fs={14} r={7} c={CY} on={1} />
          <Pill x={282} y={220} w={92} h={32} label="Log out" fs={14} r={7} c="#f87171" />
        </g>
      )}
      <Pointer t={t} keys={[{ at: 1200, x: 100, y: 166 }, { at: 1500, x: 100, y: 166, tap: true }, { at: 3700, x: 212, y: 166 }, { at: 3900, x: 212, y: 166, tap: true }, { at: 6100, x: 324, y: 166 }, { at: 6300, x: 324, y: 166, tap: true }, { at: 8600, x: 436, y: 166 }, { at: 8800, x: 436, y: 166, tap: true }, { at: 11900, x: 82, y: 304 }, { at: 12100, x: 82, y: 304, tap: true }, { at: 13500, x: 404, y: 304 }, { at: 13700, x: 404, y: 304, tap: true }, { at: 15400, x: 218, y: 238 }, { at: 15600, x: 218, y: 238, tap: true }]} />
    </g>
  );
}

// ——— 4 · Explain: 63 − 28 step by step; Pause, back a step, forward, say it again ———
function Explain({ t }: { t: number }): ReactElement {
  const tens = 214, ones = 266, minus = 160;
  const pausedAt = during(t, 4000, 7600, 120);
  // the steps shown: 1 borrow (1000), 2 the ones (2600), back to 1 (5200–6400), 3 the tens (8200)
  const step = t < 1000 ? 0 : t < 2600 ? 1 : t < 5200 ? 2 : t < 6400 ? 1 : t < 8200 ? 2 : 3;
  const said = ['', '3 is smaller than 8: borrow 1 ten.', '13 − 8 = 5', '5 − 2 = 3. The answer is 35.'][step];
  const hiOnes = step === 1 || step === 2 ? 1 : 0, hiTens = step === 3 ? 1 : 0;
  const btns = [
    { x: 150, l: 'Back', at: 5200 }, { x: 210, l: pausedAt > 0.5 ? 'Play' : 'Pause', at: 4000 }, { x: 270, l: 'Next', at: 6400 }, { x: 330, l: 'Again', at: 9600 },
  ];
  return (
    <g fontFamily={FONT}>
      <text x={240} y={40} fontSize={19} fontWeight={800} textAnchor="middle" fill={AMB}>{said}</text>
      <rect x={ones - 26} y={64} width={52} height={210} rx={12} fill={CY} opacity={0.13 * hiOnes} />
      <rect x={tens - 26} y={64} width={52} height={210} rx={12} fill={CY} opacity={0.13 * hiTens} />
      <g fontSize={56} fontWeight={800} textAnchor="middle" fill={INK}>
        <text x={tens} y={130} opacity={step >= 1 ? 0.45 : 1}>6</text><text x={ones} y={130}>3</text>
        <text x={minus} y={192}>−</text><text x={tens} y={192}>2</text><text x={ones} y={192}>8</text>
      </g>
      {step >= 1 && <g fontWeight={800} fill={AMB} textAnchor="middle">
        <path d={`M${tens - 16} 120 L${tens + 13} 97`} stroke={AMB} strokeWidth={3} strokeLinecap="round" />
        <text x={tens + 2} y={80} fontSize={24}>5</text>
        <text x={ones - 19} y={100} fontSize={20}>1</text>
      </g>}
      <rect x={minus - 26} y={208} width={ones + 26 - minus + 26} height={4} rx={2} fill="#9fb0bd" />
      <g fontSize={56} fontWeight={800} textAnchor="middle" fill={CY} filter="url(#tourGlow)">
        {step >= 2 && <text x={ones} y={266}>5</text>}
        {step >= 3 && <text x={tens} y={266}>3</text>}
      </g>
      {pausedAt > 0 && <g opacity={pausedAt}><rect x={344} y={84} width={96} height={30} rx={15} fill="#4a3a10" stroke={AMB} /><text x={392} y={104} fontSize={14} fontWeight={800} textAnchor="middle" fill="#fef3c7">Paused</text></g>}
      {btns.map((b, j) => {
        const on = during(t, b.at, b.at + 500, 120);
        return (
          <g key={j}>
            <circle cx={b.x} cy={312} r={21} fill="url(#tourCard)" stroke={on > 0.01 ? AMB : '#3a4b55'} strokeWidth={on > 0.01 ? 2.4 : 1.6} />
            <g transform={`translate(${b.x} 312)`} fill={INK} stroke={INK} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
              {j === 0 && <path d="M5 -8L-4 0L5 8" fill="none" />}
              {j === 1 && (pausedAt > 0.5 ? <path d="M-4 -8L8 0L-4 8Z" stroke="none" /> : <path d="M-4 -7v14M4 -7v14" fill="none" />)}
              {j === 2 && <path d="M-5 -8L4 0L-5 8" fill="none" />}
              {j === 3 && <><path d="M-7 1a7 7 0 1 0 2.2-5.6" fill="none" /><path d="M-6 -9v4.6h4.6" fill="none" /></>}
            </g>
            <text x={b.x} y={349} fontSize={13} fontWeight={700} textAnchor="middle" fill="#9fb0bd">{b.l}</text>
          </g>
        );
      })}
      <Pointer t={t} keys={[{ at: 3500, x: 300, y: 250 }, { at: 3900, x: 222, y: 302 }, { at: 4000, x: 222, y: 302, tap: true }, { at: 5000, x: 162, y: 302 }, { at: 5200, x: 162, y: 302, tap: true }, { at: 6200, x: 282, y: 302 }, { at: 6400, x: 282, y: 302, tap: true }, { at: 7400, x: 222, y: 302 }, { at: 7600, x: 222, y: 302, tap: true }, { at: 9400, x: 342, y: 302 }, { at: 9600, x: 342, y: 302, tap: true }]} />
    </g>
  );
}

// ——— 5 · Voice: on / off, the voice menu, Aa (voice only) ———
const VUC = ['#4ade80', '#4ade80', '#4ade80', '#facc15', '#f87171'];
function Voice({ t }: { t: number }): ReactElement {
  const menu = during(t, 2300, 4300, 200);
  const picked = t >= 3800;
  const words = 1 - during(t, 6000, 8400, 400);
  const off = seg(t, 9800, 10000);
  const W1 = ['7', 'plus', '8', 'is', '15.'], W2 = ['We', 'write', '5', 'and', 'carry', 'the', '1.'];
  const all = [...W1, ...W2];
  const k = off > 0.5 ? -1 : Math.floor(((t % 4200) / 4200) * (all.length + 2));
  let n = 0;
  const line = (ws: string[], y: number) => (
    <text x={92} y={y} fontSize={22} fontWeight={600} fill="#d6e2ea">
      {ws.flatMap(w => {
        const i = n++;
        return [
          // (it. 765) said: green, as in the app — no underline
          <tspan key={i} fill={i <= k ? 'url(#tourSaid)' : undefined} fontWeight={i <= k ? 700 : undefined}>{w}</tspan>,
          ' ',
        ];
      })}
    </text>
  );
  const beat = Math.floor(t / 150);
  const lit = off > 0.5 ? 0 : 2 + ((beat * 7) % 4);
  return (
    <g fontFamily={FONT}>
      <rect x={60} y={58} width={360} height={170} rx={16} fill="#0d181d" stroke="#2a3d46" strokeWidth={1.5} />
      {/* Aa, the speaker, ▾ */}
      <g>
        <circle cx={92} cy={88} r={15} fill="#16262d" stroke="#22d3ee" strokeOpacity={0.4} />
        <text x={92} y={93} fontSize={13} fontWeight={800} textAnchor="middle" fill="#cfdae2">Aa</text>
        {words < 0.5 && <path d="M83 97L101 79" stroke="#ff4d4d" strokeWidth={2} strokeLinecap="round" />}
        <circle cx={128} cy={88} r={15} fill="#16262d" stroke="#22d3ee" strokeOpacity={0.4} />
        <path d="M120 85h3.5l4.5-4v14l-4.5-4H120z" fill={off > 0.5 ? '#71717a' : '#86efa3'} />
        {off < 0.5 ? <path d="M131 84a5 5 0 0 1 0 8M133.5 81a9 9 0 0 1 0 14" fill="none" stroke="#86efa3" strokeWidth={1.6} strokeLinecap="round" />
          : <g><circle cx={137} cy={78} r={6} fill="#ef4444" /><path d="M134.5 75.5l5 5M139.5 75.5l-5 5" stroke="#fff" strokeWidth={1.5} strokeLinecap="round" /></g>}
        <path d="M152 85l4.5 4.5 4.5-4.5" fill="none" stroke="#cfdae2" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <text x={404} y={94} fontSize={14} fontWeight={700} textAnchor="end" fill="#7d8a96">{picked ? 'Voice: Bella' : 'Voice: Heart'}</text>
      <g opacity={words}>{line(W1, 150)}{line(W2, 186)}</g>
      {words < 0.99 && (
        <g opacity={1 - words} transform="translate(240 165)">
          <path d="M-30 -8h8l10-9v34l-10-9h-8z" fill="#a5f3fc" />
          {VUC.map((c, j) => {
            const r = 10 + j * 8, a = (40 * Math.PI) / 180;
            return <path key={j} d={`M${-8 + r * Math.cos(a)} ${-r * Math.sin(a)}A${r} ${r} 0 0 1 ${-8 + r * Math.cos(a)} ${r * Math.sin(a)}`} fill="none" stroke={c} strokeWidth={3.4} strokeLinecap="round" opacity={j < lit ? 1 : 0.12} />;
          })}
          <text x={0} y={58} fontSize={15} fontWeight={700} textAnchor="middle" fill="#7d8a96">Voice only</text>
        </g>
      )}
      {menu > 0 && (
        <g opacity={menu} transform={`translate(0 ${(1 - menu) * -8})`}>
          <rect x={140} y={106} width={150} height={150} rx={10} fill="#14232c" stroke="#22d3ee" strokeOpacity={0.5} filter="url(#tourShadow)" />
          <text x={152} y={126} fontSize={11} fontWeight={800} fill="#22d3ee" letterSpacing="0.1em">NATURAL VOICES</text>
          {['Heart', 'Bella', 'Nicole', 'Samantha'].map((v, j) => {
            const sel = picked ? j === 1 : j === 0;
            return (
              <g key={v}>
                {sel && <rect x={146} y={134 + j * 28} width={138} height={24} rx={5} fill="#22d3ee" opacity={0.2} />}
                <text x={156} y={151 + j * 28} fontSize={15} fontWeight={600} fill={sel ? '#a5f3fc' : '#e4e4e7'}>{v}</text>
              </g>
            );
          })}
        </g>
      )}
      <text x={240} y={290} fontSize={18} fontWeight={800} textAnchor="middle" fill={AMB}>
        {t < 2200 ? 'The words light up as they are said.' : t < 5600 ? 'Pick the voice you like.' : t < 9600 ? 'Aa: only the voice, or the words too.' : 'The speaker: my voice on or off.'}
      </text>
      <Pointer t={t} keys={[{ at: 1700, x: 300, y: 330 }, { at: 2200, x: 162, y: 96 }, { at: 2300, x: 162, y: 96, tap: true }, { at: 3600, x: 196, y: 172 }, { at: 3800, x: 196, y: 172, tap: true }, { at: 5800, x: 103, y: 99 }, { at: 6000, x: 103, y: 99, tap: true }, { at: 8200, x: 103, y: 99 }, { at: 8400, x: 103, y: 99, tap: true }, { at: 9600, x: 139, y: 99 }, { at: 9800, x: 139, y: 99, tap: true }]} />
    </g>
  );
}

// ——— 6 · Account: share it with a friend, sign up (a username or an email; the younger ones with a grown-up); How to use
//     in every grade (it. 796, Julian: an invitation as apps make it, not "show it to your mom or dad"; "Happy learning!") ———
function Account({ t }: { t: number }): ReactElement {
  const card = seg(t, 0, 600);
  const mail = 'ana.p@mail.com';
  const typed = mail.slice(0, Math.max(0, Math.min(mail.length, Math.floor((t - 1400) / 110))));
  const dots = Math.max(0, Math.min(8, Math.floor((t - 3200) / 90)));
  const done = seg(t, 4600, 5000);
  const how = seg(t, 6000, 6600);
  const bye = seg(t, 8600, 9300);
  return (
    <g fontFamily={FONT}>
      <g opacity={card * (1 - 0.92 * bye)}>
        <rect x={28} y={40} width={218} height={250} rx={16} fill="url(#tourCard)" stroke="#2c4a52" strokeWidth={1.5} />
        <text x={48} y={76} fontSize={20} fontWeight={900} fill={INK}>Create account</text>
        <g opacity={seg(t, 600, 1000)}>
          <rect x={48} y={90} width={84} height={22} rx={11} fill="none" stroke="#4ade80" strokeOpacity={0.6} /><text x={90} y={106} fontSize={12} fontWeight={700} textAnchor="middle" fill="#9fc">username</text>
          <rect x={138} y={90} width={70} height={22} rx={11} fill="none" stroke="#4ade80" strokeOpacity={0.6} /><text x={173} y={106} fontSize={12} fontWeight={700} textAnchor="middle" fill="#9fc">or email</text>
        </g>
        <rect x={48} y={124} width={178} height={36} rx={9} fill="#0b1418" stroke={t > 1300 && t < 3100 ? '#3b82f6' : '#2c4a52'} strokeWidth={1.6} />
        <text x={60} y={148} fontSize={15} fill="#cbd5e1">{typed}{t > 1300 && t < 3100 && Math.floor(t / 400) % 2 ? '|' : ''}</text>
        <rect x={48} y={172} width={178} height={36} rx={9} fill="#0b1418" stroke={t > 3100 && t < 4300 ? '#3b82f6' : '#2c4a52'} strokeWidth={1.6} />
        <text x={60} y={196} fontSize={18} fill="#cbd5e1" letterSpacing="2">{'•'.repeat(dots)}</text>
        <rect x={48} y={226} width={178} height={40} rx={10} fill={done > 0.5 ? '#1f6b3a' : '#7b838f'} />
        <text x={137} y={252} fontSize={16} fontWeight={900} textAnchor="middle" fill={done > 0.5 ? '#d9ffe6' : '#111827'}>{done > 0.5 ? '✓ Ready!' : 'Create account'}</text>
      </g>
      <g opacity={how * (1 - 0.92 * bye)} transform={`translate(0 ${(1 - how) * 12})`}>
        <circle cx={360} cy={118} r={34} fill="url(#tourCard)" stroke={AMB} strokeWidth={2.4} filter="url(#tourGlow)" />
        <g transform={`translate(360 118) rotate(${t / 30})`}>
          <circle r={22} fill="none" stroke={AMB} strokeWidth={2} strokeOpacity={0.6} />
          <path d="M0 -17L5 0L0 17L-5 0Z" fill={AMB} /><path d="M0 -17L5 0H-5Z" fill="#fff4cf" />
        </g>
        <text x={360} y={180} fontSize={18} fontWeight={900} textAnchor="middle" fill={AMB}>How to use</text>
        <text x={360} y={204} fontSize={14} fontWeight={700} textAnchor="middle" fill="#9fb0bd">in every grade,</text>
        <text x={360} y={222} fontSize={14} fontWeight={700} textAnchor="middle" fill="#9fb0bd">with examples</text>
      </g>
      {bye > 0 && (
        <g opacity={bye} textAnchor="middle">
          <text x={240} y={162} fontSize={40} fontWeight={900} fill="url(#tourHappy)">Happy learning!</text>
          <text x={240} y={196} fontSize={14} fontWeight={700} fill="#9fc3d1" letterSpacing="0.1em">SHARE IT WITH A FRIEND · SIGN UP IN A MINUTE</text>
        </g>
      )}
      <Pointer t={t} keys={[{ at: 1000, x: 200, y: 330 }, { at: 1300, x: 150, y: 146 }, { at: 1350, x: 150, y: 146, tap: true }, { at: 3000, x: 150, y: 194 }, { at: 3100, x: 150, y: 194, tap: true }, { at: 4400, x: 140, y: 250 }, { at: 4600, x: 140, y: 250, tap: true }, { at: 5800, x: 380, y: 140 }, { at: 6000, x: 380, y: 140, tap: true }]} />
    </g>
  );
}

export const SCENES: Scene[] = [
  { chapter: 0, minMs: 13500, Visual: Opening, sync: [['Numbers', 0], ['Pictures', 4300], ['why', 8100], ['this', 11300]],
    say: 'Numbers that move. A voice that explains every step. Pictures that show you why. From grade 1 all the way to grade 12, this is Math Explorer.' },
  { chapter: 1, minMs: 10500, Visual: Grades, sync: [['First', 0], ['Elementary', 3200], ['high', 5600], ['Then', 6400], ['fractions', 8700]],
    say: 'First, pick your school and your grade. Elementary, middle or high school. Then pick a topic: adding in columns, fractions, equations, graphs. It is all there.' },
  { chapter: 2, minMs: 17000, Visual: Buttons, sync: [['Every', 0], ['Learn', 1450], ['Show', 3850], ['Try', 6250], ['Test', 8750], ['Roadmap', 12050], ['Log', 13650]],
    say: 'Every topic has four buttons. Learn gives you the idea. Show me works an example, step by step. Try it is your turn, with a hint if you need one. Test is timed, with a score at the end. The Roadmap button takes you back to your grades, and Log out always asks you first.' },
  { chapter: 3, minMs: 11500, Visual: Explain, sync: [['Every', 0], ['Pause', 3950], ['back', 5150], ['forward', 6350], ['You', 7550], ['hear', 9550]],
    say: 'Every step is explained. Missed something? Press Pause. Go back a step, then forward again. You can hear it again as many times as you want.' },
  { chapter: 4, minMs: 11500, Visual: Voice, sync: [['The', 0], ['Pick', 2250], ['Press', 5950], ['again', 8350], ['speaker', 9750]],
    say: 'The words light up as I say them. Pick the voice you like best. Only want to listen? Press Aa to hide the words, and press it again to bring them back. The speaker turns my voice on or off.' },
  { chapter: 5, minMs: 10500, Visual: Account, sync: [['Like', 0], ['username', 1300], ['Every', 5950], ['Happy', 8550]],
    say: 'Like it? Share it with a friend. Sign up with a username or an email — younger students, ask a grown-up to help. Every grade has its own How to use, with examples. Happy learning!' },
];
