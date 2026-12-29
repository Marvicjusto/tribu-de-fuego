from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import threading,json,copy
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory='visual-v10',**k)
 def log_message(self,*a):pass
 def copyfile(self,*a):
  try:super().copyfile(*a)
  except(BrokenPipeError,ConnectionResetError):pass
h=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=h.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{h.server_port}/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(Path('../qa-v5-tools/chrome').resolve()),args=['--disable-gpu'])
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
 errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
 p.add_init_script("""const later=setTimeout;window.setTimeout=(fn,ms,...args)=>later(fn,ms===1100?850:Math.max(ms*.2,1),...args);""")
 p.goto(url)
 def state():return p.evaluate("JSON.parse(localStorage.tribu_fuego_v1)")
 def load(s):p.evaluate("s=>{localStorage.clear();if(s)localStorage.setItem('tribu_fuego_v1',JSON.stringify(s))}",s);p.reload();p.locator('.tplay').tap();p.wait_for_timeout(250)
 def tap(sel):p.locator(sel).first.tap()
 for file in ['aldea','antes-jefe','jefe-en-curso']:
  old=json.loads((Path('../revision-v5/guardados')/(file+'.json')).read_text());load(old)
  for k in ['res','lv','items','eq','ilv','tree','sk','wins','un','terr']:
   assert state()[k]==old[k],(file,k,state()[k],old[k])
  if 'active' in old:assert state()['active']['run']==old['active']['run']
  if file=='jefe-en-curso':
   p.wait_for_selector('#hand .card.ok');before=old['active']['fight'];after=state()['active']['fight']
   for k in ['hand','draw','energy','foes','turn']:assert before[k]==after[k],k
  print('legacy',file,'PASS',flush=True)
 # First defeat award is pending once, survives reload, becomes choice and never repeats.
 load(None);p.wait_for_selector('#uxIntroOk');tap('#uxIntroOk');tap('#go')
 for attempt in (1,2):
  tap('#mapw .now .disc');p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(250)
  s=state();s['active']['run']['hp']=1;s['active']['fight']['block']=0;s['active']['fight']['foes'][0].update(next='garr',en=2,emax=2,burn=0)
  load(s);p.wait_for_selector('#hand .card.ok');tap('#endt');p.wait_for_selector('#home')
  end=state()
  if attempt==1:
   assert end.get('initiationPending') and not end.get('initiationDone')
   load(end);p.wait_for_selector('[data-init]');tap('[data-init="fu1"]');p.wait_for_selector('#map.on')
   assert state()['initiationDone'] and not state()['initiationPending'] and state()['tree']['fu1']
  else:
   assert end.get('initiationDone') and not end.get('initiationPending') and end['tree']['fu1']
   tap('#home');p.wait_for_selector('#village.on');assert not p.locator('[data-init]:visible').count()
  print('derrota',attempt,'PASS',flush=True)
 # Resize final forks and ensure reachable nodes remain hittable; preserve snapshot exactly.
 load(end);p.wait_for_selector('#map.on')
 s=state()
 for step in (6,7,8):
  s0=copy.deepcopy(s);r=s0['active']['run'];r['step']=step;r['path']=[0]*step
  load(s0);p.wait_for_selector('#map.on .now .disc');a=state()['active']['run']
  for w,ht in [(390,844),(844,390),(360,800),(844,390)]:
   p.set_viewport_size({'width':w,'height':ht});p.wait_for_timeout(350)
   assert state()['active']['run']==a
   locs=p.locator('#mapw .now .disc')
   for el in locs.all():
    assert el.evaluate("e=>{let r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&document.elementFromPoint(x,y)?.closest('.disc')===e}")
  print('rotación etapa',step+1,'PASS',flush=True)
 assert not errs,errs
 b.close()
h.shutdown()
