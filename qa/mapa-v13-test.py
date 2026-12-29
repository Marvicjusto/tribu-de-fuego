"""Chromium mobile e2e: current routes/rewards, hero visibility, zoom, persistence, click and orientation."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import copy,threading,json
BASE=Path(__file__).resolve().parents[1];out=BASE/'qa/capturas-mapa';out.mkdir(exist_ok=True)
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(BASE),**k)
 def log_message(self,*a):pass
 def copyfile(self,*a):
  try:super().copyfile(*a)
  except(BrokenPipeError,ConnectionResetError):pass
h=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=h.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(BASE.parents[1]/'qa-v5-tools/chrome'),args=['--disable-gpu'])
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce');p.set_default_timeout(9000)
 err=[];bad=[];p.on('pageerror',lambda e:err.append(str(e)));p.on('response',lambda r:bad.append((r.status,r.url)) if r.status>=400 and '/art/' in r.url else None)
 p.add_init_script("""let seed=137;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;""")
 p.goto(f'http://127.0.0.1:{h.server_port}/')
 def state():return p.evaluate("JSON.parse(localStorage.tribu_fuego_v1)")
 def load(s):
  p.evaluate("s=>localStorage.setItem('tribu_fuego_v1',JSON.stringify(s))",s);p.reload();p.locator('.tplay').tap();p.wait_for_selector('#map.on .geoNode.now .disc');p.wait_for_timeout(150)
 def shot(n):
  p.wait_for_timeout(200);p.screenshot(path=out/f'{n}.png')
 def route_at(old,step):
  s=copy.deepcopy(old);r=s['active']['run'];path=[]
  for st in range(step):
   avail=list(range(len(r['map'][st]))) if st==0 else r['map'][st-1][path[-1]]['next']
   path.append(avail[-1] if st%2 else avail[0])
  r['step']=step;r['path']=path;return s
 def check_rect(a,b):
  assert a['x']>=b['x']-.5 and a['y']>=b['y']-.5 and a['x']+a['width']<=b['x']+b['width']+.5 and a['y']+a['height']<=b['y']+b['height']+.5,(a,b)
 def verify(s):
  st=s['active']['run']['step'];r=s['active']['run'];av=list(range(len(r['map'][st]))) if st==0 else r['map'][st-1][r['path'][-1]]['next']
  dock=p.locator('#mapw .v13Dest');now=p.locator('#mapw .geoNode.now')
  assert sorted(int(x.get_attribute('data-n')) for x in dock.all())==sorted(av)
  assert sorted(int(x.get_attribute('data-n')) for x in now.all())==sorted(av)
  assert all(x.locator('.rewardIcon').count() for x in dock.all())
  vp=p.locator('#geoViewport').bounding_box();hero=p.locator('#geoHero').bounding_box();panel=p.locator('.v13Choices').bounding_box()
  check_rect(hero,vp);assert hero['y']+hero['height']<=panel['y']+.5
  for el in dock.all():check_rect(el.bounding_box(),panel)
  for el in now.locator('.geoDisc').all():
   check_rect(el.bounding_box(),vp)
   assert el.evaluate("e=>{let r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('.geoDisc')===e}"),el.inner_html()[:100]
  assert p.locator('#geoViewport .geoRoads path.roadFill').count()>0 and p.locator('#miniToggle .miniStop').count()==sum(len(row) for row in r['map'])
  assert state()['active']['run']==s['active']['run']
 world_names=['bosque','tundra','volcan']
 for t,name in enumerate(world_names):
  p.evaluate("t=>localStorage.setItem('tribu_fuego_v1',JSON.stringify({un:3,terr:t,uxVillageIntro:true,lv:{hoguera:1},tree:{fu1:1},mute:true}))",t);p.reload();p.locator('.tplay').tap();p.wait_for_selector('#map.on .geoNode.now .disc');p.wait_for_timeout(150);fresh=state()
  for step in [0,1,5,7,8]:
   s=route_at(fresh,step);load(s);verify(s);shot(f'{name}-{step+1:02d}');print('PASS',name,'etapa',step+1,flush=True)
  s=route_at(fresh,0);load(s);verify(s)
  p.locator('#miniToggle').tap();p.wait_for_timeout(180);assert p.locator('#miniToggle').get_attribute('aria-expanded')=='true';assert all(x.is_disabled() for x in p.locator('.v13Dest').all())
  shot(f'{name}-mini-abierto');p.locator('#miniToggle').tap();p.wait_for_timeout(180);assert p.locator('#miniToggle').get_attribute('aria-expanded')=='false';verify(s)
  # Test secondary controls and that exact run persists on resize.
  p.locator('#mdeck').tap();assert p.locator('#ov.on').count();load(s)
  p.locator('#meq').tap();assert p.locator('#ov.on').count();load(s)
  p.locator('#pathsGuide').tap();assert p.locator('#ov.on').count();load(s)
  p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(350)
  assert not p.locator('.v13Choices').count();assert 'overworld_' in p.locator('#geoViewport').get_attribute('style');assert p.locator('.geoSign:visible').count();assert state()['active']['run']==s['active']['run']
  p.set_viewport_size({'width':390,'height':844});p.wait_for_timeout(350);verify(s)
  # Actual entrypoint: selecting the exact reachable destination reaches its encounter.
  pick=p.locator('.v13Dest').first;idx=int(pick.get_attribute('data-n'));node=s['active']['run']['map'][0][idx]
  pick.tap();p.wait_for_selector('#fight.on #hand .card');p.wait_for_timeout(200);assert state()['active']['run']['path'][0]==idx
  assert state()['active']['fight']['foes'][0]['id']==node['foes'][0],(state()['active']['fight'],node)
  assert not err and not bad,(err,bad)
 print('PASS 3 biomas, 15 etapas, zoom, rutas/recompensas, personaje sin solape, mazo/equipo/rutas, rotación sin cambio de reglas, entrada real combate; sin errores JS/assets',flush=True)
 b.close()
h.shutdown()
