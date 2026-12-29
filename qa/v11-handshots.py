from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading
from playwright.sync_api import sync_playwright
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory='visual-v11',**k)
 def log_message(self,*a):pass
h=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=h.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{h.server_port}/';out=Path('capturas-v11')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(Path('../qa-v5-tools/chrome').resolve()),args=['--disable-gpu'])
 for w,ht in [(390,844),(844,390)]:
  p=b.new_page(viewport={'width':w,'height':ht},is_mobile=True,has_touch=True,reduced_motion='no-preference')
  p.add_init_script("let seed=137;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296")
  p.goto(url);p.evaluate("()=>localStorage.setItem('tribu_fuego_v1',JSON.stringify({uxVillageIntro:true,mute:true}))");p.reload();p.locator('.tplay').tap();p.locator('#mapw .now .disc').last.tap();p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(750)
  assert p.locator('#hand .card').count()==4
  p.screenshot(path=out/f'{w}-cuatro-cartas.jpg',quality=91)
  p.close()
 b.close()
h.shutdown()
