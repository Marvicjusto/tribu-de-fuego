from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading
from playwright.sync_api import sync_playwright
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory='visual-v7',**k)
 def log_message(self,*a):pass
h=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=h.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{h.server_port}/';out=Path('capturas-v7');out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(Path('../qa-v5-tools/chrome').resolve()),args=['--disable-gpu'])
 for w,ht in [(360,740),(740,360),(390,844),(844,390)]:
  p=b.new_page(viewport={'width':w,'height':ht},has_touch=True,is_mobile=True,reduced_motion='reduce')
  err=[];p.on('pageerror',lambda e:err.append(str(e)))
  p.goto(url);p.locator('.tplay').tap();p.locator('#uxIntroOk').tap();p.locator('#go').tap();p.wait_for_selector('#map.on')
  p.evaluate("""()=>{const s=JSON.parse(localStorage.tribu_fuego_v1),n=s.active.run.map[0][0];n.type='cave';n.foes=null;n.ev=5;localStorage.tribu_fuego_v1=JSON.stringify(s)}""")
  p.reload();p.locator('.tplay').tap();p.wait_for_selector('#map.on')
  for label,selector in [('mapa','#mapw .destination'),('cueva','#e1')]:
   if label=='cueva':p.locator('#mapw .destination').first.tap()
   el=p.locator(selector).first;el.wait_for()
   box=el.bounding_box();assert box['x']>=0 and box['y']>=0 and box['x']+box['width']<=w+1 and box['y']+box['height']<=ht+1,(w,label,box)
  p.locator('#e1').tap();p.locator('#ok').tap();p.wait_for_selector('.rewardCards')
  p.locator('#compareLoot').tap()
  p.evaluate("""()=>{const s=JSON.parse(localStorage.tribu_fuego_v1);delete s.active;s.lv.taller=2;s.res={c:99,m:99,p:99,h:99};localStorage.tribu_fuego_v1=JSON.stringify(s)}""")
  p.reload();p.locator('.tplay').tap();p.locator('#eqb').tap();p.locator('#forge').tap()
  p.locator('.gearPrize').wait_for();p.screenshot(path=out/f'{w}-objeto.jpg',quality=91)
  if p.locator('#eqn').count():p.locator('#eqn').tap()
  p.locator('#kp').tap()
  assert not err,err
  print(w,ht,'PASS: rutas, cueva, recompensa, comparación y equipo',flush=True)
  p.close()
 b.close()
h.shutdown()
