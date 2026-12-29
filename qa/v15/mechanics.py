import json,os,time
from pathlib import Path
from playwright.sync_api import sync_playwright
from pruebas import url,h,PROFILE
OUT=Path('mechanics');OUT.mkdir(exist_ok=True)
results={}
chrome=Path(__file__).resolve().parents[4]/'qa-v5-tools/chrome'
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=str(chrome),args=['--disable-gpu'])
 p=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 p.set_default_timeout(10000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 def st():return p.evaluate("JSON.parse(localStorage.tribu_fuego_v1)")
 def save(s):p.evaluate("s=>localStorage.tribu_fuego_v1=JSON.stringify(s)",s)
 def tap(q):p.locator(q).first.tap()
 def wait(check,arg=None):p.wait_for_function(check,arg=arg)
 def checkpoint(t=1):wait("t=>{let a=JSON.parse(localStorage.tribu_fuego_v1).active;return a?.stage==='fight'&&a.fight.turn>=t}",t)
 def get():return st()['active']['fight']
 def screenshot(n):p.screenshot(path=OUT/(n+'.png'))
 def resume(s):
  save(s);p.reload();tap('.tplay');checkpoint();p.wait_for_selector('#hand .card');p.wait_for_timeout(300)
 def setfixture(role='rastreadora',balance=6,enemy='jefe',territory=0,typ='fight',turn=1,hand=('piedra','cuero','garrote','garrote'),block=0):
  s=json.loads(json.dumps(base));a=s['active'];a['run']['balance']=balance;a['run']['mentor']=role;a['run']['t']=territory
  a['run']['step']=0;a['run']['hp']=40;a['run']['max']=40
  f=a['fight'];f['turn']=turn;f['type']=typ;f['cur']=0;fo=f['foes'][0];fo['id']=enemy;fo['hp']=80;fo['max']=80;fo['block']=block;fo['keep']=1;fo['next']='escudo';fo['deck']=['escudo']*5;fo['disc']=[];fo['en']=0;fo['emax']=2;fo['burn']=0;fo['weak']=0;fo['fury']=0;fo['charge']=0;fo['phase']=1;f['foes']=[fo];f['energy']=3;f['played']=0;f['draw']=[{'id':c,'up':False} for c in ['hierbas','cuero','garrote','antorcha','cuero','lanza']];f['disc']=[];f['exh']=[];f['hand']=[{'id':c,'up':False} for c in hand];f['tired']=0;f['mentorUsed']=False;f['volDiscard']=False;f['env']=None;f['ritual']=typ=='boss' and enemy=='mamutL' and turn%3==0;f['ritualDone']=False
  return s
 def play(i):
  old=get();p.locator('#hand .card').nth(i).focus();p.keyboard.press('j')
  wait("v=>{let a=JSON.parse(localStorage.tribu_fuego_v1).active;return a?.stage==='fight'&&a.fight.played>v}",old['played'])
 def end():
  old=get()['turn'];tap('#endt');checkpoint(old+1)
 p.goto(url);save(PROFILE['bosque']);p.reload();tap('.tplay');tap('[data-mentor=rastreadora]');tap('#v15start');p.wait_for_selector('#mapw .now .disc');tap('#mapw .now .disc');checkpoint();base=st();screenshot('initial')
 # Draw buff & one use by turn, then no draw effect on discard.
 resume(setfixture());before=get();aria=p.locator('#hand .card').first.get_attribute('aria-label');play(0);f=get();assert f['mentorUsed'] and len(f['hand'])==5 and len(f['draw'])==4,(f,aria)
 tap('#viewHand');tap('#v15discard');screenshot('confirm-discard');tap('#v15confirmDiscard');after=get();assert after['volDiscard'] and len(after['hand'])==4 and len(after['disc'])==2 and after['energy']==f['energy'],after
 # Check checkpoint restore kept hand (including consumed flag).
 resume(st());f=get();assert f['mentorUsed'] and f['volDiscard'] and len(f['hand'])==4
 tap('#viewHand');assert p.locator('#v15discard').is_disabled();tap('#returnHand');retained=[x['id'] for x in f['hand']];end();g=get();assert [x['id'] for x in g['hand']]==retained and not g['mentorUsed'] and not g['volDiscard'],g
 results['retentionAndDiscard']={'prediction':aria,'before':len(before['hand']),'afterDraw':5,'afterDiscard':4,'retained':retained,'nextHand':[x['id'] for x in g['hand']],'resume':True}
 screenshot('retained')
 # Legacy v5 old discard behavior.
 resume(setfixture(balance=5));f=get();end();g=get();assert len(g['disc'])==len(f['hand']) and not p.locator('#v15rule').is_visible();results['legacy']={'discarded':len(g['disc']),'nextHand':len(g['hand'])}
 # Forjador and Chaman bonus with known damage / burn, exact checkpoint.
 resume(setfixture(role='forjador',block=10,hand=('garrote','garrote','cuero','cuero')));f=get();aria=p.locator('#hand .card').first.get_attribute('aria-label');play(0);g=get();assert g['mentorUsed'] and g['foes'][0]['block']<=1,(aria,g);results['forjador']={'beforeBlock':10,'afterBlock':g['foes'][0]['block'],'prediction':aria};screenshot('forjador-hit')
 resume(setfixture(role='chaman',hand=('antorcha','antorcha','cuero','garrote')));play(0);f=get();assert f['mentorUsed'] and f['foes'][0]['burn']==5,f;play(0);g=get();assert g['foes'][0]['burn']==9,g;results['chaman']={'firstBurn':5,'totalAfterSecond':9}
 # Bosque guard on even turn (rival's escudo contributes independently; check >=6).
 resume(setfixture(typ='boss'));end();g=get();assert g['turn']==2 and g['foes'][0]['block']>=6,g;results['bosqueRule']={'turn':g['turn'],'block':g['foes'][0]['block']};screenshot('boss-bosque')
 # Volcano ritual no defense gives +3 burn (ticks immediately on next turn).
 resume(setfixture(role='chaman',territory=2,enemy='mamutL',typ='boss',turn=3));f=get();hp=st()['active']['run']['hp'];screenshot('boss-volcan');end();g=get();assert g['pburn']==2 and st()['active']['run']['hp']<=hp-3,g
 resume(setfixture(role='chaman',territory=2,enemy='mamutL',typ='boss',turn=3));play(1);assert get()['ritualDone'];end();assert get()['pburn']==0;results['volcanRule']={'ignoredQuemaAfterTick':2,'blockedQuema':0}
 # Tundra energy use when no shield; scripted enemy defensive deck costs 1/2. Compare identical scenario.
 def tundra(shield):
  s=setfixture(role='forjador',territory=1,enemy='mamut',typ='boss');s['active']['fight']['block']=shield;resume(s);end();g=get();return g['foes'][0]['block'],g['foes'][0]['en'],len(g['foes'][0]['disc'])
 low=tundra(0);high=tundra(5);assert low!=high,(low,high);results['tundraRule']={'noShield':low,'withShield':high}
 assert not errors,errors;results['errors']=errors
 (OUT/'mechanics.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
 print(json.dumps(results,ensure_ascii=False,indent=2));browser.close()
h.shutdown()
