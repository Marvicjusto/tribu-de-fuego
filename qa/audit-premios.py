from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import threading,copy,json
BASE=Path(__file__).resolve().parents[2]; CAND=BASE/'visual-v15'; OUT=BASE/'auditoria-v15/premios';OUT.mkdir(exist_ok=True)
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(CAND),**k)
 def log_message(self,*a):pass
 def copyfile(self,*a):
  try:super().copyfile(*a)
  except(BrokenPipeError,ConnectionResetError):pass
h=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=h.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-gpu'])
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
 p.set_default_timeout(10000);errs=[];failed=[]
 p.on('pageerror',lambda e:errs.append(str(e)));p.on('response',lambda r:failed.append((r.status,r.url)) if r.status>=400 and '/art/' in r.url else None)
 p.add_init_script("let seed=137;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;")
 def tap(s):p.locator(s).first.tap()
 def shot(n):p.wait_for_timeout(350);p.screenshot(path=OUT/f'{n}.png');print(n,flush=True)
 def state():return p.evaluate("JSON.parse(localStorage.tribu_fuego_v1)")
 def load(s):
  sel='.tplay' if s.get('active') else '#title [data-m=vill]'
  p.evaluate("s=>localStorage.setItem('tribu_fuego_v1',JSON.stringify(s))",s);p.reload();tap(sel);p.wait_for_timeout(180)
 def runstate():return state()['active']['run']
 def first_node(t,ev=0):
  s=copy.deepcopy(base);s['active']['run']['map'][0][0].update(type=t,foes=None,ev=ev);s['active']['run']['hp']=20;load(s);tap('#mapw .now .disc')
 def win_current():
  f=state();f['active']['fight']['foes'][0].update(hp=1,block=0,burn=0);f['active']['fight']['hand']=[{'id':'garrote','up':False},{'id':'cuero','up':False},{'id':'antorcha','up':False},{'id':'lanza','up':False}]
  f['active']['fight']['energy']=3
  load(f);p.wait_for_selector('#hand .card.ok');p.locator('#hand .card').first.focus();p.keyboard.press('j');p.wait_for_selector('#ov.on')
 p.goto(f'http://127.0.0.1:{h.server_port}/');tap('.tplay');tap('#uxIntroOk');tap('#go');tap('#v15start');p.wait_for_selector('#mapw .now .disc');base=state()
 # Actual normal victory and reward, then test selecting and confirm. 
 tap('#mapw .now .disc');p.wait_for_selector('#hand .card.ok');win_current();p.wait_for_selector('#ov.altarReward');shot('01-victoria-eleccion')
 before=runstate();tap('.rewardCards [data-i="1"]');assert p.locator('.rewardCards [data-i="1"]').get_attribute('aria-pressed')=='true';assert runstate()==before
 shot('02-carta-seleccionada');tap('#compareLoot');shot('02b-comparacion');tap('#backChoices');tap('.rewardCards [data-i="1"]');tap('#v13pDetail');p.wait_for_selector('#backDeck');shot('03-carta-detalle');tap('#backDeck')
 tap('.rewardCards [data-i="0"]');tap('#applyCard');p.wait_for_selector('#map.on .now .disc');after=runstate();assert len(after['deck'])==len(before['deck'])+1 and after['step']==before['step']+1
 # Cave choices: preview does not commit; physical hotspots or confirm work.
 first_node('cave');p.wait_for_selector('#e1');shot('04-cueva')
 before=runstate();tap('#e1');assert runstate()==before;shot('05-cueva-eleccion');tap('#sceneConfirm');p.wait_for_selector('#ok');shot('06-cueva-resultado');tap('#ok');p.wait_for_selector('#ov.altarReward');tap('#ovx')
 # Camp: heal exactly once via actual state.
 first_node('camp');p.wait_for_selector('#c1');shot('07-fogata');before=runstate();tap('#v13p-c1');assert runstate()==before and p.locator('#v13p-c1').get_attribute('aria-pressed')=='true';shot('08-fogata-eleccion');tap('#sceneConfirm');p.wait_for_selector('#campDone');after=runstate();assert after['hp']==min(before['max'],before['hp']+round(before['max']*.3));shot('09-fogata-resultado');tap('#campDone')
 # Treasury reward with preserved loot state.
 first_node('treasure');p.wait_for_selector('#ov.on'); 
 if p.locator('#kp:visible').count():tap('#kp')
 p.wait_for_selector('#ov.altarReward');shot('10-tesoro');tap('#ovx')
 # Guaranteed loot via cave event 4, equip and save. 
 first_node('cave',4);tap('#e1');tap('#sceneConfirm');p.wait_for_selector('#ok');tap('#ok');p.wait_for_selector('#ov.gearView');shot('11-objeto-nuevo')
 items=state()['items'];old_eq=state()['eq'];tap('#eqn');p.wait_for_selector('#kp');assert state()['items']==items and state()['eq']!=old_eq;shot('12-objeto-equipado');tap('#kp');p.wait_for_selector('#ov.altarReward');tap('#ovx')
 first_node('cave',4);tap('#e1');tap('#sceneConfirm');p.wait_for_selector('#ok');tap('#ok');p.wait_for_selector('#ov.gearView');old_eq=state()['eq'];tap('#kp');p.wait_for_selector('#ov.altarReward');assert state()['eq']==old_eq;tap('#ovx')
 # Actual boss victory and success recap, preserve progression and loot.
 s=copy.deepcopy(base); r=s['active']['run'];r['step']=8;r['path']=[0]*8;r['loot']={'c':13,'m':29,'p':30,'h':2}
 load(s);tap('#mapw .now .disc');p.wait_for_selector('#hand .card.ok');win_current()
 if p.locator('#eqn:visible').count():tap('#kp')
 p.wait_for_selector('#ov.rewardFinish');shot('13-jefe-vencido');tap('#ok');p.wait_for_selector('#ov.runSummary.win');shot('14-caceria-completada')
 assert not state().get('active') and state()['un']>=2 and state()['wins']>=1
 tap('#home');p.wait_for_selector('#village.on')
 # Actual defeat with preserved partial reward.
 s=copy.deepcopy(base);r=s['active']['run'];r['step']=8;r['path']=[0]*8;r['loot']={'c':15,'m':15,'p':15,'h':0}
 load(s);tap('#mapw .now .disc');p.wait_for_selector('#hand .card.ok')
 f=state();f['active']['run']['hp']=1;f['active']['fight']['block']=0;f['active']['fight']['foes'][0].update(next='garr',en=2,emax=2,burn=0)
 load(f);tap('#endt');p.wait_for_selector('#ov.runSummary.lose',timeout=15000);shot('15-derrota')
 assert not state().get('active') 
 assert not errs,errs;assert not failed,failed
 print('PASS: elección sin compromiso, confirmación única, detalle/volver, cueva/fogata/tesoro, equipar y guardar objeto, jefe y victoria desbloquea, derrota; estado y assets reales sin errores.',flush=True)
 b.close()
h.shutdown()
