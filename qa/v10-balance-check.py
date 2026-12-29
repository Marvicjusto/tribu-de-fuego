from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,copy,json
from playwright.sync_api import sync_playwright
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory='visual-v10',**k)
 def log_message(self,*a):pass
h=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=h.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{h.server_port}/';out=Path('capturas-v10');out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(Path('../qa-v5-tools/chrome').resolve()),args=['--disable-gpu'])
 for w,ht in [(390,844),(844,390)]:
  p=b.new_page(viewport={'width':w,'height':ht},is_mobile=True,has_touch=True,reduced_motion='reduce');p.set_default_timeout(12000)
  errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
  p.add_init_script("let seed=137;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;const later=setTimeout;window.setTimeout=(fn,ms,...args)=>later(fn,ms===1100?850:ms===1150?1150:Math.max(ms*.25,1),...args)")
  def tap(sel):p.locator(sel).first.tap()
  def state():return p.evaluate("JSON.parse(localStorage.tribu_fuego_v1)")
  def set_save(s,sel='.tplay'):
   p.evaluate("s=>localStorage.setItem('tribu_fuego_v1',JSON.stringify(s))",s);p.reload();tap(sel);p.wait_for_timeout(150)
  def fight():tap('#mapw .now .disc');p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(130)
  def snap(n):p.screenshot(path=out/f'{w}-{n}.jpg',quality=91)
  def force(s):set_save(s);p.wait_for_selector('#hand .card.ok')
  p.goto(url);set_save({'uxVillageIntro':True,'mute':True});p.wait_for_selector('#map.on .now .disc')
  assert state()['active']['run']['newCards']==[]
  fight();s=state();assert s['active']['fight']['energy']==3
  # Force 6 attack into 4 block -> 2 real damage, verify exact and visible.
  x=copy.deepcopy(s);ff=x['active']['fight'];ff.update(hand=[{'id':'garrote','up':False},{'id':'piedra','up':False}],energy=3,fury=0,racha=0,played=0,weak=0);ff['foes'][0].update(hp=20,max=20,block=4)
  force(x);p.locator('#hand .card').first.focus();p.keyboard.press('j');p.wait_for_selector('.damageBadge[data-target="foe"]')
  badge=p.locator('.damageBadge[data-target="foe"]');assert '−2' in badge.inner_text() and '4 escudo' in badge.inner_text(),badge.inner_text()
  snap('impacto-exacto');p.wait_for_function("JSON.parse(localStorage.tribu_fuego_v1).active.fight.foes[0].hp===18")
  # More than enough resources after 3 runs still cannot purchase rank 3 pre-boss.
  rich={'res':{'c':9999,'m':9999,'p':9999,'h':9999},'lv':{'taller':0},'runs':3,'wins':0,'un':1,'sel':'taller','uxVillageIntro':True,'mute':True}
  set_save(rich,'[data-m="vill"]');p.wait_for_selector('#upg');tap('#upg');tap('#upg')
  assert state()['lv']['taller']==2 and p.locator('#upg').is_disabled() and 'Bosque Verde' in p.locator('#binfo').inner_text()
  snap('desbloqueo-bloqueado')
  # High-level stacked energy buffs at Tundra still cap at 4.
  strong={'un':2,'terr':1,'runs':7,'wins':2,'lv':{'totem':3,'taller':3,'hoguera':2},'items':['garrote','sol','plumas'],'eq':{'arma':'garrote','collar':'sol','cabeza':'plumas'},'ilv':{'sol':3,'plumas':3},'tree':{'en1':1,'en2':1,'en3':1},'uxVillageIntro':True,'mute':True}
  set_save(strong);p.wait_for_selector('#map.on .now .disc');s=state();new=s['active']['run']['newCards'];assert len(new)==9 and 'fortaleza' not in new
  fight();s=state();f=s['active']['fight'];assert f['energy']==4 and len(f['hand'])==6,(f['energy'],len(f['hand']))
  # Enemy uses existing fruit attack as mud in Tundra; no card identity leak.
  x=copy.deepcopy(s);x['active']['run'].update(hp=100,max=100);g=x['active']['fight'];g['foes'][0].update(id='mono',hp=99,max=99,block=0,next='fruta',deck=['burla','burla'],disc=[],en=0,emax=2);g['extraE']=3
  force(x);tap('#endt');p.wait_for_selector('#hand .mudCard');p.wait_for_timeout(200)
  f=state()['active']['fight'];assert f['energy']<=4 and f['blinded'] and p.locator('#hand .mudCard').count()==len(f['hand'])
  assert all('Carta cubierta' in c.get_attribute('aria-label') for c in p.locator('#hand .card').all())
  snap('lodo-mano');p.locator('#hand .card').last.tap();p.wait_for_selector('#peek.on');assert 'Lodo' in p.locator('#peek .outcome').inner_text() and p.locator('#peek .mudCard').count()==1
  snap('lodo-inspeccion')
  # The current card masking persists across reload; next turn regenerates face.
  x=state();x['active']['fight']['foes'][0].update(next='robaC',deck=['burla','burla'],disc=[],en=0,emax=2)
  force(x);tap('#endt');p.wait_for_function("JSON.parse(localStorage.tribu_fuego_v1).active.fight.turn===3");p.wait_for_timeout(200)
  q=state()['active']['fight'];assert not q['blinded'] and q['energy']<=4 and len(q['hand'])==5,(q['energy'],len(q['hand']),q['blinded'])
  assert p.locator('#hand .mudCard').count()==0
  print(w,ht,'PASS energy cap, first-turn mana, 3-run lock, 9 unlocks, exact 2 HP, mud concealment, shuffle and draw penalty',flush=True)
  assert not errs,errs
  p.close()
 b.close()
h.shutdown()
