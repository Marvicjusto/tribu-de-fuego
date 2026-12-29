from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,copy,json,concurrent.futures
from playwright.sync_api import sync_playwright
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory='visual-v10',**k)
 def log_message(self,*a):pass
 def copyfile(self,*a):
  try:super().copyfile(*a)
  except(BrokenPipeError,ConnectionResetError):pass
h=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=h.serve_forever,daemon=True).start()
out=Path('capturas-v10');out.mkdir(exist_ok=True)
url=f'http://127.0.0.1:{h.server_port}/'
cards=['brasa','avivar','lanza_ignea','ascendente','rugido_cazador','torbellino','guardia','pua','fortaleza','martillo_esquirlas']
def play(size):
 w,ht=size
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=str(Path('../qa-v5-tools/chrome').resolve()),args=['--disable-gpu'])
  p=b.new_page(viewport={'width':w,'height':ht},is_mobile=True,has_touch=True,reduced_motion='reduce')
  p.set_default_timeout(9000)
  err=[];bad=[]
  p.on('pageerror',lambda e:err.append(str(e)))
  p.on('response',lambda r:bad.append(r.url) if r.status>=400 and '/art/' in r.url else None)
  p.add_init_script("""let seed=137;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;const later=setTimeout;window.setTimeout=(fn,ms,...args)=>later(fn,ms===1100?850:Math.max(ms*.2,1),...args);""")
  def tap(sel):p.locator(sel).first.tap()
  def shot(name):p.wait_for_timeout(160);p.screenshot(path=out/f'{w}-{name}.jpg',quality=91)
  def state():return p.evaluate("JSON.parse(localStorage.tribu_fuego_v1)")
  def load(s):p.evaluate("s=>localStorage.setItem('tribu_fuego_v1',JSON.stringify(s))",s);p.reload();tap('.tplay');p.wait_for_timeout(150)
  p.goto(url);tap('.tplay');p.wait_for_selector('#uxIntroOk');shot('guia-aldea');tap('#uxIntroOk');shot('aldea')
  assert state()['uxVillageIntro'];tap('#matb');shot('tapetes');assert p.locator('[data-mat="hueso"]').is_disabled();tap('#backMat')
  tap('#go');p.wait_for_selector('#map.on');p.wait_for_timeout(550);shot('mapa')
  base=state();assert len(base['active']['run']['map'])==9 and base['active']['run']['balance']==4
  # Actual art renders 10 cards.
  catalog=copy.deepcopy(base);catalog['active']['run']['deck']=[{'id':x,'up':False} for x in cards]
  load(catalog);tap('#mdeck');assert p.locator('.grid .card').count()==10;shot('catalogo');tap('#ovx')
  # Create a synthetic first-fight checkpoint via actual start. Force known foe for deterministic card checks.
  load(base);tap('#mapw .now .disc');p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(350)
  fight=state();f=fight['active']['fight'];foe=f['foes'][0]
  f.update(energy=4,block=0,fury=0,racha=0,played=2,thorns=0,thornsT=0,weak=0)
  foe.update(hp=99,max=99,block=4,burn=3,next='mord',weak=0)
  for id in cards:
   t=copy.deepcopy(fight);t['active']['fight']['hand']=[{'id':id,'up':False},{'id':'garrote','up':False},{'id':'cuero','up':False}];t['active']['fight']['draw']=[{'id':'cuero','up':False}]*3;t['active']['run']['deck']=catalog['active']['run']['deck']
   load(t);p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(150)
   card=p.locator('#hand .card').first
   if id=='lanza_ignea':
    card.focus();p.keyboard.press('Enter');shot('rara')
   card.focus();p.keyboard.press('j')
   p.wait_for_function("()=>JSON.parse(localStorage.tribu_fuego_v1).active.fight.played===3")
   f2=state()['active']['fight'];fo=f2['foes'][0]
   expected={'brasa':fo['burn']==5,'avivar':fo['burn']==8,'lanza_ignea':fo['burn']==7 and fo['hp']==95,'ascendente':fo['hp']==94,'rugido_cazador':f2['fury']==2 and len(f2['hand'])==3,'torbellino':fo['hp']==88,'guardia':f2['block']==7,'pua':f2['block']==4 and f2['thorns']==1,'fortaleza':f2['block']==11 and f2['thornsT']==3 and f2['keep']==1,'martillo_esquirlas':fo['hp']==93}
   assert expected[id],(id,fo,f2['block'])
  print(w,'10 cartas PASS',flush=True)
  # Cave story choices, result changes and resume checkpoint.
  for i in range(6):
   for branch in ['a','b']:
    t=copy.deepcopy(base);node=t['active']['run']['map'][0][0];node.update(type='cave',foes=None,ev=i)
    t['active']['run']['hp']=30
    load(t);tap('#mapw .now .disc');p.wait_for_selector('#e1');assert p.locator('.storyArt').get_attribute('src').endswith('story_e'+str(i)+'.webp')
    if i==0 and branch=='a':shot('cueva')
    tap('#e1' if branch=='a' else '#e2');tap('#sceneConfirm');p.wait_for_selector('#ok')
    assert p.locator('.storyArt').get_attribute('src').endswith('story_e'+str(i)+branch+'.webp')
    if i==0 and branch=='a':shot('cueva-resultado')
    # Confirm reload doesn't apply again: result snapshot remains and pending reward advances.
    after=state();assert after['active']['stage']=='reward'
    if i==3 and branch=='a':
     loot=after['active']['run']['loot'].copy();load(after);p.wait_for_selector('.grid.static');assert state()['active']['run']['loot']==loot
  print(w,'12 resultados de cuevas PASS',flush=True)
  # Camp rest, upgrade, remove, each checkpoint advances exactly once.
  for action in (1,2,3):
   t=copy.deepcopy(base);t['active']['run']['map'][0][0].update(type='camp',foes=None);t['active']['run']['hp']=20
   load(t);tap('#mapw .now .disc');p.wait_for_selector('#c1')
   if action==1:shot('fogata')
   tap('#c'+str(action));tap('#sceneConfirm')
   if action!=1:tap('.grid [data-i]');tap('#applyCard')
   p.wait_for_selector('#campDone');after=state();assert after['active']['run']['step']==1
   if action==2:assert any(c['up'] for c in after['active']['run']['deck'])
   if action==3:assert len(after['active']['run']['deck'])==9
   if action==1:assert after['active']['run']['hp']==32
   if action==1:shot('fogata-resultado')
   tap('#campDone');p.wait_for_selector('#map.on')
  print(w,'fogatas PASS',flush=True)
  # Mat unlock and layout/rotation, new skills artwork, no damage granted on cosmetics.
  t=copy.deepcopy(base);t.pop('active');t['un']=3;t['sk']={'fuego':1};t['skEq']='fuego';p.evaluate("s=>localStorage.setItem('tribu_fuego_v1',JSON.stringify(s))",t);p.reload();tap('#title [data-m=vill]');tap('#matb');shot('tapetes-libres');tap('[data-mat="obsidiana"]');tap('#backMat');tap('#go');tap('#mapw .now .disc');p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(350)
  assert p.locator('#bot').get_attribute('data-mat')=='obsidiana';assert 'h_fuego_v6' in p.locator('#skill').get_attribute('style')
  shot('combate');b0=state()['active']['fight'];tap('#skill');p.wait_for_function("()=>JSON.parse(localStorage.tribu_fuego_v1).active.fight.usedSkill");assert state()['active']['fight']['foes'][0]['burn']==b0['foes'][0]['burn']+3
  p.set_viewport_size({'width':ht,'height':w});p.wait_for_timeout(500);shot('rotado')
  a=p.locator('#plinfo').bounding_box();z=p.locator('#foeinfo').bounding_box();assert abs(a['y']-z['y'])<1
  assert not err and not bad,(err,bad)
  print(w,'tapetes / habilidad / rotacion PASS',flush=True)
  b.close()
with concurrent.futures.ThreadPoolExecutor(2) as q:list(q.map(play,[(390,844),(844,390)]))
h.shutdown()
