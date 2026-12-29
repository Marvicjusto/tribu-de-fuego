from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,copy,json,concurrent.futures,traceback
from playwright.sync_api import sync_playwright
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory='visual-v9',**k)
 def log_message(self,*a):pass
 def copyfile(self,*a):
  try:super().copyfile(*a)
  except(BrokenPipeError,ConnectionResetError):pass
h=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=h.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{h.server_port}/';out=Path('capturas-v9');out.mkdir(exist_ok=True)
def play(size):
 w,ht=size
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=str(Path('../qa-v5-tools/chrome').resolve()),args=['--disable-gpu'])
  p=b.new_page(viewport={'width':w,'height':ht},is_mobile=True,has_touch=True,reduced_motion='reduce')
  p.set_default_timeout(12000);err=[];p.on('pageerror',lambda e:err.append(str(e)))
  p.add_init_script("""let seed=137;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;const later=setTimeout;window.setTimeout=(fn,ms,...args)=>later(fn,ms===1100?800:Math.max(ms*.14,1),...args);""")
  def tap(s):p.locator(s).first.tap(timeout=6000)
  def state():return p.evaluate("JSON.parse(localStorage.tribu_fuego_v1)")
  def snap(n):p.wait_for_timeout(140);p.screenshot(path=out/f'{w}-{n}.jpg',quality=90)
  def until(cond,ms=12000):p.wait_for_function(cond,timeout=ms)
  p.goto(url);p.evaluate("()=>localStorage.setItem('tribu_fuego_v1',JSON.stringify({tree:{fu1:1,en1:1,su1:1},lv:{hoguera:1,choza:2,totem:1,muro:1},mute:true,uxVillageIntro:true}))");p.reload();tap('.tplay')
  history=[]
  for i in range(1):
   p.wait_for_selector('#map.on .now .disc')
   ss=state()['active'];assert ss['run']['step']==i
   assert p.locator('#miniToggle').get_attribute('aria-expanded')=='false'
   tap('#miniToggle');p.wait_for_timeout(250);assert p.locator('#miniToggle').get_attribute('aria-expanded')=='true'
   snap('minimapa-ampliado');tap('#miniToggle');p.wait_for_timeout(200)
   assert p.locator('#miniToggle').get_attribute('aria-expanded')=='false'
   assert p.locator('.geoRewards .rewardIcon').count()>=4
   opts=[(int(e.get_attribute('data-n')),ss['run']['map'][i][int(e.get_attribute('data-n'))]) for e in p.locator('#mapw .now').all()]
   n,node=min(opts,key=lambda x:({'camp':0,'treasure':1,'cave':2,'fight':3,'el':4,'boss':3}[x[1]['type']],x[0]))
   if i>=6:snap(f'{i+1}-map')
   tap(f'#mapw [data-n="{n}"] .disc');p.wait_for_timeout(150)
   record={'step':i+1,'type':node['type'],'cards':[]};history.append(record);print(w,i+1,node['type'],flush=True)
   if node['type']=='camp':
    p.wait_for_selector('#c1')
    if p.locator('#c1').is_enabled() and ss['run']['hp']<ss['run']['max']*.78:tap('#c1')
    else:tap('#c2');tap('.grid [data-i]');tap('#applyCard')
    p.wait_for_selector('#campDone');snap(f'{i+1}-camp-result');tap('#campDone');continue
   if node['type']=='cave':
    p.wait_for_selector('#e2');tap('#e2');p.wait_for_selector('#ok');tap('#ok')
   if node['foes']:
    p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(200)
    if i==8:snap('boss')
    for x in range(150):
     if p.locator('#ov.on').count():break
     old=state().get('active')
     if not old or old['stage']!='fight':
      p.wait_for_timeout(200);continue
     f=old['fight'];order=['brasa','grito','colmillo','rugido_cazador','lanza_ignea','antorcha','avivar','piedra','ascendente','torbellino','doble','martillo_esquirlas','garrote','contra','guardia','pua','fortaleza','esquiva','cuero','hierbas','asado']
     els=p.locator('#hand .card')
     if els.count()!=len(f['hand']):p.wait_for_timeout(100);continue
     ranked=sorted(range(len(f['hand'])),key=lambda j:order.index(f['hand'][j]['id']) if f['hand'][j]['id'] in order else 99)
     k=next((j for j in ranked if 'ok' in els.nth(j).get_attribute('class').split()),None)
     if k is None:
      if p.locator('#endt').is_visible() and not p.locator('#ov.on').count():
       try:p.locator('#endt').tap(timeout=400)
       except Exception:pass
      p.wait_for_timeout(250);continue
     record['cards'].append(f['hand'][k]['id']);els.nth(k).focus();p.keyboard.press('j')
     p.wait_for_timeout(240)
    p.wait_for_selector('#ov.on',timeout=15000)
   p.wait_for_timeout(250)
   if p.locator('#kp:visible').count():
    tap('#kp');p.wait_for_timeout(260)
    if p.locator('#kp:visible').count():tap('#kp')
   if p.locator('#ok:visible').count() and node['type']=='boss':tap('#ok');p.wait_for_timeout(350)
   if p.locator('#home:visible').count():
    record['final']=p.locator('#ov').inner_text();snap('resultado')
    tap('#home');p.wait_for_timeout(450);assert not state().get('active')
    break
   p.wait_for_selector('.grid.static [data-i]')
   snap('premio-altar')
   cards=p.locator('.rewardCards>button')
   rects=[v.bounding_box() for v in cards.all()]
   assert max(r['y'] for r in rects)-min(r['y'] for r in rects)<8,rects
   assert all(r['x']>=0 and r['x']+r['width']<=w+1 for r in rects),rects
   cards=state()['active']['cards'];record['offers']=[x['id'] for x in cards];choices=['lanza_ignea','torbellino','brasa','avivar','rugido_cazador','ascendente','grito','doble','colmillo','pua','guardia','antorcha']
   pick=next((record['offers'].index(k) for k in choices if k in record['offers']),0)
   tap(f'.grid.static [data-i="{pick}"]');tap('#applyCard')
   p.wait_for_timeout(120)
  assert len(history)==1,history
  assert not err,err
  (out/f'{w}.json').write_text(json.dumps(history,ensure_ascii=False))
  print(w,'PASS minimapa, premios previstos y cartas en altar',flush=True)
  b.close()
for v in [(390,844),(844,390)]:
 try:play(v)
 except Exception:traceback.print_exc();raise
h.shutdown()
