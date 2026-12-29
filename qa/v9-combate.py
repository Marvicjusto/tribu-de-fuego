from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,copy
from playwright.sync_api import sync_playwright
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory='visual-v9',**k)
 def log_message(self,*a):pass
h=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=h.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{h.server_port}/';out=Path('capturas-v9');out.mkdir(exist_ok=True)
def overlap(a,b):return max(0,min(a['x']+a['width'],b['x']+b['width'])-max(a['x'],b['x']))*max(0,min(a['y']+a['height'],b['y']+b['height'])-max(a['y'],b['y']))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(Path('../qa-v5-tools/chrome').resolve()),args=['--disable-gpu'])
 for w,ht in [(390,844),(844,390),(360,740),(740,360)]:
  p=b.new_page(viewport={'width':w,'height':ht},is_mobile=True,has_touch=True,reduced_motion='reduce');p.set_default_timeout(10000)
  p.add_init_script("const later=setTimeout;window.setTimeout=(fn,ms,...args)=>later(fn,ms===1100?850:Math.max(ms*.2,1),...args)")
  errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
  def tap(s):p.locator(s).first.tap()
  p.goto(url);tap('.tplay');tap('#uxIntroOk');tap('#go');tap('#mapw .now .disc');p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(180)
  st=p.evaluate("JSON.parse(localStorage.tribu_fuego_v1)");f=st['active']['fight'];other=copy.deepcopy(f['foes'][0]);other['i']=1;other['id']='lobo';f['foes'].append(other)
  p.evaluate("s=>localStorage.setItem('tribu_fuego_v1',JSON.stringify(s))",st);p.reload();tap('.tplay');p.wait_for_selector('#foeQueue:visible');p.wait_for_timeout(150)
  q=p.locator('#foeQueue').bounding_box()
  for sel in ['#foeinfo','#foe .spr','#foe .tel']:
   r=p.locator(sel).bounding_box()
   assert not r or overlap(q,r)<1,(w,sel,q,r)
  ctl=p.locator('#endt').bounding_box(); assert ctl['x']>=0 and ctl['x']+ctl['width']<=w+1
  p.screenshot(path=out/f'{w}-combate-doble.jpg',quality=91);assert not errs,errs
  print(w,ht,'PASS enemigos en espera sin superponer',flush=True)
  p.close()
 b.close()
h.shutdown()
