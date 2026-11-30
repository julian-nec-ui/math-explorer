import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1400,'height':900})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/mxiter/site/index.html'); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='/home/claude/mxiter/shot.png')
        print(errs)
        await b.close()
asyncio.run(main())
