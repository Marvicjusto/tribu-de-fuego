"""Approximate visible-hand turn planner. No unseen draws, hidden deck order or future RNG.
Outputs Pareto tradeoffs as a design proxy, not a claim about human fun."""
import math,itertools
def evaluate_plans(cards,info,version,hand_visible,f,r,foe,threat,save):
 if not hand_visible:return {'forced':'lodo','count':0,'plans':[]}
 # Same values as new-run card logic; only known visible cards are simulated.
 quick=version.split('/')[-1] in ('visual-v11','visual-v12','visual-v13') and r.get('balance',0)>=5
 basehp=max(0,foe['hp']);baseblock=max(0,f['block']);baseplayer=r['hp']
 eq=save.get('eq',{});ilv=save.get('ilv',{})
 def iv(id):return ilv.get(id,1) if id in eq.values() else 0
 def values(c):
  d=info[c['id']];v=list(d['u'] if c.get('up') else d['v'])
  if r.get('balance',0)>=2:
   if c['id'] in ('cuero','esquiva','contra','muralla'):v[0]+=1
   if c['id']=='contra':v[1]+=1
   if c['id']=='cardo':v[0]+=1
   if c['id']=='trampa':v[0]+=2
  if quick:
   v[0]+={'garrote':1,'piedra':1,'doble':1,'antorcha':1,'lanza':2,'hacha':1,'boleadora':1,'mazazo':3,'lanza_ignea':2,'ascendente':1,'martillo_esquirlas':1}.get(c['id'],0)
   if c['id'] in ('antorcha','lanza_ignea'):v[1]+=1
   if c['id']=='incendio':v[0]+=1
  return v
 # hp enemy, block enemy, hp player, block player, energy, racha, fury, burn, persistent, unknown future draw, free, hitT, played
 init=(basehp,foe['block'],baseplayer,baseblock,f['energy'],f['racha'],f['fury'],foe['burn'],0,0,f.get('free',0),f.get('hitT',0),f.get('played',0))
 def outcome(seq,z):
  eh,eb,ph,pb,en,ra,fu,bu,per,draw,fr,hitT,played=z
  damage=basehp-eh;lethal=eh<=0
  # Only first publicly forecast threat. Extra enemy actions unknown.
  avoid=threat if lethal else min(threat,pb)
  heal=ph-baseplayer
  persist=round(per+(bu-foe['burn'])*.9+(fu-f['fury'])*2,1)
  vec=(damage,avoid,heal,persist,draw)
  weight_def=1.55 if baseplayer<r['max']*.55 else 1.05
  score=(100 if lethal else 0)+damage+avoid*weight_def+heal*1.15+persist*.72+(draw*1.2 if en>0 else draw*.4)-len(seq)*.12
  if lethal:score-=len(seq)*1.8
  return {'seq':seq,'outcome':vec,'score':round(score,2),'lethal':lethal,'category':('remate' if lethal else ('ataque/protección' if damage and avoid else 'ataque' if damage else 'protección' if avoid else 'preparación'))}
 found=[]
 def step(z,c):
  eh,eb,ph,pb,en,ra,fu,bu,per,draw,fr,hitT,played=z
  d=info[c['id']];name=c['id'];v=values(c)
  basecost=d.get('uc',d['c']) if c.get('up') else d['c']
  cost=0 if fr and basecost>0 else basecost
  if cost>en:return None
  en-=cost
  if fr and basecost>0:fr=0
  if d['t']=='atk':
   base=v[0]
   if name=='embestida':base=pb+v[0]
   elif name=='frenesi':base=v[0]*(played+1)
   elif name=='ascendente':base=v[0]+(v[1] if played>=2 else 0)
   elif name=='torbellino':base=v[0]+(v[2] if played>=2 else 0)
   elif name=='martillo_esquirlas':base=v[0]+(v[1] if eb else 0)
   if name=='lanza':eb=0
   hits=v[1] if name in ('doble','lluvia','torbellino') else 1
   for hit in range(hits):
    dmg=math.floor((base+fu+min(3,ra)+(f.get('sharp',0) if name=='garrote' else 0)+iv('hueso')+(1+iv('hacha') if iv('hacha') else 0)+(2+2*iv('lanza') if iv('lanza') and not hitT else 0))*(.75 if f.get('weak') else 1))
    absorbed=min(eb,dmg);eb-=absorbed;eh=max(0,eh-max(0,dmg-absorbed));hitT=1
    if not eh:break
   if name in ('antorcha','lanza_ignea'):bu+=v[1]
   if name=='hacha':pb+=v[1]
   if name=='boleadora':per+=v[1]*1.5
   if name=='piedra':draw+=v[1]
  elif d['t']=='def':
   if name=='trampa':per+=v[0]*.8;pb+=min(threat,6)
   else:pb+=v[0]+(v[1] if name=='guardia' and threat>0 else 0)
   if name=='esquiva':draw+=v[1]
   if name in ('contra','pua','fortaleza'):per+=v[1]
   if name in ('fortaleza','muralla'):per+=min(pb,5)*.8
  elif name in ('grito','rugido','rugido_cazador'):
   fu+=v[0];draw+=v[1] if name=='rugido_cazador' else 0
  elif name in ('hierbas','asado'):ph=min(r['max'],ph+v[0]);per+=f.get('psn',0)*.4 if name=='hierbas' else 0
  elif name in ('incendio','brasa','avivar'):bu+=v[0]+(min(v[1],bu) if name=='avivar' else 0)
  elif name=='cardo':per+=v[0]*1.4
  elif name in ('danza','ojo'):draw+=v[0]
  elif name=='tambor':fr=1
  elif name=='totem':per+=2 if f['extraE']<1 else 0
  elif name=='afilar':per+=v[0]*2
  elif name=='pintura':ra+=v[0]-1;draw+=v[1]
  return (eh,eb,ph,pb,en,ra+1,fu,bu,per,draw,fr,hitT,played+1)
 def dfs(seq,z,remaining):
  if seq:found.append(outcome(seq,z))
  if z[0]<=0 or len(seq)>=6:return
  for j in remaining:
   nxt=step(z,cards[j])
   if nxt:dfs(seq+[j],nxt,[x for x in remaining if x!=j])
 dfs([],init,list(range(len(cards))))
 if not found:return {'forced':'pasar','count':0,'plans':[]}
 # Group exactly equal outcome vectors; keep shortest sequence. Avoid counting permutations as choices.
 grouped={}
 for a in found:
  key=a['outcome']
  if key not in grouped or len(a['seq'])<len(grouped[key]['seq']):grouped[key]=a
 grouped=list(grouped.values())
 pareto=[]
 for a in grouped:
  if not any(all(y>=x for x,y in zip(a['outcome'],b['outcome'])) and any(y>x for x,y in zip(a['outcome'],b['outcome'])) for b in grouped if b is not a):pareto.append(a)
 best=max(found,key=lambda a:a['score'])
 obvious=any(x['lethal'] and len(x['seq'])==1 for x in found)
 distinct=len({x['category'] for x in pareto})
 return {'forced':'remate' if obvious else None,'count':distinct,'paretoVectors':len(pareto),'plans':sorted(pareto,key=lambda x:-x['score'])[:4],'best':best}
