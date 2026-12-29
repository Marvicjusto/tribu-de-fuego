from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,copy
from playwright.sync_api import sync_playwright
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory='visual-v8',**k)
 def log_message(self,*a):pass
h=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=h.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{h.server_port}/';out=Path('capturas-v8')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(Path('../qa-v5-tools/chrome').resolve()),args=['--disable-gpu'])
 for w,ht in [(390,844),(844,390)]:
  p=b.new_page(viewport={'width':w,'height':ht},is_mobile=True,has_touch=True,reduced_motion='reduce')
  p.set_default_timeout(10000);err=[];p.on('pageerror',lambda e:err.append(str(e)))
  def tap(q):p.locator(q).first.tap()
  def state():return p.evaluate("JSON.parse(localStorage.tribu_fuego_v1)")
  def load(s):p.evaluate("s=>localStorage.setItem('tribu_fuego_v1',JSON.stringify(s))",s);p.reload();tap('.tplay');p.wait_for_selector('#map.on .now .disc')
  def snap(n):p.wait_for_timeout(120);p.screenshot(path=out/f'{w}-{n}.jpg',quality=91)
  p.goto(url);tap('.tplay');tap('#uxIntroOk');tap('#go');p.wait_for_selector('#map.on .now .disc');base=state()
  for typ,id,name in [('cave','e1','cueva-natural'),('camp','c3','fogata-natural')]:
   q=copy.deepcopy(base);n=q['active']['run']['map'][0][0];n.update(type=typ,foes=None,ev=0);q['active']['run']['hp']=20
   load(q);tap('#mapw .now .disc');p.wait_for_selector('#'+id)
   snap(name);before=state()['active']['run']
   tap('#'+id);assert p.locator('#'+id).get_attribute('aria-pressed')=='true';assert state()['active']['run']==before
   snap(name+'-examinar')
   tap('#'+id)
   if typ=='cave':p.wait_for_selector('#ok');snap('cueva-natural-resultado')
   else:p.wait_for_selector('.grid.static [data-i]');tap('.grid.static [data-i]');tap('#applyCard');p.wait_for_selector('#campDone');snap('fogata-natural-resultado')
  assert not err,err
  print(w,ht,'PASS: selección no altera partida, segunda pulsación aplica una vez',flush=True)
  p.close()
 b.close()
h.shutdown()
