// (it. 516, Julian) Accounts — hard-coded ones, part of the app (GitHub Pages: no server); (it. 578) plus the ones made
// with "Create an account", kept only in this browser (see LOCAL_KEY).
// Only this module knows where accounts live: the pages call signIn / signUp / sendReminder; a real service (Supabase,
// Firebase…) later replaces the inside of this file, the pages stay as they are.
//
// The passwords are not stored — only a fingerprint of each: PBKDF2 with SHA-256, 150,000 rounds, a random 16-byte salt
// per account, 32 bytes, in hex (made once with Node's crypto.pbkdf2Sync; checked here with the browser's Web Crypto,
// which gives the same bytes). A fingerprint can't be turned back into the password.
// (it. 594, Julian) the test accounts' password: 123 (all six) — test only; to change before real use.

import { pbkdf2Sha256 } from './pbkdf2';

export interface Account { username: string; email: string; salt: string; hash: string }

const ITERATIONS = 150_000;

export const ACCOUNTS: readonly Account[] = [
  // (it. 519, Julian) an admin account for testing
  { username: 'admin', email: 'admin@mathexplorer.com', salt: '641bf08756efb7d495e3e15a93961379', hash: '419bbb296318676a51b63d6f8040ec7520a7c607a4f3650ec7ba41725ec1d716' },
  { username: 'julian', email: 'julian@mathexplorer.com', salt: '68a7680ca97fbe15ff9a1d45fda20055', hash: 'baa6c26f4da5d52ef2b70bf623da19effd58164a5a88f4861fbb1330ce8e7704' },
  { username: 'ana', email: 'ana@mathexplorer.com', salt: '9b31df133236a9bd68890b97035e95ef', hash: 'a3dc9596228e7815f6205954f173b1c9d65afeb86537d45af4e172f4b6662ded' },
  { username: 'teacher', email: 'teacher@mathexplorer.com', salt: '0c01f8f0c46766abb3562d1a7b164eb3', hash: '7e34a5da889276b0f0f3a96fd29c4fa784e5d31e5f3001e775867819b9faab3b' },
  // (it. 1022, Julian)
  { username: 'adi', email: 'adi@mathexplorer.com', salt: 'ba7364cf6451197c5bfc1ffbb1479e83', hash: 'd0ece3ad0c3ccaac949388111cf2fc8340268e3523ddbff858b9b254e6925bfa' },
  { username: 'vlad', email: 'vlad@mathexplorer.com', salt: 'c3a187214118682052633117f382fc3d', hash: '305c6f14bbf175ac87f6dcca7929006ef19cdf14889d75937978ca64d613185f' },
];

const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
const bytes = (h: string) => new Uint8Array(h.match(/../g)?.map(x => parseInt(x, 16)) ?? []);

// The fingerprint of `password` with `salt` (hex)
export async function fingerprint(password: string, salt: string): Promise<string> {
  // (it. 900) no Web Crypto on a page that isn't secure (http://<IP>:3000 from a phone): the same PBKDF2 in plain JS
  if (!globalThis.crypto?.subtle) return hex(pbkdf2Sha256(new TextEncoder().encode(password), bytes(salt), ITERATIONS).buffer as ArrayBuffer);
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(salt), iterations: ITERATIONS }, key, 256);
  return hex(bits);
}

// Compared in constant time (all the characters, whatever the first difference)
const same = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

const SESSION_KEY = 'math-explorer-user';

// (it. 578, Julian) Accounts made with "Create an account": a testing app with no server, so they are kept only in this
// browser (localStorage) — the same fingerprint (salt + PBKDF2), never the password. Clearing the browser's data, another
// browser or another device: they are gone (the logout says so). Only well-formed entries are read back
const LOCAL_KEY = 'math-explorer-accounts';
const isAccount = (a: unknown): a is Account => !!a && typeof a === 'object'
  && ['username', 'email', 'salt', 'hash'].every(k => typeof (a as Record<string, unknown>)[k] === 'string');
const localAccounts = (): Account[] => {
  try { const v = JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '[]') as unknown; return Array.isArray(v) ? v.filter(isAccount) : []; } catch { return []; }
};
const allAccounts = (): readonly Account[] => [...ACCOUNTS, ...localAccounts()];
// (it. 989) an account by its username (the exported PDFs' stamp: whose they are)
export const accountOf = (username: string): Account | undefined => allAccounts().find(a => a.username === username);

// Username or email (any case) and password → the account's username, or null
export async function signIn(id: string, password: string): Promise<string | null> {
  const k = id.trim().toLowerCase();
  const acc = allAccounts().find(a => a.username === k || a.email.toLowerCase() === k);
  // (a wrong name takes as long as a wrong password: the fingerprint is made either way)
  const fp = await fingerprint(password, acc?.salt ?? '00000000000000000000000000000000');
  if (!acc || !same(fp, acc.hash)) return null;
  try { localStorage.setItem(SESSION_KEY, acc.username); } catch { /* (storage off) */ }
  rememberUser(acc.username);
  return acc.username;
}

// (it. 579, Julian) The last username used here, so Sign in comes filled in after a logout — only while that account
// still exists in this browser. The password is NEVER kept by the app (localStorage is plain text): the browser's own
// password manager offers to save it (the fields say autocomplete username / current-password / new-password)
const LAST_KEY = 'math-explorer-last-user';
const rememberUser = (u: string): void => { try { localStorage.setItem(LAST_KEY, u); } catch { /* (storage off) */ } };
export const lastUser = (): string => {
  try { const u = localStorage.getItem(LAST_KEY) ?? ''; return allAccounts().some(a => a.username === u) ? u : ''; } catch { return ''; }
};

// (it. 590, Julian) the built-in accounts (admin, julian…) — they can't be lost, so their logout shows no warning
export const isBuiltIn = (username: string | null): boolean => !!username && ACCOUNTS.some(a => a.username === username);

// (it. 547) only a name that is one of the accounts counts (whatever else was put in storage is ignored — and never shown)
export const signedIn = (): string | null => {
  try { const u = localStorage.getItem(SESSION_KEY); return u && allAccounts().some(a => a.username === u) ? u : null; } catch { return null; }
};
export const signOut = (): void => { try { localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem('mx-welcome'); } catch { /* (storage off) */ } };

// (it. 578, Julian) A new account, kept in this browser (see LOCAL_KEY): the name and the email must be free (among the
// built-in accounts and those made here), then a random salt and the password's fingerprint are stored
export async function signUp(username: string, email: string, password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const u = username.trim().toLowerCase();
  const m = email.trim().toLowerCase();
  if (u.length < 3) return { ok: false, error: 'The username needs at least 3 letters.' };
  if (!/^[a-z0-9._-]+$/.test(u)) return { ok: false, error: 'Use only letters, digits, dots, dashes or underscores in the username.' };
  if (allAccounts().some(a => a.username === u)) return { ok: false, error: 'That username is taken. Try another.' };
  if (!/^\S+@\S+\.\S+$/.test(m)) return { ok: false, error: 'Enter a valid email.' };
  if (allAccounts().some(a => a.email.toLowerCase() === m)) return { ok: false, error: 'That email already has an account. Sign in instead.' };
  if (password.length < 6) return { ok: false, error: 'The password needs at least 6 characters.' };
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)).buffer);
  const hash = await fingerprint(password, salt);
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify([...localAccounts(), { username: u, email: m, salt, hash }]));
    rememberUser(u); // (it. 579) Sign in comes filled in with the new name
  } catch { return { ok: false, error: 'This browser doesn’t let us save the account (private mode?). Try another browser.' }; }
  await new Promise(r => setTimeout(r, 900));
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
