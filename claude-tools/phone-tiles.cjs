// (it. 1012) Does a page run out of picture memory on a phone? Chrome on Android gives a page 256 MB for its layers' tiles;
// past it the frame is drawn with pieces missing (the dark band at the foot of Home as Learn's / Explore's halves met).
// Runs in Claude's Linux workspace (not on the Mac): needs Chrome, Playwright and Xvfb, and a production build being served:
//   npx next build && npx next start -p 3210
//   MEM=21 xvfb-run -a -s "-screen 0 1500x3100x24" node claude-tools/phone-tiles.cjs name 3210 4 Learn,Explain,Explore
// MEM=21 at a scale of 1 stands for 256 MB at 3.5 (QHD+): 256 / 3.5². At FHD+ (2.625): MEM=37.
// It prints, per press: frames drawn, frames with missing tiles, those within 0.6 s of the halves' end, times out of memory.
// Good = missFrames 0, oom 0. it. 1011: 12 of 12 runs with missing tiles near the end; it. 1012: 0 of 12.
// PLAYWRIGHT / CHROME: their paths, if not the usual ones
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs'), os = require('os'), path = require('path');
const [, , tag = 'run', port = '3210', reps = '2', tabs = 'Learn,Explain,Explore', size = '412,860', dpr = '1'] = process.argv;
(async () => {
  for (const tab of tabs.split(',')) for (let k = 0; k < +reps; k++) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mx-'));
    const c = await chromium.launchPersistentContext(dir, { executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: false, viewport: null, args: ['--no-sandbox', '--enable-gpu-rasterization', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--use-gl=angle', `--force-device-scale-factor=${dpr}`, `--window-size=${size}`, `--app=http://localhost:${port}/`, ...(process.env.MEM ? [`--force-gpu-mem-available-mb=${process.env.MEM}`] : [])] });
    await new Promise(r => setTimeout(r, 2500));
    const p = c.pages().find(x => /localhost/.test(x.url())) || c.pages()[0];
    await p.waitForTimeout(6000);
    if (process.env.CSS) { await p.addStyleTag({ content: process.env.CSS }); await p.waitForTimeout(2500); } // (to try a change)
    // the halves' frame (GradeChips: z-index 40 in .site-bg) comes and goes
    await p.evaluate(() => { new MutationObserver(() => { const f = !!document.querySelector('.site-bg > div[aria-hidden][style*="z-index: 40"]'); if (f !== !!window.__f) { window.__f = f; performance.mark(f ? 'FRAME_IN' : 'FRAME_OUT'); } }).observe(document.body, { childList: true, subtree: true }); });
    const s = await c.newCDPSession(p), ev = [];
    s.on('Tracing.dataCollected', e => ev.push(...e.value));
    await s.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['cc', 'cc.debug', 'benchmark', 'blink.user_timing'], recordMode: 'recordAsMuchAsPossible' } });
    await p.evaluate(t => { [...document.querySelectorAll('button')].find(x => x.textContent.trim() === t).click(); }, tab);
    await p.waitForTimeout(+(process.env.WAIT || 7000));
    const done = new Promise(r => s.once('Tracing.tracingComplete', r));
    await s.send('Tracing.end'); await done;
    const end = (ev.find(e => e.name === 'FRAME_OUT') || {}).ts;
    const F = ev.filter(e => e.name === 'LayerTreeHostImpl::CalculateRenderPasses' && e.args['missing tiles'] !== undefined).sort((a, b) => a.ts - b.ts);
    const M = F.filter(e => e.args['missing tiles'] > 0);
    const oom = ev.filter(e => e.name === 'TileManager::AssignGpuMemoryToTiles' && e.args.had_enough_memory_to_schedule_tiles_needed_now === false).length;
    console.log(tag, tab, k, 'frames', F.length, 'missFrames', M.length, 'near end', M.filter(e => end && Math.abs(e.ts - end) < 6e5).length, 'oom', oom, '::', M.slice(0, 20).map(e => `${Math.round((e.ts - end) / 1e3)}ms:${e.args['missing tiles']}`).join(' '));
    await c.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
})().catch(e => { console.error(e.message.slice(0, 400)); process.exit(1); });
