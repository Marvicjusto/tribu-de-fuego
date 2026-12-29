"""V13 scope map only. Apply to any index based on V12, after copying art/v13map.
Usage: python mapa-v13-patch.py /path/to/index.html"""
from pathlib import Path
import sys
base=Path(__file__).resolve().parents[1]
p=Path(sys.argv[1]) if len(sys.argv)>1 else base/'index.html'
s=p.read_text()
if '/* V13 MAPA —' in s:
    print('V13 map patch already installed');sys.exit(0)
def rep(old,new):
    global s
    if s.count(old)!=1:raise RuntimeError(f'Expected unique anchor {old[:100]!r}; got {s.count(old)}')
    s=s.replace(old,new,1)
css=(Path(__file__).parent/'mapa-v13.css').read_text()
rep('</style>',css+'\n</style>')
rep('function nodePos(s,i,n){\n  const bend=', '''function nodePos(s,i,n){
  // Portrait map: clearings are staggered along the valley rather than a rigid ladder.
  if(!isLand()){
    const tracks=[[31,68],[27,66],[35,71],[26,65],[27,69],[35,68],[26,65],[32,73],[50,50]];
    const bend=[-2,3,-3,4,-4,2,-2,3,0][s]||0, lane=n===1?50:n===2?(tracks[s]||[30,70])[i]:[23+bend,48+bend*.5,76+bend][i];
    const y=86.8-s*72.8/Math.max(1,lengthOfRun()-1)+(n===1?0:(i===0?1.15:i===n-1?-1.45:-.15));
    return [lane,y];
  }
  const bend=''')
rep('function trail(x,y,a,b,state){\n  const mx=', '''function trail(x,y,a,b,state){
  if(!isLand()){
    const dx=a-x,dy=b-y;
    const sign=Math.sin(x*1.27+y*.75+a*.9+b*1.5)>=0?1:-1;
    const sway=sign*Math.min(10.5,Math.abs(dy)*1.12+1.3);
    const safe=v=>Math.max(17,Math.min(82,v));
    const d=`M${x},${y} C${safe(x+dx*.12+sway)},${y+dy*.36},${safe(a-dx*.13-sway*.72)},${y+dy*.66},${a},${b}`;
    return `<path d="${d}" class="roadEdge ${state}"/><path d="${d}" class="roadFill ${state}"/><path d="${d}" class="roadLight ${state}"/>`;
  }
  const mx=''')
rep('const previewChip=(ic,txt,cls=\'\')=>', '''// Every highlighted path and all available future links use identical shared junction geometry.
function v13MapLink(st,i,j,state){
  const from=run.map[st],to=run.map[st+1],p0=nodePos(st,i,from.length),p1=nodePos(st+1,j,to.length);
  if(!isLand()&&from.every(n=>n.next.length===to.length)&&from.length>1&&to.length>1){
    const y0=nodePos(st,0,1)[1],y1=nodePos(st+1,0,1)[1],dx=[-9,7,-5,8,-7,5,-6,3][st%8];
    const a=[50+dx,y0+(y1-y0)*.43],b=[50+dx*.55,y0+(y1-y0)*.60];
    return trail(...p0,...a,state)+trail(...a,...b,state)+trail(...b,...p1,state);
  }
  return trail(...p0,...p1,state);
}
const v13MapDefs=`<defs>
<pattern id="v13Soil" patternUnits="userSpaceOnUse" width="2.5" height="1.2">
 <rect width="2.5" height="1.2" fill="var(--trailA)"/>
 <g fill="var(--trailB)" opacity=".72"><rect x="0" y=".18" width=".52" height=".12"/><rect x="1.10" y=".42" width=".40" height=".18"/><rect x=".18" y=".95" width=".37" height=".10"/><rect x="2" y=".72" width=".34" height=".14"/></g>
 <g fill="var(--trailC)" opacity=".45"><rect x=".60" y=".50" width=".31" height=".1"/><rect x="1.63" y=".99" width=".34" height=".11"/><rect x="2.22" y=".09" width=".20" height=".11"/></g>
</pattern>
<filter id="v13Rough" filterUnits="userSpaceOnUse" x="-5" y="-5" width="110" height="110" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".56 1.25" numOctaves="2" seed="23" result="noise"/>
 <feDisplacementMap in="SourceGraphic" in2="noise" scale=".85" xChannelSelector="R" yChannelSelector="G"/>
</filter>
</defs>`;
const previewChip=(ic,txt,cls='')=>''')
rep(" const width=geoZoom?Math.min(W,H*.61):W;\n const height=geoZoom?H:Math.max(W*1.94,H*1.65);\n world.style.width=width+'px';world.style.height=height+'px';world.style.left=(W-width)/2+'px';\n const y=nodePos(run.step,0,1)[1]/100*height;\n const offset=geoZoom?0:Math.max(0,Math.min(height-H,y-H*.57));", ''' const portrait=!isLand();
 const width=geoZoom?Math.min(W,H*(portrait?.5:.61)):W;
 const height=geoZoom?H:(portrait?Math.max(W*2.37,H*1.74):Math.max(W*1.94,H*1.65));
 world.style.width=width+'px';world.style.height=height+'px';world.style.left=(W-width)/2+'px';
 const y=nodePos(run.step,0,1)[1]/100*height;
 const heroPct=run.step?Math.min(97,nodePos(run.step-1,run.path[run.step-1],run.map[run.step-1].length)[1]+3.2):97;
 const focal=portrait?heroPct/100*height-H*.88:y-H*.57;
 const offset=geoZoom?0:Math.max(0,Math.min(height-H,focal));''')
