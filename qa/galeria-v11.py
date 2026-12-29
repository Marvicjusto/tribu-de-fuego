from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import threading,copy,json,os
BASE=Path(__file__).resolve().parents[2]
OUT=BASE/'galeria-v11';OUT.mkdir(exist_ok=True)
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(BASE/'visual-v11'),**k)
 def log_message(self,*a):pass
 def copyfile(self,*a):
  try:super().copyfile(*a)
  except (BrokenPipeError,ConnectionResetError):pass
h=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=h.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(BASE.parent/'qa-v5-tools/chrome'),args=['--disable-gpu'])
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
 p.set_default_timeout(8000)
 p.add_init_script("let seed=137;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;")
 def tap(s):p.locator(s).first.tap()
 def shot(n):
  for w,ht,tag in [(390,844,'V'),(844,390,'H')]:
   p.set_viewport_size({'width':w,'height':ht});p.wait_for_timeout(420);p.screenshot(path=OUT/f'{n}-{tag}.jpg',quality=91)
  p.set_viewport_size({'width':390,'height':844});p.wait_for_timeout(300)
  print(n,flush=True)
 def state():return p.evaluate("JSON.parse(localStorage.tribu_fuego_v1)")
 def load(s,sel=None):
  sel=sel or ('.tplay' if s.get('active') else '#title [data-m=vill]')
  p.evaluate("s=>localStorage.setItem('tribu_fuego_v1',JSON.stringify(s))",s);p.reload();tap(sel);p.wait_for_timeout(350)
 p.goto(f'http://127.0.0.1:{h.server_port}/');shot('01-Inicio');tap('.tplay');tap('#uxIntroOk');shot('02-Aldea')
 origin=state()
 tap('#eqb');shot('03-Equipo');load(origin)
 tap('#trb');shot('04-Mejoras');tap('[data-tab=hab]');shot('05-Habilidades');load(origin)
 tap('#matb');shot('06-Tapetes');tap('#backMat')
 tap('#settings');shot('07-Ajustes');load(origin)
 for world, name in [(0,'Bosque'),(1,'Tundra'),(2,'Volcan')]:
  village=copy.deepcopy(origin);village.update(un=3,terr=world);load(village);tap('#go');p.wait_for_selector('#map.on .now .disc')
  shot(f'{8+world:02d}-Mapa-{name}')
  base=state()
  if world==0:
   tap('#miniToggle');shot('11-Minimapa');tap('#miniToggle')
   tap('#mdeck');shot('12-Mazo');load(base)
   tap('#mapw .now .disc');p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(700);shot('13-Combate-Bosque')
   tap('#hand .card.ok');shot('14-Carta-inspeccionada')
   # Capture the actual victory and reward using a controlled test encounter, not a fabricated screen.
   f=state();f['active']['fight']['foes'][0].update(hp=1,block=0,burn=0)
   f['active']['fight']['hand']=[{'id':'garrote','up':False},{'id':'cuero','up':False},{'id':'antorcha','up':False},{'id':'lanza','up':False}]
   f['active']['fight']['energy']=3
   load(f);p.wait_for_selector('#hand .card.ok');p.locator('#hand .card').first.focus();p.keyboard.press('j');p.wait_for_selector('#ov.on');shot('15-Victoria')
   if p.locator('#kp:visible').count():tap('#kp');p.wait_for_timeout(400)
   if p.locator('.grid.static:visible').count():shot('16-Recompensa')
   for typ, num in [('cave','17'),('camp','19'),('treasure','21')]:
    t=copy.deepcopy(base);t['active']['run']['map'][0][0].update(type=typ,foes=None,ev=0);t['active']['run']['hp']=20
    load(t);tap('#mapw .now .disc');p.wait_for_selector('#ov.on');shot(num+'-'+typ)
    if typ=='cave':tap('#e1');tap('#sceneConfirm');p.wait_for_selector('#ok');shot('18-Cueva-resultado')
    if typ=='camp':tap('#c1');tap('#sceneConfirm');p.wait_for_selector('#campDone');shot('20-Fogata-resultado')
  else:
   tap('#mapw .now .disc');p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(600);shot(f'{22+world:02d}-Combate-{name}')
  # Each world boss, same actual game engine via prepared checkpoint.
  t=copy.deepcopy(base);r=t['active']['run'];r['step']=8;r['path']=[0]*8
  load(t);tap('#mapw .now .disc');p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(600);shot(f'{25+world:02d}-Jefe-{name}')
  if world==0:
   f=state();f['active']['run']['hp']=1;f['active']['fight']['block']=0;f['active']['fight']['foes'][0].update(next='garr',en=2,emax=2,burn=0)
   load(f);tap('#endt');p.wait_for_selector('#home',timeout=15000);shot('28-Derrota')
 b.close()
h.shutdown()
