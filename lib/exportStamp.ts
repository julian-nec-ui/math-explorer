// (it. 989, Julian) Every exported PDF page — lessons and tests — says whose it is: "Prepared for <name>", the account's
// e-mail partly hidden (only the first and the last letter of its name; a big provider's domain kept — gmail.com,
// outlook.com… —, a domain of one's own hidden, only its ending kept: j•••n@•••.ro), the moment of the export (24-hour
// clock, to the second, the device's own time zone: CST, EDT, GMT+2…), a code of its own for that export, and a QR code
// to the site. A deterrent against passing the pages on — not a lock (a PDF can't be locked).
// The exports are noted with logExport — in this browser for now (no server yet: GitHub Pages); when the accounts move
// to a real service (see lib/accounts.ts), only logExport's inside changes and the codes reach the database.
import qrcode from './vendor/qrcode';
import { accountOf, signedIn } from './accounts';

// (where the QR code leads: the site's first page, Sign in — to change with the domain)
export const SITE_URL = 'https://julian-nec-ui.github.io/math-explorer/';

// (the big providers: their domain says nothing about anyone, it stays)
const BIG = new Set(['gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'live.com', 'msn.com', 'yahoo.com', 'ymail.com', 'rocketmail.com',
  'icloud.com', 'me.com', 'mac.com', 'aol.com', 'proton.me', 'protonmail.com', 'pm.me', 'gmx.com', 'gmx.net', 'gmx.de', 'mail.com', 'yandex.com',
  'yandex.ru', 'zoho.com', 'fastmail.com', 'tutanota.com', 'hey.com', 'yahoo.ro', 'yahoo.co.uk', 'hotmail.co.uk', 'outlook.ro']);
const DOT = '•••';

export function maskEmail(email: string): string {
  const at = email.lastIndexOf('@');
  if (at < 1) return '';
  const name = email.slice(0, at), domain = email.slice(at + 1).toLowerCase();
  const n = name.length > 1 ? `${name[0]}${DOT}${name[name.length - 1]}` : `${name}${DOT}`;
  const end = domain.includes('.') ? domain.slice(domain.lastIndexOf('.')) : '';
  return `${n}@${BIG.has(domain) ? domain : `${DOT}${end}`}`;
}

export type Stamp = { name: string; email: string; when: string; code: string };

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const two = (x: number) => String(x).padStart(2, '0');
// (the device's own time zone, short: CST / CDT, EST, PST…; elsewhere usually GMT+2)
const zone = (d: Date): string => {
  try { return new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(d).find(p => p.type === 'timeZoneName')?.value ?? ''; } catch { return ''; }
};
export const stampTime = (d: Date): string => `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}, ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}${zone(d) ? ` ${zone(d)}` : ''}`;

// (a code of its own: from the account and the moment, and a random part — no two alike; letters that can't be misread)
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function exportCode(user: string, d: Date): string {
  let h = 2166136261;
  for (const ch of `${user}|${d.toISOString()}`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const rnd = new Uint32Array(1);
  try { crypto.getRandomValues(rnd); } catch { rnd[0] = Math.floor(Math.random() * 2 ** 32); }
  let a = h, b = rnd[0], s = '';
  for (let i = 0; i < 4; i++) { s += ABC[a % 32]; a = Math.floor(a / 32); }
  s += '-';
  for (let i = 0; i < 4; i++) { s += ABC[b % 32]; b = Math.floor(b / 32); }
  return `MX-${s}`;
}

const LOG_KEY = 'math-explorer-exports';
export type ExportNote = { code: string; user: string; what: string; at: string; pages: number };
// (noted here for now; the database's place later)
export function logExport(note: ExportNote): void {
  try {
    const all = JSON.parse(localStorage.getItem(LOG_KEY) ?? '[]') as ExportNote[];
    localStorage.setItem(LOG_KEY, JSON.stringify([...(Array.isArray(all) ? all : []), note].slice(-500)));
  } catch { /* (storage off) */ }
}

// (made when Export PDF is pressed: the moment is that of the export)
export function makeStamp(): Stamp {
  const user = signedIn() ?? 'guest', acc = accountOf(user), d = new Date();
  return { name: user.charAt(0).toUpperCase() + user.slice(1), email: acc ? maskEmail(acc.email) : '', when: stampTime(d), code: exportCode(user, d) };
}

// (the QR code to the site, once: its squares as one SVG path, n modules across)
let qrCache: { n: number; d: string } | null = null;
export function siteQr(): { n: number; d: string } {
  if (qrCache) return qrCache;
  const q = qrcode(0, 'M');
  q.addData(SITE_URL);
  q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  qrCache = { n, d };
  return qrCache;
}
