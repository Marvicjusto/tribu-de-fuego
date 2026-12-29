from pathlib import Path
import sys
patch_dir=Path(__file__).resolve().parent
target=Path(sys.argv[1]) if len(sys.argv)>1 else patch_dir.parent/'index.html'
s=target.read_text()
marker='V13 · Módulo de premios e historia'
assert marker not in s,'Módulo de premios ya aplicado'
css=(patch_dir/'premios-v13.css').read_text()
s=s.replace('</head>', '<style id="v13-premios-style">\n'+css+'\n</style>\n</head>',1)
# Patch only reward selection (unique anchored original strings). All game state/card pick logic stays original.
a='<small>Toca para examinar · Mazo actual: ${run.deck.length}</small>'
b='<small><span class="v13p-old-hint">Toca para examinar · Mazo actual: ${run.deck.length}</span><span class="v13p-new-hint">Elige 1 de ${cs.length}</span></small>'
assert s.count(a)==1;s=s.replace(a,b)
a='<button data-i="${i}">${cardHTML(c)}<span class="rewardRarity'
b='<button data-i="${i}" aria-pressed="false">${cardHTML(c)}<span class="rewardRarity'
assert s.count(a)==1;s=s.replace(a,b)
a='<div class="offerActions">${cs.length>=2?'
b='<div class="v13p-caption" aria-live="polite"><b>Selecciona una carta</b><small>Elige lo que necesita tu mazo</small></div><div class="offerActions"><button id="applyCard" class="v13p-confirm" disabled aria-label="Añadir al mazo">Añadir al mazo</button><button id="v13pDetail" class="secondaryAction v13p-examine" disabled>Ver carta</button>${cs.length>=2?'
assert s.count(a)==1;s=s.replace(a,b)
a='<button class="secondaryAction skip" id="ovx">Saltar premio ›</button></div></section>'
b='<button class="secondaryAction skip" id="ovx">Saltar premio ›</button></div><div class="v13p-count">Mazo: ${run.deck.length} cartas</div></section>'
assert s.count(a)==1;s=s.replace(a,b)
a="o.onclick=e=>{if(e.target.id==='ovx'){closeOv();return then()}if(e.target.id==='compareLoot')return compareOffers(cs,0,1,back,detail);const b=e.target.closest('[data-i]');if(b)detail(+b.dataset.i)};"
b="""let v13pChosen=-1,v13pCommitted=false;
  o.onclick=e=>{
    if(e.target.closest('#ovx')){closeOv();return then()}
    if(e.target.closest('#compareLoot'))return compareOffers(cs,0,1,back,detail);
    if(e.target.closest('#v13pDetail')&&v13pChosen>=0)return detail(v13pChosen);
    if(e.target.closest('#applyCard')&&v13pChosen>=0&&!v13pCommitted){v13pCommitted=true;o.querySelector('#applyCard').disabled=true;closeOv();return take(v13pChosen)}
    const b=e.target.closest('[data-i]');if(!b)return;
    if(!matchMedia('(orientation:portrait)').matches)return detail(+b.dataset.i);
    v13pChosen=+b.dataset.i;const c=cs[v13pChosen],d=CARDS[c.id];
    o.querySelectorAll('.rewardCards>button').forEach(x=>{const yes=x===b;x.classList.toggle('v13p-chosen',yes);x.setAttribute('aria-pressed',String(yes))});
    const kind={atk:'Ataque',def:'Defensa',skl:'Técnica',pow:'Poder',cur:'Maldición'}[d.t]||'Carta';
    const rarity=d.r===2?'Rara':d.r===1?'Poco común':'Común';
    o.querySelector('.v13p-caption b').textContent=d.n+' · '+kind;
    o.querySelector('.v13p-caption small').textContent=rarity+' · En tu mazo: '+run.deck.filter(x=>x.id===c.id).length;
    o.querySelector('#applyCard').disabled=false;o.querySelector('#v13pDetail').disabled=false;
  };"""
assert s.count(a)==1;s=s.replace(a,b)
# Mark the unlocked territory for appropriate illustration. Values still use actual state.
a='<div class="chapterOutcome"><span>TERRITORIO DESBLOQUEADO</span><b>'+ "'+TERR[run.t+1].n+'" +'</b></div>'
b='<div class="chapterOutcome v13p-unlock" data-v13-biome="'+ "'+(run.t+1)+'" +'"><span>TERRITORIO DESBLOQUEADO</span><b>'+ "'+TERR[run.t+1].n+'" +'</b></div>'
assert s.count(a)==1;s=s.replace(a,b)
# Extra visual shortcuts for the SAME story hotspot actions; preserve first selection and confirmation.
a='data-title="${attr(title)}" data-detail="${attr(detail)}"'
b='data-title="${attr(title)}" data-detail="${attr(detail)}" data-v13p-icon="${ic}"'
assert s.count(a)==1;s=s.replace(a,b)
a='const chosen=e.target.closest(targets);'
b="""const v13proxy=e.target.closest('.v13p-scene-actions button');
 const chosen=v13proxy?o.querySelector('#'+v13proxy.id.replace('v13p-','')):e.target.closest(targets);"""
assert s.count(a)==1;s=s.replace(a,b)
a="o.querySelectorAll('.sceneHotspot').forEach(b=>{b.classList.toggle('focused',b===chosen);b.setAttribute('aria-pressed',String(b===chosen))});"
b=a+"""
 o.querySelectorAll('.v13p-scene-actions button').forEach(b=>b.setAttribute('aria-pressed',String(b.id==='v13p-'+chosen.id)));"""
assert s.count(a)==1;s=s.replace(a,b)
a='const [gx,gy]=glows[key]||[56,63];'
b=a+"""
 const v13opts=spots?Array.from(new DOMParser().parseFromString(spots,'text/html').querySelectorAll('.sceneHotspot')).map(b=>actionTile('v13p-'+b.id,b.dataset.v13pIcon,b.dataset.title,b.dataset.detail,b.disabled,b.classList.contains('risk'))).join(''):'';
"""
assert s.count(a)==1;s=s.replace(a,b)
a="""${spots?'<div class="sceneChoice" aria-live="polite"></div>':''}${after}</div></article>"""
b="""${spots?'<div class="v13p-scene-actions">'+v13opts+'</div><div class="sceneChoice" aria-live="polite"></div>':''}${after}</div></article>"""
assert s.count(a)==1;s=s.replace(a,b)
a="<div class=\"rewardEyebrow\">${on?'EQUIPO ACTUALIZADO':verb}</div>"
b="<div class=\"rewardEyebrow ${on?'v13p-equipped-title':''}\">${on?'EQUIPO ACTUALIZADO':verb}</div>"
assert s.count(a)==1;s=s.replace(a,b)
# One screen reader-visible name; alternate small reward hint only on portrait.
# The hint rules are contained in the module stylesheet.
target.write_text(s)
print('Premios V13 integrado:',target)
