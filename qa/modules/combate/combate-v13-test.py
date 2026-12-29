from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import threading,copy,json,math,sys
ROOT=Path(__file__).resolve().parents[1]
CHROME=ROOT.parents[1]/'qa-v5-tools/chrome'
OUT=ROOT/'qa/capturas-combate-v13';OUT.mkdir(exist_ok=True)
class S(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(ROOT),**k)
 def log_message(self,*a):pass
 def copyfile(self,*a):
  try:super().copyfile(*a)
  except(BrokenPipeError,ConnectionResetError):pass
h=ThreadingHTTPServer(('127.0.0.1',0),S);threading.Thread(target=h.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{h.server_port}/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(CHROME),args=['--disable-gpu','--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='no-preference')
 p.set_default_timeout(10000)
 errs=[];bad=[]
 p.on('pageerror',lambda e:errs.append(str(e)))
 p.on('response',lambda r:bad.append(r.url) if r.status>=400 and '/art/' in r.url else None)
 def tap(sel):p.locator(sel).first.tap()
 def state():return p.evaluate("JSON.parse(localStorage.tribu_fuego_v1)")
 def load(s,sel='.tplay'):
  p.evaluate("s=>localStorage.setItem('tribu_fuego_v1',JSON.stringify(s))",s);p.reload();tap(sel)
 def shot(n):p.wait_for_timeout(400);p.screenshot(path=OUT/(n+'.png'));print('capture',n,flush=True)
 def check():
  bounds=p.evaluate("""()=>{
   const r=e=>{let x=e.getBoundingClientRect();return {x:x.x,y:x.y,r:x.right,b:x.bottom,w:x.width,h:x.height}};
   const pick=s=>r(document.querySelector(s)),items=[...document.querySelectorAll('#fight .info .st>span')].map(r);
   return {pl:pick('#pl'),foe:pick('#foe'),pHp:pick('#plinfo .hpb'),fHp:pick('#foeinfo .hpb'),pInfo:pick('#plinfo'),fInfo:pick('#foeinfo'),ctl:pick('#fight .ctl'),hand:[...document.querySelectorAll('#hand .card')].map(r),statuses:items,ctrl:[...document.querySelectorAll('#fight .ctl button,#fight #pdisc,#fight #energy')].filter(e=>e.getClientRects().length).map(e=>({id:e.id,...r(e)}))}
  }""")
  assert abs(bounds['pHp']['y']-bounds['fHp']['y'])<1,bounds
  assert bounds['pInfo']['b']<=bounds['pl']['y']+1 and bounds['fInfo']['b']<=bounds['foe']['y']+1,bounds
  for r in bounds['statuses']:
   for hp in [bounds['pHp'],bounds['fHp']]:
    assert r['b']<=hp['y'] or r['y']>=hp['b'] or r['r']<=hp['x'] or r['x']>=hp['r'],bounds
  assert {'energy','pdraw','pdisc','viewHand','endt'}.issubset({c['id'] for c in bounds['ctrl']}),bounds
  for c in bounds['ctrl']:
   assert c['x']>=-1 and c['r']<=391 and c['y']>=bounds['ctl']['y']-1 and c['b']<=bounds['ctl']['b']+4,c
  for c in bounds['hand']:
   assert c['x']>=-4 and c['r']<=394 and c['y']>bounds['ctl']['b']-8 and c['b']<=844,c
  print('aligned HP / statuses / controls / hand OK',flush=True)
 p.goto(url)
 # Fresh, real gameplay entry.
 load({'uxVillageIntro':True,'mute':True})
 p.wait_for_selector('#map.on .now .disc');tap('#mapw .now .disc');p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(1000)
 fresh=state();check();shot('01-Bosque-real')
 # Reference-like setup: exact equipment, four cards, dynamic enemy HP / block.
 s=copy.deepcopy(fresh);s['eq']['arma']='hueso';s['eq']['cabeza']='craneo';s['items']=['garrote','hueso','craneo']
 run=s['active']['run'];run.update(hp=48,max=48)
 f=s['active']['fight'];f.update(energy=4,block=5,hand=[{'id':k,'up':False} for k in ('contra','lanza','cuero','antorcha')],draw=[{'id':'garrote','up':False}]*6,disc=[],played=1)
 f['foes'][0].update(id='lanzador',hp=18,max=18,next='lanzaE',block=0)
 load(s);p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(800);check();shot('02-Mockup-real')
 # Observe tap-to-inspect without playing and a deliberate single drag.
 original=state()['active']['fight'];card=p.locator('#hand .card').nth(1);r=card.bounding_box();p.touchscreen.tap(r['x']+r['width']*.48,r['y']+r['height']*.51);p.wait_for_selector('#peek.on');assert state()['active']['fight']['played']==original['played'];shot('03-Inspeccion')
 card=p.locator('#hand .card.sel');r=card.bounding_box();x=r['x']+r['width']*.5;y=r['y']+r['height']*.54
 cd=p.context.new_cdp_session(p)
 cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
 for j in range(14):
  cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+math.sin(j*.4)*20,'y':y-(j+1)*24}]})
  p.wait_for_timeout(37)
 assert p.locator('.moving.aim').count()==1
 cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 p.wait_for_function("v=>JSON.parse(localStorage.tribu_fuego_v1).active.fight.played===v",arg=original['played']+1)
 assert state()['active']['fight']['energy']==original['energy']-2
 print('tap inspect / single drag exact energy OK',flush=True);shot('04-Golpe')
 old=state()['active']['fight']['turn'];tap('#endt');p.wait_for_function("v=>JSON.parse(localStorage.tribu_fuego_v1).active?.fight?.turn===v+1",arg=old);p.wait_for_selector('#hand .card.ok');print('turno real',old,'->',state()['active']['fight']['turn'],flush=True)
 # Peak status case with every existing status. Test actual DOM geometry; no new states.
 ss=copy.deepcopy(s);ff=ss['active']['fight'];ff.update(fury=2,weak=1,pburn=3,psn=2,thorns=4,trap=1,sharp=2,energy=4);ff['foes'][0].update(hp=99,max=99,fury=3,weak=2,burn=4,psn=3,th=2,charge=True,trap=1,sharp=2)
 ss['sk']={'fuego':1};ss['skEq']='fuego';ss['jerky']=3;ss['active']['run']['hp']=36
 load(ss);p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(800);check();shot('05-Estados-y-controles');tap('#viewHand');p.wait_for_selector('#ov.handView');tap('#returnHand');print('Mano accesible con habilidad y carne activas',flush=True)
 # Real expedition starts in each biome, preserving dynamic assets and metadata.
 for t,n in [(1,'Tundra'),(2,'Volcan')]:
  load({'uxVillageIntro':True,'mute':True,'un':3,'terr':t,'runs':4,'wins':2})
  p.wait_for_selector('#map.on .now .disc');tap('#mapw .now .disc');p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(800)
  assert int(state()['active']['run']['t'])==t
  check();shot('06-'+n)
  actual=state()
  # Force a two-foe queue from existing foes and confirm future sprite is separate.
  q=copy.deepcopy(actual);q['active']['fight']['foes'].append(copy.deepcopy(q['active']['fight']['foes'][0]));load(q);p.wait_for_selector('#hand .card.ok');assert p.locator('#foeQueue').is_visible();check();shot('07-'+n+'-cola')
 print('page errors=',errs,'bad assets=',bad)
 assert not errs and not bad
 b.close()
h.shutdown()
print('PASS combate V13: 3 biomas, estado, tap, drag, turno, cola, geometría.',flush=True)
