const { chromium } = require('playwright'), fs = require('fs'), zlib = require('zlib');
exports.open = async (file, { w = 1440, h = 900, touch = false, font = 16 } = {}) => {
  const body = fs.readFileSync(file); const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
  await c.route('**/*', r => r.request().resourceType() === 'document' && r.request().url().startsWith('http://app.test/') ? r.fulfill({ body, contentType: 'text/html' }) : r.abort());
  await c.addInitScript(fs.readFileSync(__dirname + '/clock.js', 'utf8'));
  await c.addInitScript(f => { if (f !== 16) document.documentElement && (document.documentElement.style.fontSize = f + 'px'); }, font);
  return { b, c, page: async (op, grade, url = '/explorer?op=' + op, out = false) => { const p = await c.newPage(); await p.addInitScript(([op, g, out]) => { if (out) return; localStorage.setItem('math-explorer-accounts', JSON.stringify([{ username: 'gatetest', email: 'student.name@gmail.com', salt: 'x', hash: 'x' }])); localStorage.setItem('math-explorer-user', 'gatetest'); if (g) sessionStorage.setItem('mx-grade', g); sessionStorage.setItem('mx-grade-op', op); }, [op, grade, out]); await p.goto('http://app.test' + url); return p; } };
};
