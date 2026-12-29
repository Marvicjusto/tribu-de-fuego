"""Apply combat-only visual patch to a V12-derived index without replacing unrelated changes."""
from pathlib import Path
import argparse
p=argparse.ArgumentParser();p.add_argument('index',type=Path);a=p.parse_args()
s=a.index.read_text()
def r(before,after):
 global s
 if s.count(before)!=1:raise SystemExit('anchor mismatch: '+before[:100])
 s=s.replace(before,after,1)
if 'V13 COMBATE: capas' in s:raise SystemExit('combat patch already installed')
r('</head>','<style id="v13-combat-style">\n'+Path(__file__).with_name('combate-v13.css').read_text()+'\n</style>\n</head>')
r('<section class="scr" id="fight">','<section class="scr v13-combat" id="fight">')
r("show('fight');$('bot').dataset.mat=activeMat();","show('fight');$('fight').dataset.v13Zone=t.amb||'bosque';$('bot').dataset.mat=activeMat();")
r('const handH=cw*1.5+(lnd&&H<481?40:54),hb=lnd?handH+8:handH+80;','const handH=cw*1.5+(lnd&&H<481?40:54),hb=lnd?handH+8:Math.max(handH+80,Math.round(H*.40));')
r('const cx=L.W*(L.lnd?.72:.74),base=L.lnd?L.free-9:L.free-28;','const cx=L.W*(L.lnd?.72:.74),base=L.lnd?L.free-9:L.free-Math.max(28,L.free*.10);')
r('const left=L.lnd?Math.max(12,L.W*.13):Math.max(12,L.W*.075),bottom=L.hb+(L.lnd?9:28);','const left=L.lnd?Math.max(12,L.W*.13):Math.max(12,L.W*.075),bottom=L.hb+(L.lnd?9:Math.max(28,L.free*.10));')
r("""const y=L.lnd&&L.H<510?Math.max(28,Math.min(h.top,f.top)-65):Math.max(62,Math.min(h.top,f.top)-81);
 for(const [id,r] of [['plinfo',h],['foeinfo',f]]){const el=$(id),w=el.offsetWidth||Math.min(168,L.W*.43);el.style.bottom='auto';el.style.top=y+'px';el.style.left=Math.max(8,Math.min(L.W-w-8,r.left+r.width/2-w/2))+'px'}""","""const ph=$('plinfo'),fh=$('foeinfo');
 // Never anchor life to an animated sprite bounding box (enter/lunge/scale).
 const stable=el=>({top:el.offsetTop,left:el.offsetLeft,width:el.offsetWidth,height:el.offsetHeight});
 const vh=L.lnd?h:stable($('pl')),vf=L.lnd?f:stable($('foe'));
 const maxInfo=Math.max(ph.offsetHeight,fh.offsetHeight,52);
 const y=L.lnd?(L.H<510?Math.max(28,Math.min(h.top,f.top)-65):Math.max(62,Math.min(h.top,f.top)-81)):Math.max(76,Math.min(vh.top,vf.top)-maxInfo-8);
 for(const [id,r] of [['plinfo',vh],['foeinfo',vf]]){const el=$(id),w=el.offsetWidth||Math.min(168,L.W*.43);el.style.bottom='auto';el.style.top=y+'px';el.style.left=Math.max(7,Math.min(L.W-w-7,r.left+r.width/2-w/2))+'px'}
 // Purely visual positions: status rows are measured, life bars remain aligned.
 const tl=$('foe').querySelector('.tel'),env=$('env');
 if(L.lnd){if(tl){tl.style.top='';tl.style.left='';tl.style.removeProperty('--w')}env.style.top=''}
 else{
  if(tl){const w=Math.max(28,Math.min(tl.classList.contains('seen')?60:54,Math.floor((y-69)/1.5)));tl.style.setProperty('--w',w+'px');tl.style.top=(Math.max(61,y-w*1.5-13)-vf.top)+'px';tl.style.left=(!$('foeQueue').hidden&&y<175)?'30%':'50%'}
  env.style.top=Math.max(66,y-89)+'px';
 }""")
a.index.write_text(s)
print('V13 visual combat patch applied (no game/card rules).')
