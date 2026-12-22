// (it. 997) which written word the voice is naming: the board's words are read from the page (its formula lines and the
// labels on its shape), and each said word is looked for there

export type Tone = 'explain' | 'shape' | 'check' | 'result';
export interface Token { node: Text; from: number; to: number; text: string; line: number; result: boolean }
export interface Board { lines: Token[][]; figure: Token[] }

const PIECE = /\d+(?:\.\d+)?|\p{L}+|[=·≈+−²³π√]/gu;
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
  return { lines, figure };
}

// what a said word may be written as
const SAID: Record<string, string[]> = {
  equals: ['='], plus: ['+'], minus: ['−'], times: ['·'], squared: ['²'], cubed: ['³'], pi: ['π'], root: ['√'], about: ['≈'],
  volume: ['Volume', 'V'], area: ['area', 'B'], base: ['Base', 'base', 'B'], height: ['height', 'h'], radius: ['radius', 'r'],
  diagonal: ['diagonal', 'd', 'D'], edge: ['Edge', 'edge', 'a', 'e'], slanted: ['Slanted', 's'], side: ['side', 'a'],
  cylinder: ['Cylinder', 'cylinder'], cone: ['Cone', 'cone'], sphere: ['Sphere', 'sphere'], cube: ['Cube', 'cube'], pyramid: ['pyramid', 'Pyramid'],
  pythagoras: ['Pythagoras'], box: ['box'], circle: ['circle', 'base'], layers: ['height', 'h'],
  one: ['1'], two: ['2'], three: ['3'],
};
const LETTERS = new Set(['a', 'b', 'h', 'r', 'd', 'D', 'R', 'e', 's', 'B', 'V', 'π', 'M', 'O']);

// the i-th word of the sentence(s): the written words it may be, or none
export function wanted(words: string[], i: number): string[] {
  const raw = words[i] ?? '';
  const bare = raw.replace(/^[("“]+|[).,;:!?…"”]+$/g, '');
  if (!bare) return [];
  const out: string[] = [];
  const num = bare.match(/^(\d+(?:\.\d+)?)(?:\/(\d+))?(π)?$/);
  if (num) return [num[1], ...(num[2] ? [num[2]] : [])];
  if (bare.length === 1) {
    if (/[=·≈+−π²³√]/.test(bare)) return [bare];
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

export function findWord(board: Board, words: string[], i: number, from: Token | null): { token: Token; tone: Tone } | null {
  const want = wanted(words, i);
  if (!want.length) return null;
  const line = board.lines.at(-1) ?? [];
  // (the line the wand is on, if that is still the newest; else the newest)
  const cur = from && from.line >= 0 ? board.lines[from.line] ?? line : line;
  const after = (list: Token[]) => { const k = from ? list.findIndex(t => t.node === from.node && t.from === from.from) : -1; return k < 0 ? list : [...list.slice(k + 1), ...list.slice(0, k + 1)]; };
  // (a sentence about the shape — "its height is h", "the base" — before its letter is in a line: the shape's label)
  const about = /\b(its height|its radius|every point|each side|every edge)\b/i.test(words.join(' '));
  const order = [about ? board.figure : [], after(cur), line, ...[...board.lines].reverse(), board.figure];
  for (const list of order) for (const w of want) {
    const token = list.find(t => t.text === w) ?? (w.length > 1 ? list.find(t => t.text.toLowerCase() === w.toLowerCase()) : undefined);
    if (!token) continue;
    const tone: Tone = token.result ? 'result' : token.line < 0 ? 'shape' : /pythagoras|take (it|that)/i.test(words.join(' ')) ? 'check' : 'explain';
    return { token, tone };
  }
  return null;
}
