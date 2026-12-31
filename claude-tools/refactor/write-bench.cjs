// Write it's reader on made-up handwriting: sums laid out in every way a child may, the child answering when it is asked. From the project's root, with tsx:
//   DIR=$PWD/components/write N=150 EX=4 [LAY='row|=close|a wraps'] [WOB=1.7 more crooked] [OP=−] [SEED=7] tsx claude-tools/refactor/write-bench.cjs   (about 60 ms a sum)
const req = require;
const fs = req("fs");
const DIR = process.env.DIR;
const { readSum } = req(DIR + "/sums.ts");
const { line, boxOf } = req(DIR + "/reader.ts");
const src = fs.readFileSync(DIR + "/reader.ts", "utf8");
const pool = {};
for (const m of src.matchAll(/\['([0-9+−=×])',\s*((?:'[^']+'(?:,\s*)?)+)\]/g)) {
  (pool[m[1]] ??= []).push([...m[2].matchAll(/'([^']+)'/g)].map((x) => line(x[1])));
}
if (process.env.DET) { const A=(s,...d)=>{for(let q=0;q<8;q++)pool[s].push(d.map(x=>line(x)))}; for(const g of [8,16,24]){A('2','M4 24 C10 -6 72 -8 72 26 C72 50 40 66 34 86','M'+(4+g)+' '+(90+g)+' L'+(80+g)+' '+(96+g/2)); A('3','M2 2 L'+(56-g/2)+' 0','M58 4 L28 40 C62 38 80 60 66 82 C54 104 14 102 0 88'); A('3','M'+(-4)+' 4 L'+(50-g/2)+' 2','M54 0 C52 18 44 32 26 44 C62 42 74 60 62 82 C50 102 16 102 2 92'); A('5','M12 '+g/2+' L6 44 C40 30 74 44 68 74 C62 104 18 104 0 88','M'+(12+g)+' 0 L74 -2');} }
let seed = 1;
const R = () => {
  seed = seed + 1831565813 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
const U = (a, b) => a + (b - a) * R(), I = (a, b) => Math.floor(U(a, b + 1)), pick = (l) => l[I(0, l.length - 1)];
const WOB = +(process.env.WOB ?? 1);
const sign = (s, S) => {
  let ls = pick(pool[s]);
  const a = U(-0.13, 0.13) * WOB, sh = U(-0.18, 0.18) * WOB, sx = U(0.85, 1.15), f = [U(0, 6), U(0, 6), U(0, 6), U(0, 6)], am = U(0, 0.035) * WOB;
  const b = boxOf(ls), k = s === "+" || s === "×" ? U(0.5, 0.75) * S / Math.max(b.w, b.h) : s === "=" || s === "\u2212" ? U(0.45, 0.8) * S / b.w : U(0.85, 1.12) * S / b.h;
  ls = ls.map((l) => l.map((q) => {
    let x = (q[0] - b.cx) * k * sx, y = (q[1] - b.cy) * k;
    x += S * am * Math.sin(y / S * 5 + f[0]) + S * am * 0.5 * Math.sin(y / S * 11 + f[1]);
    y += S * am * Math.sin(x / S * 5 + f[2]) + S * am * 0.5 * Math.sin(x / S * 11 + f[3]);
    x += sh * y;
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  }));
  const c = boxOf(ls);
  return { s, ls: ls.map((l) => l.map((q) => [q[0] - c.x, q[1] - c.cy])), w: c.w, h: c.h };
};
let id = 1;
const make = (lay, big) => {
  const S = U(70, 120);
  let a = String(I(0, 9) + (R() < big ? 10 * I(1, 9) : 0)), b = String(I(0, 9) + (R() < big ? 10 * I(1, 9) : 0)), op = process.env.OP ?? pick(["+", "+", "\u2212"]);
  if (op === "×" && process.env.BIG) { a = String(I(10, 9999)); b = String(I(2, 9999)); } const t = op === "×" ? +a * +b : op === "+" ? +a + +b : +a - +b;
  const c = t < 0 || R() < 0.35 ? String(I(0, 18)) : String(t);
  let rows = [];
  let given = null;
  const A = [...a], B = [...b], C = [...c];
  let rule = false;
  if (lay === "row") rows = [[...A, op, ...B, "="]];
  if (lay === "row+ans") {
    rows = [[...A, op, ...B, "=", ...C]];
    given = c;
  }
  if (lay === "=below" || lay === "=close" || lay === "=beside") {
    rows = [[...A, op, ...B], ["=", ...C]];
    given = c;
  }
  if (lay === "=below,bare") rows = [[...A, op, ...B], ["="]];
  if (lay === "ans anywhere below" || lay === "ans close" || lay === "ans split" || lay === "ans below") {
    rows = [[...A, op, ...B, "="], C]; if (lay === "ans split") { const c1 = String(I(10, 99)); C.splice(0, 9, ...c1); rows = [[...A, op, ...B, "="], [C[0]], [C[1]]]; }
    given = C.join("");
  }
  if (lay === "a+/b=c") {
    rows = [[...A, op], [...B, "=", ...C]];
    given = c;
  }
  if (lay === "a/+b/=c") {
    rows = [A, [op, ...B], ["=", ...C]];
    given = c;
  }
  if (lay === "a/+b=c") {
    rows = [A, [op, ...B, "=", ...C]];
    given = c;
  }
  if (lay === "a wraps") {
    a = String(I(10, 99));
    A.splice(0, 9, ...a);
    rows = [[A[0]], [A[1], op, ...B, "="]];
  }
  if (lay === "b wraps") {
    b = String(I(10, 99));
    B.splice(0, 9, ...b);
    rows = [[...A, op, B[0]], [B[1], "=", ...C]];
    given = c;
  }
  if (lay === "each own row") {
    rows = [A, [op], B, ["="], C];
    given = c;
  }
  if (lay === "column") {
    rows = [A, [op, ...B], ["_"]];
    rule = true;
  }
  if (lay === "column+ans") {
    rows = [A, [op, ...B], ["_"], C];
    rule = true;
    given = c;
  }
  if (lay === "late op" || lay === "late digit" || lay === "op low" || lay === "op, = low" || lay === "stairs") {
    rows = [[...A, op, ...B, "="]];
  }
  const strokes = [], signs = [];
  let y = 100;
  const cells = [];
  const right = rule;
  const W0 = rows[0].length;
  const tight = lay === "=close", mess = lay === "=beside";
  let maxr = 0;
  const rs = rows.map((r) => r.map((s) => s === "_" ? { s, ls: [], w: 0, h: 0 } : sign(s, S)));
  const wid = rs.map((r) => r.reduce((w, q) => w + q.w + S * 0.3, 0));
  const RW = Math.max(...wid);
  rs.forEach((r, ri) => {
    let x = ri && /^ans (any|close|split)/.test(lay) ? 200 + U(-0.4, 1) * RW : right ? 200 + RW - wid[ri] : 200 + (ri ? mess ? U(0.35, 1) * RW : U(-0.2, 1) * S * (lay === "each own row" ? 0.3 : 1) : 0);
    if (ri) y += rows[ri][0] === "_" || rows[ri - 1][0] === "_" ? S * 0.72 : S * (tight ? U(0.8, 1.05) : mess ? U(0.75, 1.3) : (lay === "ans close" ? U(0.85, 1.1) : lay === "ans anywhere below" ? U(1.1, 2.6) : U(1.1, 1.6)));
    for (const q of r) {
      if (q.s === "_") {
        cells.push({ s: "_", ls: [Array.from({ length: 20 }, (_, i) => [200 - S * 0.1 + (RW + S * 0.1) * i / 19, y + U(-1, 1) + S * 0.02 * Math.sin(i / 4)])] });
        continue;
      }
      const dy = y + U(-0.09, 0.09) * S;
      cells.push({ s: q.s, ls: q.ls.map((l) => l.map((p) => [p[0] + x, p[1] + dy])) });
      x += q.w + S * U(0.18, 0.42);
      if (process.env.COM && /\d/.test(q.s)) { let n = 0; for (let i = r.indexOf(q) + 1; i < r.length && /\d/.test(r[i].s); i++) n++; if (n && n % 3 === 0) { const L = S * U(0.14, 0.3), a = U(-0.5, 0.15) * L, y0 = dy + S * U(0.38, 0.5), x0 = x - S * U(0.02, 0.14); cells[cells.length - 1].com = Array.from({ length: 8 }, (_, i) => [x0 + a * (i / 7) ** 2 + S * 0.03 * Math.sin(i / 7 * 3), y0 + L * i / 7]); x += S * U(0.1, 0.25); } }
    }
  });
  // (it. 1205) the sign between the numbers but lower (or higher), the = lower still; or every part a step down
  if (lay === "op low" || lay === "op, = low" || lay === "stairs") {
    const move = (c, dx, dy) => c.ls.forEach((l) => l.forEach((p) => { p[0] += dx; p[1] += dy; })), oi = cells.findIndex((q) => /[+−×]/.test(q.s)), ei = cells.length - 1;
    if (lay === "stairs") { const st = U(0.5, 0.9) * S; cells.forEach((c, i) => move(c, 0, i < oi ? 0 : i === oi ? st : i < ei ? 2 * st : 3 * st)); }
    else { const d = U(0.55, 1.4) * S; move(cells[oi], 0, d); if (lay === "op, = low") move(cells[ei], -U(0, 1.6) * S, d + U(0.5, 1.3) * S); }
  }
  let ord = cells.map((_, i) => i);
  if (lay === "late op") {
    const i = cells.findIndex((q) => /[+−×]/.test(q.s));
    ord.splice(i, 1);
    ord.push(i);
  }
  if (lay === "late digit") {
    ord.splice(0, 1);
    ord.push(0);
  }
  for (const i of ord) {
    const ids = [];
    for (const l of cells[i].ls) {
      strokes.push({ id, p: l });
      ids.push(id++);
    }
    signs.push({ s: cells[i].s, ids });
    if (cells[i].com) strokes.push({ id: id++, p: cells[i].com });
  }
  return { strokes, signs, want: `${+a}${op}${+b}`, given, lay };
};
const play = (m) => {
  const fixed = {};
  let asks = 0;
  for (let n = 0; n < 12; n++) {
    const r = readSum(m.strokes, fixed, process.env.OP === "×");
    const u = r.items.length > 2 && r.eq ? r.items.find((t2) => !t2.sure) : void 0;
    if (!u) {
      if (r.state !== "ok" || !r.eq) return { k: "stuck", asks, r };
      const got = r.toks.map((t2) => t2.n !== void 0 ? String(+t2.n) : t2.o).join(""), g = r.given === null ? null : String(r.given);
      return { k: got === m.want && g === (m.given === null ? null : String(+m.given)) ? "right" : "WRONG", asks, got: got + "=" + g, r };
    }
    asks++;
    const t = m.signs.find((s) => s.ids.length === u.ids.length && s.ids.every((i) => u.ids.includes(i)));
    if (!t) return { k: "mixed", asks, r };
    fixed[u.ids.join(".")] = t.s;
  }
  return { k: "stuck", asks, r: null };
};
const LAY = (process.env.LAY ?? "row|row+ans|=below|=close|=beside|=below,bare|ans below|ans anywhere below|ans close|ans split|a+/b=c|a/+b=c|a/+b/=c|a wraps|b wraps|each own row|column|column+ans|late op|late digit|op low|op, = low|stairs").split("|"), N = +(process.env.N ?? 150);
let tot = { right: 0, n: 0 };
for (const l of LAY) {
  seed = +(process.env.SEED ?? 7) * 1e3 + l.length;
  const c = { right: 0, WRONG: 0, stuck: 0, mixed: 0 };
  let asks = 0;
  const ex = [];
  for (let i = 0; i < N; i++) {
    const m = make(l, 0.3), o = play(m);
    c[o.k]++;
    asks += o.asks;
    if (o.k !== "right" && ex.length < +(process.env.EX ?? 0)) ex.push(`${m.want}=${m.given} \u2192 ${o.k} ${o.got ?? ""} [${o.r?.rows.map((r) => r.map((t) => t.s).join("")).join(" / ")}] ${o.r?.state}${o.r?.rule ? " rule" : ""}`);
  }
  tot.right += c.right;
  tot.n += N;
  console.log(l.padEnd(14), "right", String(Math.round(c.right / N * 100)).padStart(3) + "%", "wrong", c.WRONG, "stuck", c.stuck, "mixed", c.mixed, "questions/sum", (asks / N).toFixed(2));
  ex.forEach((e) => console.log("    ", e));
}
console.log("ALL", (tot.right / tot.n * 100).toFixed(1) + "%");
