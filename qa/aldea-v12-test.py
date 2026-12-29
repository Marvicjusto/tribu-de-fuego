from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import copy,json,threading
BASE=Path(__file__).resolve().parents[1]; out=BASE/'qa/capturas-aldea';out.mkdir(exist_ok=True)
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(BASE),**k)
 def log_message(self,*a):pass
h=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=h.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(BASE.parents[1]/'qa-v5-tools/chrome'),args=['--disable-gpu'])
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce');p.set_default_timeout(7000)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)));failed=[];p.on('response',lambda r:failed.append((r.status,r.url)) if r.status>=400 and '/art/v12/' in r.url else None)
 p.goto(f'http://127.0.0.1:{h.server_port}/');p.locator('.tplay').tap();p.locator('#uxIntroOk').tap();p.wait_for_timeout(250)
 def click(s):p.locator(s).first.tap()
 def state():return p.evaluate("JSON.parse(localStorage.tribu_fuego_v1)")
 def load(s):p.evaluate("s=>localStorage.setItem('tribu_fuego_v1',JSON.stringify(s))",s);p.reload();click('#title [data-m=vill]');p.wait_for_timeout(300)
 def shot(n):
  p.wait_for_timeout(400);p.screenshot(path=out/f'{n}.png')
 def dims(w,h):
  p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(300)
 def check_visible(s):
  r=p.locator(s).first.bounding_box();assert r and r['width']>0 and r['height']>0 and r['x']>=-1 and r['y']>=-1 and r['x']+r['width']<=p.viewport_size['width']+1 and r['y']+r['height']<=p.viewport_size['height']+1,(s,r)
 fresh=state();mock=copy.deepcopy(fresh);mock['res']={'c':9,'m':9,'p':18,'h':1};mock['lv']['hoguera']=1;mock['sel']='hoguera';load(mock);shot('01-Aldea-mock-vertical')
 assert p.locator('#vres').inner_text().replace('\n',' ')=='9 9 18 1'
 assert p.locator('#upg').is_disabled()
 assert p.locator('.v12-tag').count()==6
 assert p.locator('#binfo h3').inner_text()=='Hoguera'
 dims(844,390);shot('02-Aldea-mock-horizontal')
 for s in ['#settings','#go','#eqb','#trb','#matb','#upg','#terrs','#scene','.v12-hero']:check_visible(s)
 dims(360,800);shot('03-Aldea-360x800')
 for s in ['#settings','#go','#eqb','#trb','#matb','#upg','#terrs','#scene','.v12-hero']:check_visible(s)
 dims(390,844)
 # Each tile selection remains functional. Pick forge and inspect long text
 for key in ['choza','totem','taller','muro','despensa','hoguera']:
  click(f'[data-b={key}]');assert state()['sel']==key, key
  if key=='taller':shot('04-Taller-vertical')
 # Exact live state changes, dynamic costs/level/resource updates
 rich=copy.deepcopy(fresh);rich['res']={'c':160,'m':160,'p':160,'h':80};rich['runs']=3;rich['un']=3;rich['wins']=1;rich['ascMax']=2;load(rich)
 click('[data-b=hoguera]');assert p.locator('#upg').is_enabled();before=state();click('#upg');after=state()
 assert after['lv']['hoguera']==before['lv']['hoguera']+1
 assert after['res']['c']<before['res']['c'] and after['res']['m']<before['res']['m']
 assert p.locator('[data-b=hoguera] .v12-tag').inner_text()=='Nv 1'
 assert '56' in p.locator('.v12-effect').inner_text()
 shot('05-Aldea-actualizada-vertical')
 click('#terrs [data-t="1"]');assert state()['terr']==1
 click('#terrs [data-t="2"]');assert state()['terr']==2
 click('#asc');assert state()['asc']==1
 dims(844,390);shot('06-Aldea-biomas-horizontal')
 click('#eqb');assert p.locator('#ov.on').count();load(rich);click('#trb');assert p.locator('#ov.on').count();load(rich);click('#matb');assert p.locator('#ov.on').count();load(rich);click('#settings');assert p.locator('#ov.on').count();click('#ovx')
 click('#go');p.wait_for_selector('#map.on');shot('07-Caceria-horizontal')
 assert not errors and not failed,(errors,failed)
 print('PASÓ selección 6 edificios, precios y mejoras reales, biomas 3/ascensión, navegación y cacería; 360x800, 390x844 y 844x390; sin errores JS/cargas V12',flush=True)
 b.close()
h.shutdown()
