import base64
from pathlib import Path
import os
ROOT=str(Path(__file__).resolve().parent)+'/'
F=ROOT+'fonts/'
rng={'latin':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215','vietnamese':'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'}
face=''.join(f"@font-face{{font-family:'BVP';font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{base64.b64encode(open(F+f'be-vietnam-pro-{s}-{w}-normal.woff2','rb').read()).decode()}) format('woff2');unicode-range:{rng[s]}}}" for s in rng for w in (400,600,800))
r=lambda n:open(ROOT+'src/'+n,encoding='utf-8').read()
I=ROOT+'img/'
import os,json
uri=lambda f:'data:'+('video/mp4' if f.endswith('mp4') else 'image/webp')+';base64,'+base64.b64encode(open(I+f,'rb').read()).decode()
photo={('video' if f.endswith('mp4') else f[:-5]):uri(f) for f in sorted(os.listdir(I)) if not f.startswith('.')}
js='const PHOTO='+json.dumps(photo)+';'+''.join(r(n) for n in ['data.js','icons.js','sim.js','dash.js','logic.js','stage.js','lab3d.js','ui.js'])
html=f'''<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SDT: demo 6 nhiệm vụ</title>
<meta name="claude:search" content="Bản demo web học tập cá nhân hoá bài cầu giấy, giao diện dashboard xanh dương, khảo sát 5 câu, mô phỏng thử tải trên ảnh, học liệu và mô hình 3D chuyển động. Người xem đóng vai học sinh hoặc giáo viên đi qua 6 chặng, 2 vòng với dữ liệu giả.">
<style>{face}{r('style.css')}</style></head><body><div id="app"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script><script>{js}</script></body></html>'''
open(ROOT+'index.html','w',encoding='utf-8').write(html); print(len(html))
