from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile
OUT=tempfile.gettempdir()+'/'
URL=(Path(__file__).resolve().parent/'index.html').as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    errs=[]
    def page(w,h):
        pg=b.new_page(viewport={'width':w,'height':h}); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type=='error' and 'accounts' not in m.text and errs.append(m.text))
        None
        pg.goto(URL); pg.wait_for_timeout(800); return pg
    pg=page(1280,900); pg.wait_for_timeout(5000); pg.screenshot(path=OUT+'m_tq.png')
    pg.click('.side [data-v="xuong"]')
    for st,wait,n in [(1,4,'s1'),(2,9,'s2'),(3,9,'s3'),(5,5,'s5'),(6,9,'s6')]:
        pg.click(f'[data-a="labst"][data-v="{st}"]'); pg.wait_for_timeout(300); pg.click('.labbar [data-v="auto"]'); pg.wait_for_timeout(wait*1000); pg.screenshot(path=f'{OUT}m_{n}.png'); print(n,pg.inner_text('.say'))
    pg.click('[data-a="reset"]'); pg.wait_for_timeout(1000)
    for v in (5,3,4): pg.click(f'[data-a="q"][data-v="{v}"]'); pg.wait_for_timeout(200)
    pg.wait_for_timeout(5000); pg.screenshot(path=OUT+'m_ks.png')
    pg.click('[data-a="qauto"]'); pg.wait_for_timeout(5000); pg.screenshot(path=OUT+'m_kq.png')
    g=page(1280,900); g.click('[data-a="role"][data-v="gv"]'); g.click('.side [data-v="compare"]'); g.wait_for_timeout(6000); g.screenshot(path=OUT+'m_duo.png')
    m=page(390,844); m.wait_for_timeout(5000); m.screenshot(path=OUT+'m_mtq.png'); m.click('.side [data-v="xuong"]'); m.click('.labbar [data-v="auto"]'); m.wait_for_timeout(6000); m.screenshot(path=OUT+'m_mx.png',full_page=True)
    print('width',m.evaluate('document.documentElement.scrollWidth')); print('errors',errs[:6])
