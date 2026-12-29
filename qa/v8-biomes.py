from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,json
from playwright.sync_api import sync_playwright
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory='visual-v8',**k)
 def log_message(self,*a):pass
h=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=h.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{h.server_port}/';out=Path('capturas-v8')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(Path('../qa-v5-tools/chrome').resolve()),args=['--disable-gpu'])
 for t in (0,1,2):
  p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
  e=[];bad=[];p.on('pageerror',lambda x:e.append(str(x)));p.on('response',lambda r:bad.append(r.url) if r.status>=400 and '/art/' in r.url else None)
  p.goto(url);p.evaluate("t=>localStorage.setItem('tribu_fuego_v1',JSON.stringify({un:3,terr:t,uxVillageIntro:true,lv:{hoguera:1},tree:{fu1:1},mute:true}))",t);p.reload();p.locator('.tplay').tap()
  p.wait_for_selector('#map.on .geoNode.now .disc');p.wait_for_timeout(200)
  assert p.locator('#geoViewport').get_attribute('class').endswith(str(t))
  p.screenshot(path=out/f'bioma-{t}-vertical.jpg',quality=91)
  p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(350)
  assert p.locator('.geoNode.now').count()>=2
  p.screenshot(path=out/f'bioma-{t}-horizontal.jpg',quality=91)
  assert not e and not bad,(e,bad)
  print(t,'PASS bioma y rotación',flush=True)
  p.close()
 b.close()
h.shutdown()
