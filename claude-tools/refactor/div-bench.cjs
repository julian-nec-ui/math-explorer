// Write it's divisions read on made-up handwriting (it. 1240): a row (12 ÷ 3 = 4, 13 ÷ 4 = 3 R 1) or the long one, with Julian's arcs. From the project's root, with tsx:
//   N=60 [LAY=row,row+ans,row+R,wrap,long,long+ans,long+R,long+work,long1] [SEED=5] [EX=3 wrong ones] [ASK=1 asked ones] tsx claude-tools/refactor/div-bench.cjs
const fs = require("fs");
const DIR = process.cwd() + "/components/write";
const { readDiv } = require(DIR + "/divRead.ts");
const { line, boxOf } = require(DIR + "/reader.ts");
const src = fs.readFileSync(DIR + "/reader.ts", "utf8");
const pool = {};
for (const m of src.matchAll(/\['([0-9+−=×R])',\s*((?:'[^']+'(?:,\s*)?)+)\]/g)) (pool[m[1]] ??= []).push([...m[2].matchAll(/'([^']+)'/g)].map((x) => line(x[1])));
const J = JSON.parse(fs.readFileSync(process.cwd() + "/claude-tools/refactor/signs-div.json", "utf8"));
const brs = Object.keys(J).filter((k) => /^long/.test(k)).map((k) => J[k].strokes.map((s) => s.split(" ").map((q) => q.split(",").map(Number))));
let seed = +(process.env.SEED || 5);
const R = () => {
  seed = seed + 1831565813 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
const U = (a, b) => a + (b - a) * R(), I = (a, b) => Math.floor(U(a, b + 1)), pick = (l) => l[I(0, l.length - 1)], WOB = +(process.env.WOB ?? 1);
const shape = (ls, w, h) => {
  const a = U(-0.1, 0.1) * WOB, sh = U(-0.15, 0.15) * WOB, S = h ?? w, f = [U(0, 6), U(0, 6), U(0, 6), U(0, 6)], am = U(0, 0.03) * WOB, b = boxOf(ls), kx = w !== null ? w / b.w : h / b.h * U(0.87, 1.13), ky = h !== null ? h / b.h : w / b.w;
  let o = ls.map((l) => l.map((q) => {
    let x = (q[0] - b.cx) * kx, y = (q[1] - b.cy) * ky;
    x += S * am * Math.sin(y / S * 5 + f[0]);
    y += S * am * Math.sin(x / S * 5 + f[2]);
    x += sh * y;
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  }));
  const c = boxOf(o);
  return { ls: o.map((l) => l.map((q) => [q[0] - c.x, q[1] - c.cy])), w: c.w, h: c.h };
};
const sign = (s, S) => {
  if (s === "\xF7") {
    const w = U(0.45, 0.75) * S, d = U(0.16, 0.3) * S;
    const ring = (y) => R() < 0.5 ? [[w / 2 + U(-0.1, 0.1) * w, y], [w / 2 + 0.8, y + 0.8]] : Array.from({ length: 12 }, (_, i) => [w / 2 + Math.cos(i / 2) * S * 0.05, y + Math.sin(i / 2) * S * 0.05]);
    return { ls: [Array.from({ length: 10 }, (_, i) => [w * i / 9, U(-0.01, 0.01) * S]), ring(-d), ring(d)], w, h: 2 * d };
  }
  const p = pick(pool[s]);
  return s === "=" || s === "\u2212" ? shape(p, U(0.5, 0.8) * S, null) : shape(p, null, U(0.85, 1.12) * S);
};
let id = 1;
const N = +(process.env.N || 200), LAY = (process.env.LAY || "row,row+ans,row+R,wrap,long,long+ans,long+R,long+work,long1").split(",");
for (const lay of LAY) {
  let ok = 0, askd = 0, bad = 0;
  const ex = [];
  for (let k = 0; k < N; k++) {
    const S = U(60, 120), b = I(1, 12), big = R() < 0.4, a = big ? I(10, 9999) : I(1, 100), q = Math.floor(a / b), r = a % b;
    let x = 100;
    const st = [];
    const put = (t, y, x0) => {
      if (x0 !== void 0) x = x0;
      const o = [];
      for (const c of t) {
        const g = sign(c, S);
        const dy = y + U(-0.08, 0.08) * S;
        g.ls.forEach((l) => {
          const s = { id: id++, p: l.map((z) => [z[0] + x, z[1] + dy]) };
          st.push(s);
          o.push(s);
        });
        x += g.w + S * U(0.16, 0.4);
      }
      return o;
    };
    let want;
    const wantR = /R/.test(lay);
    const gq = wantR || /ans|wrap/.test(lay) ? q : null, gr = wantR ? r : null;
    if (/^row|wrap/.test(lay)) {
      put(`${a}\xF7${b}=`, 200);
      if (lay === "wrap") put(String(q), 200 + 1.4 * S, 120);
      else if (gq !== null) put(String(q) + (wantR ? `R${r}` : ""), 200);
    } else {
      put(String(b), 300);
      const br = shape([], 1, 1);
      const B = pick(brs).map((l) => l.map((z) => [...z]));
      const x0 = x;
      x += S * U(0.3, 0.45);
      const inx = x;
      const all = [];
      for (const c of String(a)) {
        const g = sign(c, S);
        all.push({ g, dx: x, dy: 300 + U(-0.08, 0.08) * S });
        x += g.w + S * U(0.16, 0.34);
      }
      const end = x + U(0, 0.3) * S;
      const top = 300 - S * U(0.68, 0.85), bot = 300 + S * U(0.5, 0.75);
      const arc = B[0], bar = B[1], ab = boxOf([arc]), bb = boxOf([bar]);
      const aw = Math.min(ab.w / ab.h * (bot - top), 0.55 * S);
      const A = arc.map((z) => [x0 + (z[0] - ab.x) / Math.max(ab.w, 1) * aw, top + (z[1] - ab.y) / ab.h * (bot - top)]);
      const cx = A[0][0];
      const shift = Math.max(0, cx - (inx - 0.1 * S));
      all.forEach((c) => c.dx += shift);
      const E = end + shift;
      const L = bar.map((z) => [cx + (z[0] - bb.x) / bb.w * (E - cx), top + (z[1] - bar[0][1]) / bb.w * (E - cx)]);
      const addB = () => {
        if (lay === "long1") {
          st.push({ id: id++, p: [...A].reverse().concat(L) });
        } else {
          st.push({ id: id++, p: A });
          st.push({ id: id++, p: L });
        }
      };
      const addD = () => all.forEach((c) => c.g.ls.forEach((l) => st.push({ id: id++, p: l.map((z) => [z[0] + c.dx, z[1] + c.dy]) })));
      if (R() < 0.7) {
        addB();
        addD();
      } else {
        addD();
        addB();
      }
      if (gq !== null || /work/.test(lay)) {
        put(String(q) + (wantR ? `R${r}` : ""), top - S * U(0.62, 0.8), inx + shift + S * U(0, 0.5));
      }
      if (/work/.test(lay)) {
        put("\u2212" + String(b * Math.floor(a / b)), 300 + S * 1.4, inx);
        put(String(r), 300 + S * 2.7, inx + S);
      }
    }
    const gq2 = /work/.test(lay) ? q : gq;
    const fixed = {};
    let n = 0, res;
    const truth = (t) => null;
    res = readDiv(st, {});
    const un = res.items.filter((t) => !t.sure).length;
    const d = res.div;
    const got = `${res.toks.map((t) => t.n ?? t.o).join("")}=${d?.q ?? ""}R${d?.r ?? ""}`, w = `${a}\xF7${b}=${gq2 ?? ""}R${gr ?? ""}`;
    const state = res.state === "ok";
    if (got === w && state && !un) ok++;
    else if (un) {
      askd++;
      if (process.env.ASK && ex.length < 9) ex.push(w + " ? " + res.items.map((t) => t.s + (t.sure ? "" : "?" + t.near + JSON.stringify(t.strokes.map((l) => {
        const b2 = boxOf([l]);
        return [b2.x, b2.y, b2.r, b2.b].map(Math.round).join(",");
      })) + t.ids) + t.d.toFixed(3)).join(" "));
    } else {
      bad++;
      if (ex.length < +(process.env.EX || 3)) ex.push(w + " \u2192 " + got + " " + res.state + (process.env.DBG ? JSON.stringify(res.mine.map((t) => [t.s, t.ids, t.d.toFixed(3), t.strokes.map((l) => {
        const b2 = boxOf([l]);
        return [b2.x, b2.y, b2.r, b2.b].map(Math.round).join(",");
      })])) : ""));
    }
  }
  console.log(lay.padEnd(10), "ok", (100 * ok / N).toFixed(1), "asked", (100 * askd / N).toFixed(1), "WRONG", (100 * bad / N).toFixed(1), ex.join(" | "));
}
