from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile
OUT=tempfile.gettempdir()+'/'
URL=(Path(__file__).resolve().parent/'index.html').as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    errs=[]
    for w,h,t in [(1280,900,'d'),(390,844,'m')]:
        pg=b.new_page(viewport={'width':w,'height':h}); pg.on('pageerror',lambda e:errs.append(str(e)))
        None
        pg.goto(URL); pg.wait_for_timeout(600)
        pg.click('.side [data-v="lotrinh"]'); pg.wait_for_timeout(1600); pg.screenshot(path=f'{OUT}r_{t}.png',full_page=True)
        sel='.road [data-v="3"]' if t=='d' else '.vroad [data-v="3"]'
        pg.click(sel); pg.wait_for_timeout(500); pg.screenshot(path=f'{OUT}r_{t}3.png',full_page=True)
        print(t,pg.inner_text('.stop h2'),pg.evaluate('document.documentElement.scrollWidth'))
        pg.click('.stop [data-a="labst2"]'); pg.wait_for_timeout(500); print(pg.inner_text('h1'))
    print('errors',errs)
