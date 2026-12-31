// (it. 997) which written word the voice is naming: the board's words are read from the page (its formula lines and the
// labels on its shape), and each said word is looked for there

export type Tone = 'explain' | 'shape' | 'check' | 'result';
export interface Token { node: Text; from: number; to: number; text: string; line: number; result: boolean }
// (it. 1027) `first`: the sentence is about the figure (data-wand-first on it) — its words are looked for there before the lines
export interface Board { lines: Token[][]; figure: Token[]; first?: boolean }

const PIECE = /\d+(?:\.\d+)?|\p{L}+|[=·≈+−÷²³π√∞≤≥<>∩∪∅]/gu;
const shown = (el: Element | null, stop: Element): boolean => {
  for (let e = el; e && e !== stop; e = e.parentElement) {
    const s = getComputedStyle(e);
    if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) < 0.1) return false;
    // (the words for screen readers only: not on the screen)
    if (e.classList.contains('sr-only')) return false;
  }
  return true;
};
const tokensOf = (root: Element, line: number, zone: Element): Token[] => {
  const out: Token[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
    if (!n.data.trim() || !shown(n.parentElement, zone) || n.parentElement?.closest('[data-wand-skip]')) continue;
    const result = !!n.parentElement?.closest('[data-wand-result]');
    for (const m of n.data.matchAll(PIECE)) out.push({ node: n, from: m.index, to: m.index + m[0].length, text: m[0], line, result });
  }
  return out;
};
export function readBoard(view: Element): Board {
  const lines: Token[][] = [];
  for (const zone of view.querySelectorAll('[data-wand-zone="lines"]')) {
    for (const child of zone.children) {
      const t = shown(child, zone) ? tokensOf(child, lines.length, zone) : [];
      if (t.length) lines.push(t);
    }
  }
  const figure = [...view.querySelectorAll('[data-wand-zone="figure"]')].flatMap(z => [...z.querySelectorAll('text')].flatMap(t => (shown(t, z) ? tokensOf(t, -1, z) : [])));
  return { lines, figure, first: !!view.querySelector('[data-wand-zone="figure"][data-wand-first]') };
}

// what a said word may be written as
const SAID: Record<string, string[]> = {
  equals: ['='], plus: ['+'], minus: ['−'], times: ['·'], squared: ['²'], cubed: ['³'], pi: ['π'], root: ['√'], about: ['≈'],
  volume: ['Volume', 'V'], area: ['area', 'B'], base: ['Base', 'base', 'B'], height: ['height', 'h'], radius: ['radius', 'r'],
  diagonal: ['diagonal', 'd', 'D'], edge: ['Edge', 'edge', 'a', 'e'], slanted: ['Slanted', 's'], side: ['side', 'a'],
  cylinder: ['Cylinder', 'cylinder'], cone: ['Cone', 'cone'], sphere: ['Sphere', 'sphere'], cube: ['Cube', 'cube'], pyramid: ['pyramid', 'Pyramid'],
  pythagoras: ['Pythagoras'], box: ['box'], circle: ['circle', 'base'], layers: ['height', 'h'],
  one: ['1'], two: ['2'], three: ['3'], four: ['4'],
  // (it. 1029) two intervals: what they share, the gap, both together
  share: ['share'], shares: ['share'], touch: ['share', 'gap'], gap: ['gap'], nothing: ['gap'], intersection: ['∩'], union: ['∪'], together: ['whole'],
  // (it. 1030) functions, systems, equations, Pythagoras: the words of their lines
  slope: ['Slope', 'slope'], linear: ['linear'], nonlinear: ['nonlinear'], straight: ['straight'], curve: ['curve'], legs: ['Legs'], hypotenuse: ['Hypotenuse', 'c'], check: ['Check'], solution: ['Solution', 'solution'], solutions: ['solutions'], graph: ['Graph'], substitution: ['Substitution'], elimination: ['Elimination'], divide: ['÷'], line: ['Line'],
  // (it. 1028) an interval's parts
  piece: ['between'], every: ['between'], bracket: ['bracket'], infinity: ['∞'],
  // (it. 1027) the parts of a net: names written on it only for the wand (solNets, `say`)
  circles: ['circles'], unrolls: ['side'], rolls: ['side'], rectangle: ['side'], slice: ['side'], top: ['top'], bottom: ['bottom'], sides: ['sides'], tip: ['tip'], square: ['square'], triangle: ['triangle'], triangles: ['triangle'],
};
const LETTERS = new Set(['x', 'y', 'f', 'c', 'A', 'a', 'b', 'h', 'r', 'd', 'D', 'R', 'e', 's', 'B', 'V', 'π', 'M', 'O']);

