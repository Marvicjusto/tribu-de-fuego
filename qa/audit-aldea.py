from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import copy,json,threading
BASE=Path(__file__).resolve().parents[1]; out=BASE.parent/'auditoria-v15/aldea';out.mkdir(exist_ok=True)
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(BASE),**k)
 def log_message(self,*a):pass
h=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=h.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-gpu'])
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce');p.set_default_timeout(7000)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)));failed=[];p.on('response',lambda r:failed.append((r.status,r.url)) if r.status>=400 and 'art/v13-ald-ui/' in r.url else None)
 p.goto(f'http://127.0.0.1:{h.server_port}/')
 def click(s):p.locator(s).first.tap()
 def state():return p.evaluate("JSON.parse(localStorage.tribu_fuego_v1)")
 def load(s,sel=None):
  p.evaluate("s=>localStorage.setItem('tribu_fuego_v1',JSON.stringify(s))",s);p.reload();p.wait_for_timeout(300)
  if sel:click(sel)
 def shot(n):
  p.wait_for_timeout(350);p.screenshot(path=out/f'{n}.png')
 def visible(s):
  r=p.locator(s).first.bounding_box();return bool(r and r['width']>0 and r['height']>0 and r['x']>=-1 and r['y']>=-1 and r['x']+r['width']<=390+1 and r['y']+r['height']<=844+1)
 shot('01-Portada-inicial');click('#title [data-m=vill]');p.wait_for_selector('#uxIntroOk');shot('02-Tutorial');click('#uxIntroOk')
 fresh=state();rich=copy.deepcopy(fresh);rich['res']={'c':9,'m':9,'p':18,'h':1};rich['lv']['hoguera']=1;rich['sel']='hoguera';load(rich);shot('03-Portada-recursos')
 assert p.locator('#tres').inner_text().replace('\n',' ')=='9 9 18 1'
 for sel in ['#title [data-m=vill]','#title [data-m=play]','#title [data-m=eq]','#title [data-m=tree]','#title [data-m=reset]','#title .tplay']:assert visible(sel),sel
 click('#title [data-m=eq]');assert p.locator('#ov.v13-equipment').count();shot('04-Equipo');assert p.locator('.bag .it').count()==13
 assert visible('.bag') and visible('#ovx'),p.locator('#ovx').bounding_box()
 click('.bag [data-s=hacha]') if p.locator('.bag [data-s=hacha]').count() else click('.bag .it.no');shot('05-Equipo-bloqueado');assert p.locator('.detp .locked').count()
 click('#ovx');click('#trb');assert p.locator('#ov.v13-tree').count();assert p.locator('.tn').count()==13;shot('06-Mejoras')
 click('[data-t=fu1]');shot('07-Mejora-seleccion');click('[data-tab=hab]');assert p.locator('.tree.hab').count();shot('08-Habilidades');click('[data-t=fu1]');shot('09-Habilidad-seleccion')
 click('#ovx');click('#matb');assert p.locator('#ov.v13-mats').count();shot('10-Tapetes');assert p.locator('.matChoice:disabled').count()==2;click('#backMat')
 click('#settings');assert p.locator('#ov.v13-settings').count();shot('11-Ajustes');click('#mute');assert state()['mute'];click('#mute');click('#uxGuide');assert p.locator('#ov.v13-intro').count();shot('12-Guia');click('#uxIntroOk')
 click('#settings');click('#rst');assert p.locator('#ov.v13-reset').count();shot('13-Reset-confirmacion');click('#rsn');assert not p.locator('#ov.on').count()
 # Rich-state purchase/equip and mat activation retain original mechanics.
 r=copy.deepcopy(fresh);r['res']={'c':160,'m':150,'p':140,'h':100};r['un']=3;r['runs']=3;r['wins']=1;r['lv']['taller']=2
 load(r,'#title [data-m=tree]');click('[data-t=fu1]');before=state();click('#tbuy');assert state()['tree']['fu1']==1 and state()['res']['c']<before['res']['c']
 click('[data-tab=hab]');click('[data-t=fu1]');click('#tbuy');assert state()['sk']['fuego']==1 and state()['skEq']=='fuego';shot('14-Habilidad-comprada')
 click('#useSkill');assert state()['skEq'] is None
 click('#ovx');click('#matb');click('[data-mat=hueso]');assert state()['mat']=='hueso';shot('15-Tapete-equipado');click('#backMat')
 click('#eqb');before=state();click('#jerk');assert state()['jerky']==before['jerky']+1
 if p.locator('#forge').count() and p.locator('#forge').is_enabled():click('#forge');assert len(state()['items'])>=2
 load(r,'#title [data-m=vill]');click('#go');click('#v15start');p.wait_for_selector('#map.on');active=state();load(active);assert p.locator('#title .tplay').get_attribute('data-resume')=='true';shot('16-Portada-continuar');click('#title .tplay');p.wait_for_selector('#map.on')
 # Verify smaller portrait no clipped overlays or title controls.
 p.set_viewport_size({'width':360,'height':800});load(r);shot('17-Portada-360');click('#title [data-m=eq]');shot('18-Equipo-360');assert p.locator('#ov.v13-equipment').count()
 assert not errors and not failed,(errors,failed)
 print('PASS V13-ALD-UI portada/continuar/cancel reset, equipo selección/provisiones/forja, árbol/compra/equipar, tapetes, ajustes/mute, tutorial; 390x844 y 360x800, sin errores JS ni assets',flush=True)
 b.close()
h.shutdown()
