import asyncio, json
from playwright.async_api import async_playwright
JS_INIT = """
window.__lt = []; window.__frames = [];
new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true });
"""
async def fps(pg, ms):
    return await pg.evaluate("""ms => new Promise(res => { const t0 = performance.now(); let n = 0, worst = 0, last = t0;
      const f = now => { n++; worst = Math.max(worst, now - last); last = now; if (now - t0 < ms) requestAnimationFrame(f); else res({ fps: Math.round(n * 1000 / (now - t0)), worstFrame: Math.round(worst) }); };
      requestAnimationFrame(f); })""", ms)
async def lt(pg, since):
    return await pg.evaluate("s => window.__lt.filter(([t]) => t >= s)", since)
async def now(pg): return await pg.evaluate("performance.now()")
async def click_sw(pg, fx):
    await pg.evaluate("""fx => { const sw = document.querySelector('[role=switch][aria-label*="mode"]'); const r = sw.getBoundingClientRect(); sw.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + r.width * fx, clientY: r.top + r.height / 2, detail: 1 })); }""", fx)
async def scenario(pg, name, act, watch=1800):
    t = await now(pg)
    await act()
    f = await fps(pg, watch)
    l = await lt(pg, t)
    return {'name': name, **f, 'longTasks': len(l), 'longestTask': max([d for _, d in l], default=0)}
async def run(vw, vh, cpu):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': vw, 'height': vh})
        pg = await ctx.new_page()
        cdp = await ctx.new_cdp_session(pg)
        if cpu > 1: await cdp.send('Emulation.setCPUThrottlingRate', {'rate': cpu})
        await pg.add_init_script(JS_INIT)
        t0 = asyncio.get_event_loop().time()
        await pg.goto('file:///home/claude/mxiter/site/app.html')
        await pg.wait_for_selector('h1')
        nav = await pg.evaluate("(() => { const n = performance.getEntriesByType('navigation')[0]; const p = performance.getEntriesByType('paint').find(e => e.name === 'first-contentful-paint'); return { domContentLoaded: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), firstPaint: p ? Math.round(p.startTime) : null }; })()")
        await pg.wait_for_timeout(1500)
        out = {'screen': f'{vw}x{vh}', 'cpu': f'{cpu}x slower', **nav, 'startupLongTasks': await lt(pg, 0)}
        res = []
        tab = lambda op: (lambda: pg.click(f'nav[aria-label=Operations] button[data-op={op}]'))
        res.append(await scenario(pg, 'tab → Multiplication', tab('multiplication')))
        res.append(await scenario(pg, 'tab → Fractions', tab('fractions')))
        res.append(await scenario(pg, 'tab → Addition', tab('addition')))
        async def explain():
            b = await pg.query_selector('button:has-text("Explain to Me"):visible')
            await b.click()
        res.append(await scenario(pg, 'Explain to Me (first 3 s)', explain, 3000))
        await pg.click('button:has-text("Stop"):visible'); await pg.wait_for_timeout(800)
        res.append(await scenario(pg, '→ Lessons', lambda: click_sw(pg, 0.5)))
        res.append(await scenario(pg, 'open lesson 5', lambda: pg.click('[data-lesson-card=a5]')))
        res.append(await scenario(pg, 'Try it tab', lambda: pg.click('[data-lesson-tab="Try it"]')))
        async def key():
            e = await pg.eval_on_selector('[data-try-keypad]', 'k => k.dataset.expect')
            await pg.click(f'[data-try-keypad] button:text-is("{e}")')
        res.append(await scenario(pg, 'Try it: a key', key, 800))
        res.append(await scenario(pg, '→ Testing', lambda: click_sw(pg, 0.84)))
        res.append(await scenario(pg, 'Show me how', lambda: pg.click('button:has-text("Show me how"):visible')))
        res.append(await scenario(pg, 'Show me how: Play (3 s)', lambda: pg.click('[data-demo-play]'), 3000))
        out['scenarios'] = res
        out['heapMB'] = round((await pg.evaluate("performance.memory ? performance.memory.usedJSHeapSize : 0")) / 1e6, 1)
        await b.close()
        return out
async def main():
    for vw, vh, cpu in [(1456, 828, 1), (495, 1100, 4)]:
        try: print(json.dumps(await run(vw, vh, cpu), indent=1))
        except Exception as e: print('ERR', vw, vh, e)
asyncio.run(main())
