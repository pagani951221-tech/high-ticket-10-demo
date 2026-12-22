# 產生 curtain/m1–m5.webp。先執行 sh _src/build.sh swatch ../_kit/sw/swatch.js，再把那個檔的路徑給這支程式
import base64,io,sys
from playwright.sync_api import sync_playwright as P
from PIL import Image
D=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))).replace('\\','/')+'/'
with P() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--enable-gpu']);g=b.new_page();g.on('console',lambda m:print(m.text[:900]) if m.type=='error' else None);g.on('pageerror',lambda e:print(e))
    g.set_content('<body></body>');g.add_script_tag(path=sys.argv[1]);g.wait_for_function('window.ready')
    for i in range(1,6):
        im=Image.open(io.BytesIO(base64.b64decode(g.evaluate('n=>shot(n)',i).split(',')[1]))).convert('RGB');im.resize((1000,1000),1).save(D+f'curtain/m{i}.webp',quality=80)
    b.close()
