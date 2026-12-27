// (it. 839, Julian — Export PDF) A small PDF file: on each A4 page a JPEG of the whole page (drawn by the browser at 300
// dpi — html-to-image), and over it its words as invisible text, each where it is seen (Julian: "vreau ca textul să fie
// selectabil"): it can be selected, copied and searched, as in a scanned PDF with its text read. No library needed.

// (a word: where it starts and its baseline, in points from the page's top left; its size; how wide it is drawn, in %
// of Helvetica's own width for it)
export type PdfWord = { x: number; y: number; size: number; tz: number; s: string };
// (it. 1126, Julian) a place on a page that jumps to another page as it is clicked (the hand shows over it): its box, in points
// from the page's top left, and the page it goes to (1: the first)
export type PdfLink = { x: number; y: number; w: number; h: number; to: number };
export type PdfPage = { jpeg: Uint8Array; w: number; h: number; words: PdfWord[]; links?: PdfLink[] };

// (A4 in points, 1/72 inch)
export const A4_W = 595.28, A4_H = 841.89;

// (WinAnsi, the standard fonts' letters: what isn't among them is written as the nearest that is, or left out)
const NEAR: Record<string, string> = { '−': '-', '–': '-', '—': '-', '‘': "'", '’': "'", '“': '"', '”': '"', '…': '...', '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', '→': '->', '←': '<-', '≤': '<=', '≥': '>=', '≠': '!=', '✓': '', '✗': '', '›': '>', '‹': '<', '•': '*' };
const WIN: Record<string, number> = { '€': 0x80, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '›': 0x9b, '‹': 0x8b };
export const winAnsi = (s: string): number[] => {
  const out: number[] = [];
  for (const ch of s) {
    const c = ch.codePointAt(0) ?? 0;
    if (c >= 0x20 && c <= 0x7e) out.push(c);
    else if (c >= 0xa0 && c <= 0xff) out.push(c);
    else if (NEAR[ch] !== undefined) for (const n of NEAR[ch]) out.push(n.charCodeAt(0));
    else if (WIN[ch] !== undefined) out.push(WIN[ch]);
  }
  return out;
};
// (a PDF string, its bytes: brackets and backslashes escaped)
const pdfString = (codes: number[]): number[] => codes.flatMap(c => (c === 0x28 || c === 0x29 || c === 0x5c ? [0x5c, c] : [c]));
const ascii = (s: string): string => s.replace(/[^\x20-\x7e]/g, ' ').replace(/[\\()]/g, m => `\\${m}`);
const num = (n: number): string => (Math.round(n * 100) / 100).toString();

export function jpegPdf(pages: PdfPage[], title: string): Blob {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offs: number[] = [];
  let len = 0;
  const push = (x: string | Uint8Array) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const obj = (n: number, body: (string | Uint8Array)[]) => { offs[n] = len; push(`${n} 0 obj\n`); body.forEach(push); push('\nendobj\n'); };
  // (the 4 bytes over 127 after the header: tells a reader the file holds binary data)
  push('%PDF-1.4\n');
  push(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  // 1 the catalog, 2 the page list, 3 the properties, 4 the font of the invisible words; then for each page: the page,
  // what it draws, its picture
  obj(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
  obj(2, [`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${5 + 3 * i} 0 R`).join(' ')}] >>`]);
  obj(3, [`<< /Title (${ascii(title)}) /Producer (Math Explorer) >>`]);
  obj(4, ['<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>']);
  // (the links after all of the pages; one to a page that isn't there is left out)
  const links = pages.map(p => (p.links ?? []).filter(l => l.to >= 1 && l.to <= pages.length));
  let link = 5 + 3 * pages.length;
  const first = links.map(ls => { const n = link; link += ls.length; return n; });
  pages.forEach((p, i) => {
    const a = 5 + 3 * i;
    obj(a, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4_W} ${A4_H}] /Resources << /XObject << /Im0 ${a + 2} 0 R >> /Font << /F1 4 0 R >> >> /Contents ${a + 1} 0 R${links[i].length ? ` /Annots [${links[i].map((_, k) => `${first[i] + k} 0 R`).join(' ')}]` : ''} >>`]);
    // (the picture over the whole page; then the words, invisible — text render mode 3)
    const bytes: number[] = [];
    const add = (s: string) => { for (let k = 0; k < s.length; k++) bytes.push(s.charCodeAt(k)); };
    add(`q ${A4_W} 0 0 ${A4_H} 0 0 cm /Im0 Do Q\nBT 3 Tr\n`);
    for (const w of p.words) {
      const codes = winAnsi(w.s);
      if (!codes.length) continue;
      add(`/F1 ${num(w.size)} Tf ${num(w.tz)} Tz 1 0 0 1 ${num(w.x)} ${num(A4_H - w.y)} Tm (`);
      bytes.push(...pdfString(codes));
      add(') Tj\n');
    }
    add('ET');
    const draw = new Uint8Array(bytes);
    obj(a + 1, [`<< /Length ${draw.length} >>\nstream\n`, draw, '\nendstream']);
    obj(a + 2, [`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`, p.jpeg, '\nendstream']);
  });
  // (to the top of the page, the reader's own zoom kept; it. 1127: written as an action, "go to" — some readers on phones look only for that)
  links.forEach((ls, i) => ls.forEach((l, k) => obj(first[i] + k, [`<< /Type /Annot /Subtype /Link /Rect [${num(l.x)} ${num(A4_H - l.y - l.h)} ${num(l.x + l.w)} ${num(A4_H - l.y)}] /Border [0 0 0] /F 4 /A << /Type /Action /S /GoTo /D [${5 + 3 * (l.to - 1)} 0 R /XYZ 0 ${A4_H} 0] >> >>`])));
  const last = link - 1;
  const xref = len;
  push(`xref\n0 ${last + 1}\n0000000000 65535 f \n`);
  for (let k = 1; k <= last; k++) push(`${String(offs[k]).padStart(10, '0')} 00000 n \n`);
  push(`trailer\n<< /Size ${last + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}
