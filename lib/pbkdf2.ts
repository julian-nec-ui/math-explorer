// (it. 900, Julian) PBKDF2-HMAC-SHA256 in plain JavaScript, for when the browser has no Web Crypto: crypto.subtle exists
// only on a secure page (https or localhost), so the dev server opened from a phone at http://<the Mac's IP>:3000 had none
// and Sign in broke ("reading 'importKey'"). The same bytes as Web Crypto / Node's pbkdf2Sync.
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
const IV = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
const W = new Uint32Array(64);
// one 64-byte block (16 words) into the state
function block(st: Uint32Array, m: Uint32Array): void {
  for (let i = 0; i < 16; i++) W[i] = m[i];
  for (let i = 16; i < 64; i++) {
    const a = W[i - 15], b = W[i - 2];
    W[i] = (((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3)) + W[i - 7] + (((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10)) + W[i - 16];
  }
  let a = st[0], b = st[1], c = st[2], d = st[3], e = st[4], f = st[5], g = st[6], h = st[7];
  for (let i = 0; i < 64; i++) {
    const t1 = (h + (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
    const t2 = ((((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
    h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
  }
  st[0] += a; st[1] += b; st[2] += c; st[3] += d; st[4] += e; st[5] += f; st[6] += g; st[7] += h;
}
// SHA-256 of bytes, starting from a state that already took `done` bytes (for HMAC's saved pads)
function sha(bytes: Uint8Array, from: Uint32Array = Uint32Array.from(IV), done = 0): Uint32Array {
  const st = Uint32Array.from(from);
  const len = bytes.length, total = Math.ceil((len + 9) / 64) * 64;
  const buf = new Uint8Array(total); buf.set(bytes); buf[len] = 0x80;
  const bits = (len + done) * 8;
  buf[total - 4] = bits >>> 24; buf[total - 3] = bits >>> 16; buf[total - 2] = bits >>> 8; buf[total - 1] = bits;
  buf[total - 5] = Math.floor(bits / 2 ** 32);
  const m = new Uint32Array(16);
  for (let o = 0; o < total; o += 64) { for (let i = 0; i < 16; i++) m[i] = (buf[o + 4 * i] << 24) | (buf[o + 4 * i + 1] << 16) | (buf[o + 4 * i + 2] << 8) | buf[o + 4 * i + 3]; block(st, m); }
  return st;
}
const toBytes = (w: Uint32Array) => { const b = new Uint8Array(w.length * 4); w.forEach((x, i) => { b[4 * i] = x >>> 24; b[4 * i + 1] = x >>> 16; b[4 * i + 2] = x >>> 8; b[4 * i + 3] = x; }); return b; };

export function pbkdf2Sha256(password: Uint8Array, salt: Uint8Array, iterations: number): Uint8Array {
  let key = password.length > 64 ? toBytes(sha(password)) : password;
  const k = new Uint8Array(64); k.set(key); key = k;
  const ipad = new Uint8Array(64), opad = new Uint8Array(64);
  for (let i = 0; i < 64; i++) { ipad[i] = key[i] ^ 0x36; opad[i] = key[i] ^ 0x5c; }
  const pad = (p: Uint8Array) => { const st = Uint32Array.from(IV), m = new Uint32Array(16); for (let i = 0; i < 16; i++) m[i] = (p[4 * i] << 24) | (p[4 * i + 1] << 16) | (p[4 * i + 2] << 8) | p[4 * i + 3]; block(st, m); return st; };
  const inner = pad(ipad), outer = pad(opad);
  const hmac = (msg: Uint8Array) => sha(toBytes(sha(msg, inner, 64)), outer, 64);
  const first = new Uint8Array(salt.length + 4); first.set(salt); first[salt.length + 3] = 1; // one 32-byte block: i = 1
  let u = hmac(first); const t = Uint32Array.from(u);
  for (let n = 1; n < iterations; n++) { u = hmac(toBytes(u)); for (let i = 0; i < 8; i++) t[i] ^= u[i]; }
  return toBytes(t);
}
