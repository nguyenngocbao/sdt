from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile
OUT=tempfile.gettempdir()+'/'
URL=(Path(__file__).resolve().parent/'index.html').as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    errs=[]
    for W,H,tag in [(1440,900,'d'),(390,844,'m')]:
        pg=b.new_page(viewport={'width':W,'height':H})
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
        None
        pg.goto(URL); pg.wait_for_timeout(900)
        def go(role,page):
            pg.click(f'[data-a="role"][data-v="{role}"]'); pg.click(f'.side [data-v="{page}"]'); pg.wait_for_timeout(300)
        def shot(n):
            pg.screenshot(path=f'{OUT}k_{tag}_{n}.png',full_page=True)
            print(tag,n,'width',pg.evaluate('document.documentElement.scrollWidth'),'nan',pg.evaluate("/NaN|undefined/.test(document.querySelector('.canvas').innerText)"))
        shot('tq')
        for k in ['lotrinh','xuong','nv','hoclieu','bansao']: go('hs',k); shot(k)
        for k in ['gvtq','gvcn','lop','compare','rubrics','rules']: go('gv',k); shot(k)
        go('gv','gvtq'); pg.select_option('[data-grp]','3'); shot('grp3')
        go('hs','tongquan'); pg.select_option('[data-sid]','c'); shot('dc')
        pg.click('[data-a="reset"]'); shot('survey')
        pg.click('[data-a="qauto"]'); shot('ketqua')
        pg.click('.side [data-v="tongquan"]'); pg.wait_for_timeout(300); shot('tq_new')
    print('errors',errs[:8])