// the i-th word of the sentence(s): the written words it may be, or none
export function wanted(words: string[], i: number): string[] {
  const raw = words[i] ?? '';
  const bare = raw.replace(/^[("“]+|[).,;:!?…"”]+$/g, '');
  if (!bare) return [];
  const out: string[] = [];
  // (it. 1028) "−2": the number with its minus
  if (/^−\d+(?:\.\d+)?$/.test(bare)) return [bare];
  if (/^−?∞$/.test(bare)) return ['∞'];
  // (it. 1224) "negative 5": both words mean the −5 that is written, not a 5
  const below = (/^negative$/i.test(bare) ? words[i + 1] ?? '' : /^negative$/i.test(words[i - 1] ?? '') ? bare : '').match(/^\d+(?:\.\d+)?/);
  if (below) return [`−${below[0]}`];
  const num = bare.match(/^(\d+(?:\.\d+)?)(?:\/(\d+))?(π)?$/);
  if (num) return [num[1], ...(num[2] ? [num[2]] : [])];
  if (bare.length === 1) {
    if (/[=·≈+−π²³√≤≥<>∩∪∅]/.test(bare)) return [bare];
    // ("a cylinder" is not the edge a: only where a formula's letter is meant)
    const prev = (words[i - 1] ?? '').toLowerCase(), next = words[i + 1] ?? '';
    if (bare === 'a' && !/^(edge|side|edges|=|·|\+)$/.test(prev) && !/^[=·²,+]/.test(next) && !/^a[.,:=]/.test(raw)) return [];
    if (LETTERS.has(bare)) return [bare];
    return [];
  }
  const low = bare.toLowerCase();
  if (SAID[low]) out.push(...SAID[low]);
  const power = bare.match(/^(.*?)([²³])$/);
  if (power) return [power[1], power[2]];
  if (/π$/.test(bare)) out.push('π');
  return out;
}

// (it. 1013, Julian) a sentence that IS one of the board's lines, read out loud: every word is pointed at where it is written
const aloud = (board: Board, words: string[], i: number): Token | null | undefined => {
  const said = words.flatMap((w, k) => (w.match(PIECE) ?? []).map(p => ({ p, k })));
  if (said.length < 3) return undefined;
  const line = board.lines.find(l => l.length === said.length && l.every((t, k) => t.text === said[k].p));
  return line ? line[said.findIndex(x => x.k === i)] ?? null : undefined;
};

// (it. 1013, Julian: "24π — the light held only half of the π": "all of what the wand is on") the whole term a word is part
// of: what is written together, with no space or sign (= ≈ ·) between — "24π", "r²", a fraction with its π, a root with
// what is under it; on a shape the whole label ("h = 7")
type Part = Element | [node: Text, from: number, to: number];
const PUNCT = /^[()[\],.:;!?…]+$/;
export function termOf(t: Token): Part[] {
  const label = t.node.parentElement?.closest('text');
  if (label) return [label];
  if (t.node.parentElement?.closest('[data-wand-op]')) return [[t.node, t.from, t.to]];
  let unit: Element | null = null;
  for (let e = t.node.parentElement?.closest('[data-wand-unit]') ?? null; e; e = e.parentElement?.closest('[data-wand-unit]') ?? null) unit = e;
  let a = t.from, b = t.to;
  const s = t.node.data, stop = /[\s=≈·]/;
  if (!unit) {
    while (a > 0 && !stop.test(s[a - 1])) a--;
    while (b < s.length && !stop.test(s[b])) b++;
    while (a < t.from && PUNCT.test(s[a])) a++;
    while (b > t.to && PUNCT.test(s[b - 1])) b--;
  }
  const parts: Part[] = [unit ?? [t.node, a, b]];
  const isUnit = (n: Node | null): n is Element => n instanceof Element && n.hasAttribute('data-wand-unit');
  // to the right: what follows at once
  for (let n: Node | null = unit ?? (b === s.length ? t.node : null); n;) {
    const x: Node | null = n.nextSibling;
    if (isUnit(x)) { parts.push(x); n = x; continue; }
    if (!(x instanceof Text)) break;
    const m = (isUnit(n) ? /^\s*π/ : /^[^\s=≈·()[\],:;]+/).exec(x.data);
    if (!m) break;
    parts.push([x, 0, m[0].length]);
    n = m[0].length === x.data.length ? x : null;
  }
  // to the left (a π after its number, or after its fraction)
  for (let n: Node | null = unit ?? (s.slice(0, a).trim() ? null : t.node), gap = !unit && a > 0; n;) {
    const x: Node | null = n.previousSibling;
    if (isUnit(x) && (!gap || s[a] === 'π')) { parts.push(x); n = x; gap = false; continue; }
    if (gap || !(x instanceof Text)) break;
    const m = /[^\s=≈·()[\],:;]+$/.exec(x.data);
    if (!m) break;
    parts.push([x, m.index, x.data.length]);
    n = m.index === 0 ? x : null;
  }
  return parts;
}
export function termBox(parts: Part[]): DOMRect {
  const boxes = parts.map(p => {
    if (p instanceof Element) return p.getBoundingClientRect();
    const r = document.createRange();
    r.setStart(p[0], Math.min(p[1], p[0].data.length));
    r.setEnd(p[0], Math.min(p[2], p[0].data.length));
    return r.getBoundingClientRect();
  }).filter(q => q.width && q.height);
  if (!boxes.length) return new DOMRect();
  const l = Math.min(...boxes.map(q => q.left)), t = Math.min(...boxes.map(q => q.top));
  return new DOMRect(l, t, Math.max(...boxes.map(q => q.right)) - l, Math.max(...boxes.map(q => q.bottom)) - t);
}

// (it. 1225) "negative 4, 2": the two numbers of a point, said one after the other, are looked for together. [first, second, is this word the second], or none
const pairOf = (words: string[], i: number): [string, string, boolean] | null => {
  const num = (k: number): string => { const m = /^\(?(\d+)[),.:;!?]*$/.exec(words[k] ?? ''); return m ? `${/^\(?negative$/i.test(words[k - 1] ?? '') ? '−' : ''}${m[1]}` : ''; };
  const here = /^negative$/i.test(words[i] ?? '') ? i + 1 : i, me = num(here);
  if (!me) return null;
  const back = /^negative$/i.test(words[here - 1] ?? '') ? here - 2 : here - 1, on = /^negative$/i.test(words[here + 1] ?? '') ? here + 2 : here + 1;
  if (/^\d+,$/.test(words[back] ?? '') && num(back)) return [num(back), me, true];
  return /^\d+,$/.test(words[here] ?? '') && num(on) ? [me, num(on), false] : null;
};

export function findWord(board: Board, words: string[], i: number, from: Token | null, seen: (t: Token) => boolean = () => true): { token: Token; tone: Tone } | null {
  const read = aloud(board, words, i);
  if (read !== undefined) return read ? { token: read, tone: 'explain' } : null;
  const want = wanted(words, i);
  if (!want.length) return null;
  const line = board.lines.at(-1) ?? [];
  // (the line the wand is on, if that is still the newest; else the newest)
  const cur = from && from.line >= 0 ? board.lines[from.line] ?? line : line;
  const after = (list: Token[]) => { const k = from ? list.findIndex(t => t.node === from.node && t.from === from.from) : -1; return k < 0 ? list : [...list.slice(k + 1), ...list.slice(0, k + 1)]; };
  // (a sentence about the shape — "its height is h", "the base" — before its letter is in a line: the shape's label)
  const about = /\b(its height|its radius|every point|each side|every edge)\b/i.test(words.join(' '));
  const order = [about || board.first ? board.figure : [], after(cur), line, ...[...board.lines].reverse(), board.figure];
  // (a number said without a minus is not the one written with it; and the other way round)
  const minus = (t: Token) => t.from > 0 && t.node.data[t.from - 1] === '−' && (t.from < 2 || !/[\d\s]/.test(t.node.data[t.from - 2]) || t.node.data[t.from - 2] === ' ');
  const is = (t: Token, w: string) => (w.length > 1 && w[0] === '−' ? t.text === w.slice(1) && minus(t) : t.text === w && !(/^\d/.test(w) && minus(t)));
  const points = board.figure.some(t => t.node.data.trim()[0] === '('), two = points ? pairOf(words, i) : null;
  if (two) {
    for (const list of [board.figure, line, ...[...board.lines].reverse()]) {
      const ns = list.filter(t => /^\d/.test(t.text)), k = ns.findIndex((t, j) => is(t, two[0]) && !!ns[j + 1] && is(ns[j + 1], two[1]) && (t.line >= 0 || ns[j + 1].node === t.node) && seen(t));
      if (k >= 0) { const token = ns[two[2] ? k + 1 : k]; return { token, tone: token.result ? 'result' : token.line < 0 ? 'shape' : 'explain' }; }
    }
    return null;
  }
  for (const list of order) for (const w of want) {
    const token = list.find(t => is(t, w) && seen(t)) ?? (w.length > 1 ? list.find(t => t.text.toLowerCase() === w.toLowerCase() && seen(t)) : undefined);
    if (!token) continue;
    const tone: Tone = token.result ? 'result' : token.line < 0 ? 'shape' : /pythagoras|take (it|that)/i.test(words.join(' ')) ? 'check' : 'explain';
    return { token, tone };
  }
  return null;
}
