from pathlib import Path
import json,statistics,sys,math
def perc(a,p):
 if not a:return None
 a=sorted(a);return a[min(len(a)-1,math.ceil(p*len(a))-1)]
def med(a):return statistics.median(a) if a else None
def mean(a):return statistics.mean(a) if a else None
def stats(runs):
 fights=[f for r in runs for f in r['fights'] if f.get('duration') is not None and f.get('outcome') in ('won','defeat')]
 normal=[f for f in fights if f['type']=='fight']
 boss=[f for f in fights if f['type']=='boss']
 actions=[s for f in fights for s in f['actionWait']]
 simple=[t for f in fights for c,t in zip(f['cards'],f['actionWait']) if c.get('loss') is not None and c.get('why')!='letal' and c.get('card') not in ('doble','lluvia','torbellino')]
 waits=[s for f in fights for s in f['enemyWait']]
 hands=[n for f in fights for n in f['hands']]
 choice=[]
 for f in fights:
  turns=set()
  for c in f.get('cards',[]):
   if c['turn'] in turns:continue
   turns.add(c['turn'])
   if c['why']!='letal' and c['affordable']>=2 and c.get('uniquePlans') is not None:choice.append(c['uniquePlans'])
 cards=[c for f in fights for c in f['cards']]
 return {'runs':len(runs),'wins':sum(r['result']=='won' for r in runs),'defeats':sum(r['result']=='defeat' for r in runs),'incomplete':sum(r['result'] not in ('won','defeat') for r in runs),'fights':len(fights),'normalFights':len(normal),'normalCardsMedian':med([len(f['cards']) for f in normal]),'bossCardsMedian':med([len(f['cards']) for f in boss]),'normalSecondsMedian':med([f['duration'] for f in normal]),'bossSecondsMedian':med([f['duration'] for f in boss]),'handMedian':med(hands),'cardWaitP95':perc(actions,.95),'simpleCardWaitP95':perc(simple,.95),'simpleCardWaitMedian':med(simple),'cardWaitMedian':med(actions),'enemyWaitP95':perc(waits,.95),'enemyWaitMedian':med(waits),'normalTurnsMedian':med([len(f['turns']) for f in normal]),'distinctViableShare':(sum(x>=2 for x in choice)/len(choice) if choice else None),'eligibleDecisionTurns':len(choice),'uniqueCardsPlayed':len(set(c['card'] for c in cards)),'positiveLifeLoss':sum(max(0,f['hpStart']-f['hpEnd']) for f in fights),'wallMedian':med([r['wallSeconds'] for r in runs]),'totalCards':len(cards),'cardActionsMeasured':len(actions),'enemyTurnsMeasured':len(waits)}
def val(x):return 'N/D' if x is None else f'{x:.2f}' if isinstance(x,float) else str(x)
def points(v,g,a,weight):
 if v is None:return None
 return weight if g(v) else weight/2 if a(v) else 0
def scored(t):
 parts={}
 parts['Respuesta carta→siguiente acción (10)']=points(t['simpleCardWaitP95'],lambda x:x<=.35,lambda x:x<=.60,10)
 parts['Turno rival real (8)']=points(t['enemyWaitP95'],lambda x:x<=2,lambda x:x<=3.2,8)
 parts['Cartas encuentro normal (5)']=points(t['normalCardsMedian'],lambda x:3<=x<=6,lambda x:2<=x<=8,5)
 parts['Cartas jefe (2)']=points(t['bossCardsMedian'],lambda x:8<=x<=12,lambda x:6<=x<=15,2)
 parts['Tamaño de mano (7.5)']=points(t['handMedian'],lambda x:3<=x<=5,lambda x:2<=x<=6,7.5)
 parts['Agencia (planes completos y feedback) (10)']=None
 weights=[10,8,5,2,7.5,10]
 return parts,sum(v for v in parts.values() if v is not None),sum(w for w,v in zip(weights,parts.values()) if v is not None)
versions=sys.argv[1:] or ['v10','v11']
output={'versions':{}}
for v in versions:
 p=Path('divertimetro-'+v)
 runs=[json.loads(f.read_text()) for f in p.glob('*-tactical.json')]
 if not runs:runs=[json.loads(f.read_text()) for f in p.glob('*.json') if json.loads(f.read_text()).get('policy','tactical')=='tactical']
 data={'tactical':stats(runs),'profiles':{},'policies':{}}
 for profile in set(r['profile'] for r in runs):
  data['profiles'][profile]=stats([r for r in runs if r['profile']==profile])
 for pol in ['spam','random','planner']:
  pr=[json.loads(f.read_text()) for f in p.glob('*-'+pol+'.json')]
  if pr:data['policies'][pol]=stats(pr)
 data['scoreBreakdown'],data['measuredPoints'],data['coveragePoints']=scored(data['tactical'])
 output['versions'][v]=data
Path('divertimetro-resultados.json').write_text(json.dumps(output,indent=2,ensure_ascii=False))
for v,d in output['versions'].items():
 t=d['tactical'];print(v,':',d['measuredPoints'],'/',d['coveragePoints'],'medido; no total de diversión')
 print(' ',json.dumps(t,ensure_ascii=False))
 print('  score',d['scoreBreakdown'])
 for p,t in d['profiles'].items():print(' ',p,json.dumps(t,ensure_ascii=False))
 for p,t in d['policies'].items():print(' ',p,json.dumps(t,ensure_ascii=False))
