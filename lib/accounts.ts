// (it. 516, Julian) Accounts — for now hard-coded, part of the app (GitHub Pages: no server, nothing is written).
// Only this module knows where accounts live: the pages call signIn / signUp / sendReminder; a real service (Supabase,
// Firebase…) later replaces the inside of this file, the pages stay as they are.
//
// The passwords are not stored — only a fingerprint of each: PBKDF2 with SHA-256, 150,000 rounds, a random 16-byte salt
// per account, 32 bytes, in hex (made once with Node's crypto.pbkdf2Sync; checked here with the browser's Web Crypto,
// which gives the same bytes). A fingerprint can't be turned back into the password.
// The test accounts' passwords are not written anywhere in the project (Julian has them).

export interface Account { username: string; email: string; salt: string; hash: string }

const ITERATIONS = 150_000;

export const ACCOUNTS: readonly Account[] = [
  // (it. 519, Julian) an admin account for testing
  { username: 'admin', email: 'admin@mathexplorer.com', salt: '792e80537ab67ff8104675632c1a31b2', hash: 'a6e034ffa114f632e242ffbc76ab9c0daa8b54923b136cd8517b22bf9622cbca' },
  { username: 'julian', email: 'julian@mathexplorer.com', salt: '9e167435ccd4d201a873ccd9b12a46a4', hash: '6ee836c75f6c7362a320fa67c83b85e394b6f058f3520d8067b3b2a3710d866e' },
  { username: 'ana', email: 'ana@mathexplorer.com', salt: '30a392587fe275993924ed32b95833e0', hash: 'aeb79cb0d46023c6c74ba74cea872ac5f75f28142a4bfaeca6dda776be9cbe4d' },
  { username: 'teacher', email: 'teacher@mathexplorer.com', salt: 'e96c1b5c6152a939b287f95133a0e19c', hash: 'f2fcf9acac31da69c8b8c362c1cd3b886eb4b10779ea23f9489b9e3c8d4d6038' },
];

const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
const bytes = (h: string) => new Uint8Array(h.match(/../g)?.map(x => parseInt(x, 16)) ?? []);

// The fingerprint of `password` with `salt` (hex)
export async function fingerprint(password: string, salt: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(salt), iterations: ITERATIONS }, key, 256);
  return hex(bits);
}

// Compared in constant time (all the characters, whatever the first difference)
const same = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

const SESSION_KEY = 'math-explorer-user';

// Username or email (any case) and password → the account's username, or null
export async function signIn(id: string, password: string): Promise<string | null> {
  const k = id.trim().toLowerCase();
  const acc = ACCOUNTS.find(a => a.username === k || a.email === k);
  // (a wrong name takes as long as a wrong password: the fingerprint is made either way)
  const fp = await fingerprint(password, acc?.salt ?? '00000000000000000000000000000000');
  if (!acc || !same(fp, acc.hash)) return null;
  try { localStorage.setItem(SESSION_KEY, acc.username); } catch { /* (storage off) */ }
  return acc.username;
}

// (it. 547) only a name that is one of the accounts counts (whatever else was put in storage is ignored — and never shown)
export const signedIn = (): string | null => {
  try { const u = localStorage.getItem(SESSION_KEY); return u && ACCOUNTS.some(a => a.username === u) ? u : null; } catch { return null; }
};
export const signOut = (): void => { try { localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem('mx-welcome'); } catch { /* (storage off) */ } };

// For now: nothing is stored (Julian: "fake it") — only checked, then a moment of work
export async function signUp(username: string, email: string, password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const u = username.trim().toLowerCase();
  if (u.length < 3) return { ok: false, error: 'The username needs at least 3 letters.' };
  if (ACCOUNTS.some(a => a.username === u)) return { ok: false, error: 'That username is taken. Try another.' };
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return { ok: false, error: 'Enter a valid email.' };
  if (password.length < 6) return { ok: false, error: 'The password needs at least 6 characters.' };
  await new Promise(r => setTimeout(r, 1800));
  return { ok: true };
}

// "Forgot username / password": for now nothing is sent
// (the email and what was forgotten are what a real service will need)
export async function sendReminder(email: string, what: 'username' | 'password'): Promise<void> {
  void email; void what;
  await new Promise(r => setTimeout(r, 1600));
}

// (it. 523, Julian) An email checked as it is typed: no spaces, no ? ! or other odd signs; name@domain.ext (letters,
// digits, . _ % + - before the @; a domain of letters, digits and - in parts joined by single dots; an ending of 2+
// letters). `ok`: it can be sent; `message`: what is wrong, once something was typed (null while empty or fine)
const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;
export function checkEmail(v: string): { ok: boolean; message: string | null } {
  if (v === '') return { ok: false, message: null };
  if (v.trim() === '') return { ok: false, message: 'You entered only spaces — that’s not a valid email.' };
  const t = v.trim();
  const ok = EMAIL.test(t) && !/\.\./.test(t) && !t.startsWith('.') && !t.split('@')[0].endsWith('.');
  return ok ? { ok: true, message: null } : { ok: false, message: 'Please fill in a valid email address.' };
}

// (it. 547, Julian: protection against attacks) Guessing passwords: after 5 wrong tries in a row, Sign in waits 30 s
// (kept in this browser; a static site can't count on a server)
const LOCK_KEY = 'math-explorer-lock';
type Lock = { fails: number; until: number };
const readLock = (): Lock => { try { const v = JSON.parse(localStorage.getItem(LOCK_KEY) ?? 'null') as Lock | null; return v && typeof v.fails === 'number' && typeof v.until === 'number' ? v : { fails: 0, until: 0 }; } catch { return { fails: 0, until: 0 }; } };
const writeLock = (l: Lock) => { try { localStorage.setItem(LOCK_KEY, JSON.stringify(l)); } catch { /* (storage off) */ } };
/** seconds left before another try is allowed (0: now) */
export const lockedFor = (): number => Math.max(0, Math.ceil((readLock().until - Date.now()) / 1000));
export const noteSignIn = (ok: boolean): void => {
  if (ok) { writeLock({ fails: 0, until: 0 }); return; }
  const l = readLock(), fails = l.fails + 1;
  writeLock(fails >= 5 ? { fails: 0, until: Date.now() + 30_000 } : { fails, until: l.until });
};
