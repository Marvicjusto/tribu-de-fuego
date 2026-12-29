from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,TimeoutError as PwTimeout
import threading,concurrent.futures,time,json,re,sys,statistics,traceback,random,subprocess,os
from divertida_plan import evaluate_plans
ROOT=str(Path(__file__).resolve().parents[2])
OUT=Path('runs');OUT.mkdir(exist_ok=True)
# Load static public card rules from the local game, never live hidden card order.
_j=(Path(ROOT)/'src/game.js').read_text();_rules=_j[_j.index('const CARDS={'):_j.index('const START=')];CARD_INFO=json.loads(subprocess.check_output(['node','-e',_rules+';console.log(JSON.stringify(CARDS))'],text=True))
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=ROOT,**k)
 def log_message(self,*a):pass
 def copyfile(self,*a):
  try:super().copyfile(*a)
  except(BrokenPipeError,ConnectionResetError):pass
h=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=h.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{h.server_port}/'
PROFILE={
 'bosque':{'uxVillageIntro':True,'mute':True},
 'tundra':{'uxVillageIntro':True,'mute':True,'un':2,'terr':1,'wins':1,'runs':3,'lv':{'hoguera':2,'choza':1,'totem':2,'muro':1,'taller':1},'tree':{'fu1':1,'su1':1,'en1':1},'items':['garrote','hueso'],'eq':{'arma':'hueso'}}
}
ATTACK={'garrote':6,'piedra':4,'doble':6,'antorcha':3,'colmillo':3,'lanza':12,'hacha':9,'boleadora':4,'embestida':2,'frenesi':3,'lluvia':12,'mazazo':22,'lanza_ignea':8,'ascendente':6,'torbellino':12,'martillo_esquirlas':5}
BLOCK={'cuero':6,'esquiva':5,'contra':6,'muralla':12,'guardia':4,'pua':4,'fortaleza':11,'trampa':7,'hacha':5}
DRAW={'piedra':1,'esquiva':1,'danza':2,'ojo':1,'pintura':1,'rugido_cazador':1}
BURN={'antorcha':3,'incendio':8,'brasa':2,'avivar':2,'lanza_ignea':4}
DESIRABLE=['lanza_ignea','torbellino','ascendente','lanza','rugido_cazador','pintura','mazazo','brasa','colmillo','doble','incendio','antorcha','hacha','guardia','pua','esquiva','bolo','danza','ojo','tambor','contra','cardo','muralla']
def cardscore(c,aria,f,run,foe,threat):
 name=c['id'];energy=f['energy'];hp=foe['hp'];block=foe['block'];cost=int(re.search(r'coste (\d+)',aria).group(1)) if re.search(r'coste (\d+)',aria) else 1
 if 'Carta cubierta' in aria:return (3.5-cost*.5,cost,'a ciegas')
 # Forecast from visible tooltip, not hidden enemy deck.
 dm=re.search(r'(?:Daño directo |−)(\d+)(?: vida)?',aria)
 net=int(dm.group(1)) if dm else max(0,ATTACK.get(name,0)+f.get('fury',0)+min(3,f.get('racha',0))-block) if name in ATTACK else 0
 if 'Golpe final' in aria or 'Cae este rival' in aria:return (100,cost,'letal')
 score=0.0;why=[]
 if net:score+=net*0.82;why.append('daño')
 if name in BURN:score+=min(hp-net,BURN[name]*1.6)*.70;why.append('quema')
 blocked_need=max(0,threat-f.get('block',0))
 if name in BLOCK and blocked_need:
  value=min(BLOCK[name],blocked_need)
  score+=value*(1.55 if run['hp']<run['max']*.40 else .92);why.append('proteger')
 if name in ['grito','rugido','rugido_cazador'] and hp>12:
  score+=6.8 if hp>22 else 4.6;why.append('furia antes de atacar')
 if name in ['cardo','pua'] and hp>18:score+=3.2;why.append('espinas')
 if name in ['hierbas','asado']:
  amount=min(run['max']-run['hp'],8 if name=='asado' else 4)
  score+=amount*(1.4 if run['hp']<run['max']*.65 else .55);why.append('curar')
 if name in DRAW and energy>cost:score+=1.5*DRAW[name];why.append('robar')
 if name=='tambor' and energy>0 and len(f['hand'])>=3:score+=4.0;why.append('coste gratis')
 if name=='totem' and hp>22:score+=6.5;why.append('energía futura')
 if name=='afilar' and hp>20:score+=4.2;why.append('garrotazos futuros')
 if name=='maldicion':score+=.3
 if cost==0:score+=2.0
 score-=cost*.5
 return (score,cost,' + '.join(why) or 'sin beneficio inmediato')