rep("const hint=w.querySelector('.geoTitle>span');if(hint)hint.textContent=geoZoom?'Vista completa · toca el mapa para acercar':run.map[run.step].filter((n,i)=>reachable(run.step,i)).length+' destinos · toca para viajar';",'''const hint=w.querySelector('.geoTitle>span');if(hint)hint.textContent=geoZoom?(portrait?'Mapa completo · acercar':'Vista completa · toca el mapa para acercar'):run.map[run.step].filter((n,i)=>reachable(run.step,i)).length+' destinos'+(portrait?'':' · toca para viajar');
 if(portrait)document.querySelectorAll('#mapw .v13Dest').forEach(b=>{b.disabled=geoZoom;b.setAttribute('aria-disabled',String(geoZoom))});''')
rep("function drawMap(){\n  document.body.classList.toggle('land',isLand());",'''function drawMap(){
  document.body.classList.toggle('land',isLand());
  const portrait=!isLand();
  $('map').classList.add('v13-map');
  $('pathsGuide').classList.toggle('v13Luna',!!run.asc);''')
rep("$('mhp').innerHTML=`${ico('heart',2)}<div class=\"bar\"><i style=\"width:${run.hp/run.max*100}%\"></i></div>${run.hp}/${run.max}`;",'''$('mhp').innerHTML=`${ico('heart',2)}<div class="bar"><i style="width:${run.hp/run.max*100}%"></i></div>${portrait?`<span class="v13hpText">${run.hp}/${run.max}</span>`:`${run.hp}/${run.max}`}`;''')
rep("let lines='',futureLines='',nodes='',miniNodes='';","let lines='',futureLines='',nodes='',miniNodes='',destinationCards='';")
rep("if(st===run.step-1)lines+=trail(...nodePos(st,i,run.map[st].length),...nodePos(st+1,j,run.map[st+1].length),'nx');\n     else if(run.path[st+1]===j)lines+=trail(...nodePos(st,i,run.map[st].length),...nodePos(st+1,j,run.map[st+1].length),'go');",'''if(st===run.step-1)lines+=v13MapLink(st,i,j,'nx');
     else if(run.path[st+1]===j)lines+=v13MapLink(st,i,j,'go');''')
# Keep original horizontal labels/button behavior and expose a duplicate, separate choice dock only in portrait.
rep('''    }else nodes+=`<div class="geoNode ${cls} ${n.type}" style="${style}"><span class="geoDisc">${landmark(n)}</span>${cls==='done'?'<span class="geoCheck">✓</span>':''}${cls==='fut'&&s<run.step+3?'<span class="geoFuture">'+label+'</span>':''}</div>`;''','''      if(portrait)destinationCards+=`<button type="button" class="v13Dest ${n.type}" data-n="${i}" aria-label="${name} · ${routeInfo(n)||label}"><span class="v13DestArt" aria-hidden="true">${landmark(n)}</span><span class="v13DestInfo"><b>${name}</b>${hp?`<small>${ico('heart',1)} ${hp}${n.type==='el'?' · Élite':n.type==='boss'?' · Jefe':''}</small>`:''}<span class="geoRewards">${routePreview(n,s)}</span></span></button>`;
    }else nodes+=`<div class="geoNode ${cls} ${n.type}${portrait&&cls==='done'&&s===run.step-1?' v13-last':''}" style="${style}"><span class="geoDisc">${landmark(n)}</span>${cls==='done'?'<span class="geoCheck">✓</span>':''}${cls==='fut'&&s<run.step+3?'<span class="geoFuture">'+label+'</span>':''}</div>`;''')
rep("    if(from.every(n=>n.next.length===to.length)){\n      const p0=",'''    if(portrait){from.forEach((n,i)=>n.next.forEach(j=>futureLines+=v13MapLink(s,i,j,'future')))}
    else if(from.every(n=>n.next.length===to.length)){
      const p0=''')
rep("const orderPaths=(v)=>{const ps=v.match(/<path[^>]+\\/>/g)||[];return", "const orderPaths=(v)=>{const ps=[...new Set(v.match(/<path[^>]+\\/>/g)||[])];return")
rep("const hx=heroX,hy=run.step?Math.min(97,heroY+2.2):heroY;\n  const art='art/overworld_'+WORLDART[run.t]+'.webp';",'''const hx=heroX,hy=run.step?Math.min(97,heroY+(portrait?3.2:2.2)):heroY;
  const art=portrait?'art/v13map/terrain_'+WORLDART[run.t]+'.webp':'art/overworld_'+WORLDART[run.t]+'.webp';''')
rep('''<svg class="geoRoads" viewBox="0 0 100 100" preserveAspectRatio="none">${roads}</svg>''','''<svg class="geoRoads" viewBox="0 0 100 100" preserveAspectRatio="none">${portrait?v13MapDefs:''}${roads}</svg>''')
rep('''<span class="geoHint">Botín estimado sin bonificación de caza · *equipo si hay disponible</span></div>`;''','''<span class="geoHint">Botín estimado sin bonificación de caza · *equipo si hay disponible</span></div>${portrait?`<div class="v13Choices" aria-label="Botín estimado sin bonificación de caza · equipo si hay disponible"><div class="v13ChoiceTitle">ELIGE TU CAMINO</div><div class="v13DestGrid ${routeCount===3?'three':routeCount===1?'single':''}" style="--v13n:${routeCount}">${destinationCards}</div></div>`:''}`;''')
p.write_text(s)
print('Patched map only:',p)