def run(profile,seed,w,ht,policy="tactical"):
 result={'profile':profile,'seed':seed,'viewport':[w,ht],'version':ROOT,'discardChecks':[],'policy':policy,'fights':[],'routes':[],'rewards':[],'result':'incomplete','errors':[]}
 start=time.monotonic();choice_rng=random.Random(seed+777)
 with sync_playwright() as pw:
  chrome=os.environ.get('TRIBU_CHROME');bundled=Path(__file__).resolve().parents[4]/'qa-v5-tools/chrome'
  if not chrome and bundled.exists():chrome=str(bundled.resolve())
  browser=pw.chromium.launch(**({'executable_path':chrome} if chrome else {}),args=['--disable-gpu'])
  p=browser.new_page(viewport={'width':w,'height':ht},is_mobile=True,has_touch=True,reduced_motion='no-preference')
  p.set_default_timeout(10000)
  p.on('pageerror',lambda e:result['errors'].append(str(e)))
  # RNG determinism for comparable actual browser runs. NO timer or animation acceleration.
  p.add_init_script(f"let seed={seed};Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296")
  def tap(q):p.locator(q).first.tap(timeout=8000)
  def state():return p.evaluate("JSON.parse(localStorage.tribu_fuego_v1)")
  def present(q):return p.locator(q).count()>0
  def visible(q):return p.locator(q).first.is_visible() if present(q) else False
  def waitfor(q,timeout=15000):p.wait_for_selector(q,timeout=timeout)
  def snap(name):p.screenshot(path=OUT/f'{profile}-{seed}-{w}-{policy}-{name}.jpg',quality=90)
  try:
   p.goto(url)
   p.evaluate("s=>localStorage.setItem('tribu_fuego_v1',JSON.stringify(s))",PROFILE[profile.split('-')[0]]);p.reload();tap('.tplay');waitfor('[data-mentor]');role=profile.split('-')[1];snap('mentor-picker');tap('[data-mentor='+role+']');tap('#v15start')
   waitfor('#map.on .now .disc')
   result['initial']= {'role':state()['active']['run'].get('mentor'),'hp':state()['active']['run']['hp'],'deck':len(state()['active']['run']['deck'])}
   for idx in range(9):
    waitfor('#map.on .now .disc');ss=state()['active'];r=ss['run'];step=r['step']
    opts=[(int(e.get_attribute('data-n')),r['map'][step][int(e.get_attribute('data-n'))]) for e in p.locator('#mapw .now').all()]
    def route_score(entry):
     n=entry[1];typ=n['type'];ratio=r['hp']/r['max']
     if typ=='camp':return 9 if ratio<.78 else 5
     if typ=='treasure':return 8
     if typ=='cave':return 6
     if typ=='el':return 3 if ratio>.8 else -5
     if typ=='boss':return 1
     foes=n.get('foes') or []
     return 4-(len(foes)-1)*2+(1 if len(foes)==1 and foes[0] in ('mono','lobo','lanzador','guerrero') else 0)
    def specialized(entry):
     t=entry[1]['type'];v=route_score(entry)
     if policy=='aggressor':v+=8 if t in ('fight','el') else 0
     if policy=='collector':v+=5 if t in ('treasure','cave') else 0
     if policy=='conservative':v+=5 if t=='camp' else 0
     return v
    n,node=max(opts,key=specialized) if policy!='random' else choice_rng.choice(opts);result['routes'].append({'step':step+1,'hp':r['hp'],'options':[o[1]['type'] for o in opts],'chosen':node['type'],'foes':node.get('foes')})
    typ=node['type'];tap(f'#mapw [data-n="{n}"] .disc')
    print(ROOT,profile,seed,w,'etapa',step+1,typ,flush=True)
    if typ=='camp':
     waitfor('#c1')
     if p.locator('#c1').is_enabled() and r['hp']<r['max']*.80:tap('#c1');tap('#sceneConfirm')
     else:
      tap('#c2');tap('#sceneConfirm');waitfor('.grid [data-i]');tap('.grid [data-i]');tap('#applyCard')
     waitfor('#campDone');tap('#campDone');continue
    if typ=='cave':
     waitfor('#e2')
     # Safe choice unless healing or an especially favorable reveal.
     tap('#e2');tap('#sceneConfirm');waitfor('#ok');tap('#ok')
    if node.get('foes'):
     began=time.monotonic();waitfor('#hand .card.ok');rec={'stage':step+1,'type':typ,'foes':node['foes'],'cards':[],'turns':[],'duration':None,'enemyWait':[],'actionWait':[],'hands':[],'choiceCounts':[],'uniquePlans':[],'turnPlans':[],'zeroDecision':0,'outcome':None,'hpStart':r['hp']}
     result['fights'].append(rec)
     # Real events and checkpoint confirmation; don't read upcoming draws or RNG.
     last_turn=-1
     for turn_action in range(125):
      if visible('#ov.on'):break
      save=state().get('active')
      if not save or save['stage']!='fight':p.wait_for_timeout(100);continue
      f=save['fight'];rr=save['run'];foe=f['foes'][f['cur']];turn=f['turn']
      fresh_turn=turn!=last_turn
      if fresh_turn:rec['turns'].append(turn);rec['hands'].append(len(f['hand']));last_turn=turn
      els=p.locator('#hand .card')
      if els.count()!=len(f['hand']):p.wait_for_timeout(100);continue
      tel=p.locator('#foe .tel').inner_text() if present('#foe .tel') else ''
      # The UI forecast directly reports planned damage, else estimate low baseline.
      threat_m=re.search(r'⚔\s*(\d+)',tel);threat=int(threat_m.group(1)) if threat_m else 6 if 'Ataque' in tel else 0
      choices=[]
      for j,c in enumerate(f['hand']):
       el=els.nth(j)
       if 'ok' not in (el.get_attribute('class') or '').split():continue
       ar=el.get_attribute('aria-label') or ''
       score,cost,why=cardscore(c,ar,f,rr,foe,threat)
       choices.append((score,j,c,cost,why,ar))
      best=max(choices,key=lambda x:x[0]) if choices else None
      plan=None
      if fresh_turn or policy in ('planner','lean'):
       plan=evaluate_plans(f['hand'],CARD_INFO,ROOT,not f.get('blinded'),f,rr,foe,threat,state())
       if fresh_turn:rec['turnPlans'].append({'turn':turn,'forced':plan.get('forced'),'categories':plan.get('count',0),'paretoVectors':plan.get('paretoVectors',0),'plans':plan.get('plans',[])})
      if policy in ('planner','lean') and plan and plan.get('best') and plan['best'].get('seq'):
       j=plan['best']['seq'][0]
       preferred=next((x for x in choices if x[1]==j),None)
       if preferred:best=(max(1,preferred[0]),*preferred[1:])

      meaningful=sum(x[0]>=max(1.3,(best[0]*.65 if best else 0)) for x in choices)
      rec['choiceCounts'].append(meaningful)
      viable=[x for x in choices if x[0]>=max(1.3,(best[0]*.65 if best else 0))]
      rec['uniquePlans'].append(len(set(x[4] for x in viable)))
      if choices and policy=='random':best=choice_rng.choice(choices);best=(max(1,best[0]),*best[1:])
      elif choices and policy in ('spam','aggressor'):
       attack_choices=[x for x in choices if x[2]['id'] in ATTACK]
       best=max(attack_choices,key=lambda x:(100 if 'Golpe final' in x[5] else ATTACK.get(x[2]['id'],0),-x[3])) if attack_choices else choices[0]
       best=(max(1,best[0]),*best[1:])
      elif choices and policy=='conservative':
       defensive=[x for x in choices if (x[2]['id'] in BLOCK or x[2]['id'] in ('hierbas','asado')) and x[0]>1 and threat>f.get('block',0)]
       if defensive:best=max(defensive,key=lambda x:x[0])
      elif choices and policy=='first':
       best=choices[0];best=(max(1,best[0]),*best[1:])

      if (best is None or best[0]<.5) and f['hand'] and not f.get('volDiscard') and f['energy']==0 and len(f['hand'])>=2:
       tap('#viewHand');waitfor('#v15discard');tap('#v15discard');tap('#v15confirmDiscard');p.wait_for_timeout(100);new=state()['active']['fight'];result['discardChecks'].append({'turn':turn,'before':len(f['hand']),'after':len(new['hand']),'discarded':new['volDiscard'],'energy':new['energy']});continue
      if best is None or best[0]<.5:
       rec['zeroDecision']+=1
       if visible('#endt'):
        t0=time.monotonic()
        try:p.locator('#endt').tap(timeout=1200)
        except PwTimeout:p.wait_for_timeout(200);continue
        try:p.wait_for_function("(t)=>{const s=JSON.parse(localStorage.tribu_fuego_v1);return !s.active||s.active.stage!=='fight'||s.active.fight.turn>t}",arg=turn,timeout=15000)
        except PwTimeout:
         if visible('#ov.on'):break
         raise
        rec['enemyWait'].append(round(time.monotonic()-t0,3));p.wait_for_timeout(150)
       continue
      score,j,c,cost,why,aria=best
      # deliberately execute via UI keyboard, game still performs animations and all effects.
      old_play=f['played'];old_cur=f['cur'];old_hp=foe['hp'];old_energy=f['energy'];t0=time.monotonic()
      els.nth(j).focus();p.keyboard.press('j')
      try:
       p.wait_for_function("a=>{const s=JSON.parse(localStorage.tribu_fuego_v1);return !s.active||s.active.stage!=='fight'||s.active.fight.played>a[0]||s.active.fight.cur!==a[1]||s.active.fight.turn>a[2]}",arg=[old_play,old_cur,turn],timeout=10000)
      except PwTimeout:
       if visible('#ov.on'):break
       raise
      new=state().get('active');after_hp=new['fight']['foes'][old_cur]['hp'] if new and new['stage']=='fight' else None
      rec['cards'].append({'card':c['id'],'turn':turn,'why':why,'cost':cost,'score':round(score,2),'loss':None if after_hp is None else old_hp-after_hp,'choices':meaningful,'uniquePlans':len(set(x[4] for x in viable)),'affordable':len(choices),'hand':len(f['hand'])})
      rec['actionWait'].append(round(time.monotonic()-t0,3))
      p.wait_for_timeout(130)
     rec['duration']=round(time.monotonic()-began,2);rec['hpEnd']=state().get('active',{}).get('run',{}).get('hp',0)
     rec['outcome']='defeat' if visible('#home') and 'Derrota' in p.locator('#ov').inner_text() else 'won' if visible('#ov.on') else 'incomplete'
     snap(f'fight-{step+1}')
     if not visible('#ov.on'):raise Exception('Combat did not resolve')
    # reward / item / final progression
    waitfor('#ov.on');p.wait_for_timeout(100)
    if visible('#eqn'):tap('#eqn');p.wait_for_timeout(130)
    if visible('#kp'):tap('#kp');p.wait_for_timeout(200)
    if visible('#ok') and typ=='boss':tap('#ok');p.wait_for_timeout(180)
    if visible('#home'):
     result['result']='won' if 'Cacería completada' in p.locator('#ov').inner_text() else 'defeat'
     result['final']=p.locator('#ov').inner_text()
     snap('resultado');break
    waitfor('.rewardCards [data-i]');choices=state()['active']['cards'];ids=[x['id'] for x in choices]
    # Choose to build offensive+draw strategy; never blindly take a card merely because offered.
    best=next((ids.index(k) for k in DESIRABLE if k in ids),None)
    if policy=='random':best=choice_rng.randrange(len(ids))
    elif policy=='first':best=0
    elif policy=='collector':best=best if best is not None else 0
    elif policy=='conservative':best=next((i for i,k in enumerate(ids) if k in BLOCK or k in ('hierbas','asado')),best)
    elif policy=='aggressor':best=next((i for i,k in enumerate(ids) if k in ATTACK),best)
    elif policy=='lean':best=next((ids.index(k) for k in ['lanza_ignea','torbellino','lanza','mazazo','hacha'] if k in ids),None)
    if best is None:
     tap('#ovx');result['rewards'].append({'step':step+1,'offers':ids,'taken':None})
    else:
     tap(f'.rewardCards [data-i="{best}"]');tap('#applyCard');result['rewards'].append({'step':step+1,'offers':ids,'taken':ids[best]})
   if result['result']=='incomplete':result['result']='exhausted'
  except Exception as e:
   result['exception']=str(e);traceback.print_exc()
   try:snap('error')
   except:pass
  finally:
   result['wallSeconds']=round(time.monotonic()-start,2)
   (OUT/f'{profile}-{seed}-{w}-{policy}.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
   print(ROOT,profile,seed,w,policy,result['result'],result['wallSeconds'],'secs',sum(len(x['cards']) for x in result['fights']),'cards',flush=True)
   browser.close()
 return result
if __name__=='__main__':
 sizes=[('bosque-rastreadora',137,390,844,'planner'),('tundra-forjador',349,390,844,'planner'),('volcan-chaman',721,390,844,'planner')]
 PROFILE['volcan']={'uxVillageIntro':True,'mute':True,'un':3,'terr':2,'wins':3,'runs':7,'lv':{'hoguera':3,'choza':2,'totem':2,'muro':2,'taller':2},'tree':{'fu1':1,'su1':1,'en1':1},'items':['garrote','hueso'],'eq':{'arma':'hueso'}}
 import os
 if os.getenv('TEST_INDEX'):sizes=[sizes[int(os.getenv('TEST_INDEX'))]]
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
  list(pool.map(lambda x:run(*x),sizes))
 h.shutdown()
