from pathlib import Path
import sys,re
root=Path(sys.argv[1]); path=root/'index.html'; s=path.read_text()
def rep(a,b):
 global s
 n=s.count(a)
 if n!=1: raise ValueError(f'Expected 1 anchor, got {n}: {a[:120]}')
 s=s.replace(a,b,1)
rep('const quickBalance=()=>Number(run?.balance)>=5;', '''const quickBalance=()=>Number(run?.balance)>=5;
const tribal=()=>Number(run?.balance)>=6;
const MENTORS={
 rastreadora:{n:'Rastreadora',ic:'eye',d:'La primera carta que roba en cada turno roba 1 más.',deck:'Pedrada + Esquivar'},
 forjador:{n:'Forjador',ic:'axe',d:'El primer ataque contra bloqueo por turno quita 3 de escudo antes del golpe (excepto Lanza).',deck:'Lanza + Hacha'},
 chaman:{n:'Chamán',ic:'flame',d:'La primera carta que aplica Quema en cada turno aplica 1 más.',deck:'Antorcha + Incendio'}
};
const BOSS_RULES={
 jefe:{n:'Coraza tribal',ic:'escudo',d:'En turnos pares levanta 6 de bloqueo adicional. Rómpelo con Lanza, Quema o ataques sucesivos.',short:'Turnos pares: +6 escudo'},
 mamut:{n:'Estampida',ic:'wind',d:'Al cerrar tu turno sin bloqueo, el Mamut recibe 1 energía extra para atacar. Defiéndete o remátalo antes.',short:'Sin escudo al cerrar: +1 energía rival'},
 mamutL:{n:'Ritual de brasas',ic:'flame',d:'Cada 3 turnos, juega una defensa o aplica Quema con una carta antes de cerrar; si no, recibes Quema 3.',short:'Cada 3 turnos: defensa o Quema'}
};
const mentor=()=>tribal()&&MENTORS[run.mentor]||null;
const bossRule=()=>tribal()&&BOSS_RULES[TERR[run.t].boss[0]]||null;
const bossActive=()=>F?.type==='boss'&&bossRule();
const mentorReady=k=>tribal()&&run.mentor===k&&!F?.mentorUsed;
const drawBonus=c=>mentorReady('rastreadora')&&['piedra','esquiva','danza','ojo','pintura','rugido_cazador'].includes(c.id)?1:0;
const burnBonus=c=>mentorReady('chaman')&&['antorcha','lanza_ignea','incendio','brasa','avivar'].includes(c.id)?1:0;
const breakBonus=c=>mentorReady('forjador')&&CARDS[c.id].t==='atk'&&c.id!=='lanza'&&foe()?.block?Math.min(3,foe().block):0;
function mentorPicker(){
 let selected='rastreadora';
 const o=ov('<div class="v15mentorPick v15select"><img class="v15mentorHeader" src="art/mentor_header.webp" alt="Elige tu mentor. Cambia tu forma de cazar">'+Object.entries(MENTORS).map(([k,m])=>'<button class="v15mentor" data-mentor="'+k+'" aria-pressed="'+(k===selected)+'"><span class="v15mentorArt"><img src="art/mentor_'+k+'.webp" alt=""></span><span class="v15mentorText"><b>'+m.n+'</b><small>'+m.d+'</small><em>'+m.deck+'</em></span></button>').join('')+'<small class="v15chooseNote">Los otros se quedan en la aldea.</small><button class="v15hunt" id="v15start" aria-label="Salir de cacería"><span class="srTitle">Salir de cacería</span></button><button class="btn" id="v15back">Volver</button></div>','v15mentorView');
 o.onclick=e=>{const b=e.target.closest('[data-mentor]');if(b){selected=b.dataset.mentor;o.querySelectorAll('[data-mentor]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));sfx.card()}else if(e.target.closest('#v15start')){closeOv();startRun(selected)}else if(e.target.closest('#v15back'))closeOv()};
}
function v15CombatBadge(){
 const b=$('v15rule'),m=mentor(),r=bossActive();
 b.hidden=!m;if(!m)return;
 b.innerHTML=ico(m.ic,1.15)+'<span>'+m.n+(F.mentorUsed?' · ✓':' · lista')+'</span>'+(r?'<span class="v15BossChip">'+ico(r.ic,1.1)+r.n+(F.ritual?(F.ritualDone?' ✓':' !'):'')+'</span>':'');
 b.setAttribute('aria-label',m.n+'. '+m.d+(r?' · '+r.n+'. '+r.d:'')+' · '+(F.mentorUsed?'Usada':'Lista'));
 b.title=b.getAttribute('aria-label');
}
function v15RuleDialog(){
 if(!F||busy||!tribal())return;clearTimeout(F._auto);hidePreview();
 const m=mentor(),r=bossActive(),o=ov('<div class="v15mentorPick"><h2>'+m.n+'</h2><p>'+m.d+'</p><p>'+ (F.mentorUsed?'Técnica usada este turno.':'Técnica disponible.')+'</p>'+(r?'<h2>'+r.n+'</h2><p>'+r.d+'</p>':'')+'<p>Conservas cartas sin jugar. Mano objetivo: '+(S.lv.totem>=2?5:4)+'. Mano → Descartar para enviar una carta al descarte por turno.</p><button class="btn" id="v15ruleClose">Continuar</button></div>','v15mentorView');
 o.onclick=e=>{if(e.target.closest('#v15ruleClose')){closeOv();checkAuto()}};
}
''')
rep('function openingDeck(quick=false){','function openingDeck(quick=false,role=null){')
rep("if(TP('en1'))ids[1]='antorcha';return ids.map(id=>mkCard(id))}","if(TP('en1'))ids[1]='antorcha';if(role==='rastreadora'){ids[0]='piedra';ids[5]='esquiva'}if(role==='forjador'){ids[0]='lanza';ids[2]='hacha'}if(role==='chaman'){ids[0]='antorcha';ids[2]='incendio'}return ids.map(id=>mkCard(id))}")
# Mazazo costs 3, powerful and removes draw. Change to hacha if too strong on first tests.
rep('function startRun(){\n  if(S.initiationPending)return initiation(startRun);\n  run={balance:5,','function startRun(role){\n  if(S.initiationPending)return initiation(()=>startRun(role));\n  if(!MENTORS[role])return mentorPicker();\n  run={balance:6,mentor:role,')
rep('deck:openingDeck(true),loot:','deck:openingDeck(true,role),loot:')
rep("if(!r.deck.every(c=>Object.hasOwn(CARDS,c.id)))return false;","if(!r.deck.every(c=>Object.hasOwn(CARDS,c.id)))return false;\n    if(Number(r.balance)>=6&&!Object.hasOwn(MENTORS,r.mentor))return false;")
rep("return hp+' de vida · A '+Math.floor(hp*d.p2.at)+' o menos gana 1 de energía por turno. '+ENV[d.p2.env].d+'.';","return hp+' de vida · A '+Math.floor(hp*d.p2.at)+' o menos gana 1 de energía por turno. '+ENV[d.p2.env].d+'.'+(bossRule()?' '+bossRule().n+': '+bossRule().d:'');")
rep("if(!['el','fight'].includes(n.type))return '';","if(n.type==='boss'&&tribal())return bossRule().n+' · '+bossRule().d;\n  if(!['el','fight'].includes(n.type))return '';")
# map boss chip attached to preview card and tooltip; only boss node displays rule
rep('const style=`left:${x}%;top:${y}%`;','const style=`left:${x}%;top:${y}%`;const rule=n.type===\'boss\'&&bossRule();const ruleChip=rule?\'<span class="v15MapRule">\'+ico(rule.ic,1)+rule.short+\'</span>\':\'\';')
# two separate anchors in drawMap only.
assert s.count('${routePreview(n,s)}</span></span></button>`;')==2
s=s.replace('${routePreview(n,s)}</span></span></button>`;','${routePreview(n,s)}</span>${ruleChip}</span></button>`;')
# Badge on combat top under biome header, full rules dialog
rep(' <div id="env"></div><div id="elast"></div>',' <button id="v15rule" type="button" hidden></button><div id="env"></div><div id="elast"></div>')
rep("const e=$('energy');e.innerHTML=", "v15CombatBadge();const e=$('energy');e.innerHTML=")
rep("function prepareFight(){\n  const t=TERR[run.t];","function prepareFight(){\n  const t=TERR[run.t];$('v15rule').hidden=!tribal();")
rep("F.enemyTurn=false;F.turn++;F.blinded", "F.enemyTurn=false;F.turn++;if(tribal()){F.mentorUsed=false;F.volDiscard=false;F.ritual=!!(F.type==='boss'&&foe().id==='mamutL'&&F.turn%3===0);F.ritualDone=false;if(F.type==='boss'&&foe().id==='jefe'&&F.turn%2===0){foe().block+=6;pop($('foe'),'+6 Coraza','#d6c1a1')}}F.blinded")
rep('F.thief=0;\n  if(F.blinded)',"F.thief=0;\n  if(F.blinded)")
rep("deal(n);envTick('p');","deal(tribal()?Math.max(0,n-F.hand.length):n);envTick('p');")
rep("hidePreview();$('skill').disabled=true;await discardHand();","hidePreview();$('skill').disabled=true;if(!tribal())await discardHand();")
rep("F.lastExchange='';F.enemyTurn=true;f.en=Math.min(f.emax+2,f.en+f.emax);","F.lastExchange='';F.enemyTurn=true;const stampede=tribal()&&F.type==='boss'&&f.id==='mamut'&&F.block===0?1:0;if(stampede)pop(el,'+1 Estampida','#9ae0ff');if(tribal()&&F.ritual&&!F.ritualDone){F.pburn+=3;pop(p,'Ritual · Quema 3','#ff9a2a')}f.en=Math.min(f.emax+2,f.en+f.emax+stampede);")
# status previews exact
rep("if(['antorcha','lanza_ignea'].includes(c.id))v[1]++;if(c.id==='incendio')v[0]++}return v}", "if(['antorcha','lanza_ignea'].includes(c.id))v[1]++;if(c.id==='incendio')v[0]++}if(F&&tribal()&&c._el){if(drawBonus(c)){const idx=['danza','ojo'].includes(c.id)?0:1;v[idx]++}if(burnBonus(c)){const idx=['antorcha','lanza_ignea'].includes(c.id)?1:0;v[idx]++}}return v}")
# cardValues called before _el during deal. refresh after deal fixes live text; reward unaffected.
rep("const absorbed=c.id==='lanza'?0:Math.min(foe().block,raw)", "const absorbed=c.id==='lanza'?0:Math.min(Math.max(0,foe().block-breakBonus(c)),raw)")
rep("const net=Math.max(0,raw-(c.id==='lanza'?0:f.block)),blocked=c.id==='lanza'?f.block:Math.min(raw,f.block);","const br=breakBonus(c),net=Math.max(0,raw-(c.id==='lanza'?0:Math.max(0,f.block-br))),blocked=c.id==='lanza'?f.block:Math.min(raw,Math.max(0,f.block-br))+br;")
rep("const c=F.hand[i],d=CARDS[c.id],v=cardValues(c),cost=costOf(c);","const c=F.hand[i],d=CARDS[c.id],v=cardValues(c),cost=costOf(c),drawPlus=drawBonus(c),burnPlus=burnBonus(c),breakPlus=breakBonus(c);")
rep("const f=foe(),p=$('pl');\n  if(d.t==='atk'){","const f=foe(),p=$('pl');\n  if(drawPlus||burnPlus||breakPlus){F.mentorUsed=true;pop(p,mentor().n,'#ffd93d')}\n  if(tribal()&&F.ritual&&(d.t==='def'||['antorcha','lanza_ignea','incendio','brasa','avivar'].includes(c.id)))F.ritualDone=true;\n  if(d.t==='atk'){")
rep("const hits=attackHits(c,v),base=attackBase(c,v,f);\n    for(let h=0;","const hits=attackHits(c,v),base=attackBase(c,v,f);\n    if(breakPlus){f.block-=breakPlus;pop($('foe'),'−'+breakPlus+' escudo','#ffd93d')}\n    for(let h=0;")
# ReadHand voluntary discard, confirmation inline (doesn't play/exhaust/auto draw), allow via reader even unaffordable
rep("'<button class=\"btn\" id=\"returnHand\">Volver a la pelea</button></div></div>','handView');","(tribal()?'<button class=\"btn v15discard\" id=\"v15discard\" '+(F.volDiscard?'disabled':'')+'>'+(F.volDiscard?'Descarte usado':'Descartar 1 · sin gastar')+'</button><small class=\"v15retainHint\">Las demás cartas se conservan</small>':'')+\n    '<button class=\"btn\" id=\"returnHand\">Volver a la pelea</button></div></div>','handView');")
rep("if(id==='returnHand')return close();","if(id==='returnHand')return close();\n    if(id==='v15discard'&&tribal()&&!F.volDiscard){e.target.closest('button').id='v15confirmDiscard';e.target.closest('button').textContent='Confirmar descarte';return;}\n    if(id==='v15confirmDiscard'&&tribal()&&!F.volDiscard&&!busy&&F.hand[i]===c){F.volDiscard=true;F.hand.splice(i,1);c._el.remove();c._el=null;F.disc.push(c);sfx.card();close();layHand();refresh();checkpoint('fight');checkAuto();return;}")
rep('browseHand.onclick=()=>readHand();',"browseHand.onclick=()=>readHand();$('v15rule').onclick=v15RuleDialog;")
# prevent auto turn when retained unplayable cards can be discarded; end turn remains explicit.
rep("if(!playable().length){F._auto=setTimeout","if(!playable().length&&!(tribal()&&F.hand.length&&!F.volDiscard)){F._auto=setTimeout")
# Fix tooltip attack values after bonus (unplayed cards kept DOM; render all via refresh)
css='''
<style id="v15-tribe-style">
#v15rule[hidden]{display:none!important}
#v15rule{position:absolute;z-index:6;left:50%;top:58px;transform:translateX(-50%);max-width:92%;min-height:26px;padding:3px 12px;border:0;background:url(art/ui_menu_v6.webp) center/100% 100%;color:#ffe4ad;font:700 12px/1.15 var(--b);display:flex;align-items:center;gap:4px;white-space:nowrap}
#v15rule .v15BossChip{display:flex;gap:3px;align-items:center;border-left:1px solid #be9362;padding-left:6px}
.v15MapRule{color:#ffd78e;font:750 11px/1.1 var(--b);display:block}
.v15MapRule img{vertical-align:middle;margin-right:3px}
body:not(.land) #map.v13-map:has(.v13Dest.boss .v15MapRule){--v13-choices:clamp(149px,20vh,174px)}
body:not(.land) #map.v13-map .v13DestGrid.single .v13Dest.boss:has(.v15MapRule){width:min(100%,330px);grid-template-columns:27% 1fr;padding:7px 9px}
body:not(.land) #map.v13-map .v13Dest.boss:has(.v15MapRule) .v13DestInfo{gap:2px;overflow:visible;justify-content:center}
body:not(.land) #map.v13-map .v13Dest .v15MapRule{font:700 clamp(10px,3vw,12px)/1.12 var(--b);width:100%;flex:none;display:block;color:#ffe3a5}
body:not(.land) #map.v13-map .v13Dest .v15MapRule img{width:12px!important;height:12px!important}
#ov.v15mentorView{background:#17111cef;padding:10px}
.v15mentorPick{width:min(94vw,435px);margin:auto;display:flex;flex-direction:column;gap:10px;padding:22px 22px 26px;background:url(art/ui_menu_v6.webp) center/100% 100%;color:#fff1d4}
.v15mentorPick h2{margin:0;color:#ffdd96;font:26px/1.05 var(--t)}
.v15mentorPick p{margin:0;font:15px/1.18 var(--b)}
.v15mentor{display:grid;grid-template-columns:72px 1fr;align-items:center;gap:7px;border:0;padding:15px 20px;background:url(art/ui_intent_n.webp) center/100% 100%;text-align:left;color:#fff0cb}
.v15mentor b,.v15mentor small,.v15mentor em{display:block}
.v15mentor b{font:20px/1.1 var(--t);color:#ffd98d}
.v15mentor small{font:13px/1.15 var(--b);margin:4px 0}
.v15mentor em{font:12px/1.1 var(--b);color:#ffc36b}
.v15mentorArt{display:grid;place-items:center}
.v15mentorArt img{max-width:76px;max-height:100px;width:100%;object-fit:contain;height:auto}
#ov.handView .v15discard{min-height:40px;font:16px var(--b);padding:5px 10px}
.v15retainHint{color:#ffe2ad;font:12px/1.1 var(--b)}
#ov.handView:has(.v15discard) .reading{gap:5px}
@media(orientation:portrait) and (max-height:740px){#ov.handView:has(.v15discard) .reader{gap:4px}#ov.handView:has(.v15discard) .reading :is(.big,.btn){min-height:40px}#ov.handView:has(.v15discard) .heldCard{max-height:42vh}#ov.v15mentorView .v15mentorPick{gap:5px;padding:10px}.v15mentor{padding:10px 16px}}

#ov.v15mentorView:has(.v15select){padding:0;background:#1a1220}
.v15select{width:min(100vw,425px);max-height:100dvh;overflow:auto;background:url(art/bg_aldea_vertical_nuevo.webp) center/cover;border:0;padding:5px 8px 9px;gap:6px}
.v15mentorHeader{width:100%;height:clamp(92px,19vh,180px);object-fit:cover;object-position:top;display:block;border-radius:5px}
.v15select .v15mentor{grid-template-columns:32% 1fr;gap:8px;min-height:0;height:clamp(90px,15vh,132px);padding:5px 12px;border:4px solid #7d6654;border-radius:15px;background:linear-gradient(90deg,#18151944 15%,#332635 42%,#24212a),url(art/bg_bosque.webp) center/cover;box-shadow:inset 0 0 0 1px #b39471,0 2px #170e0d}
.v15select .v15mentor[data-mentor=forjador]{background-image:linear-gradient(90deg,#20140b33,#352129 42%,#24212a),url(art/bg_aldea.webp)}
.v15select .v15mentor[data-mentor=chaman]{background-image:linear-gradient(90deg,#42274a22,#352338 42%,#24212a),url(art/bg_volcan.webp)}
.v15select .v15mentor[aria-pressed=true]{border-color:#ffd279;box-shadow:inset 0 0 0 1px #ff8d26,0 0 7px #ed9c39a6}
.v15select .v15mentor[aria-pressed=true] b:after{content:' ✓';color:#ffcd35}
.v15select .v15mentorArt img{max-width:116px;max-height:clamp(76px,13vh,118px)}
.v15select .v15mentorText{min-width:0}
.v15select .v15mentor b{font-size:clamp(16px,4.8vw,21px);text-shadow:0 2px #1f1212}
.v15select .v15mentor small{font-size:clamp(12px,3.3vw,14px);margin:3px 0;color:#fff1cc}
.v15select .v15mentor em{font:700 12px/1.1 var(--b);color:#ffca7c}
.v15chooseNote{margin-top:2px;text-align:center;color:#ffe0a3;text-shadow:0 2px #211018;font:700 13px/1.15 var(--b)}
.v15hunt{width:100%;height:clamp(44px,8vh,67px);min-height:44px;flex:none;background:url(art/mentor_hunt.webp) center/100% 100% no-repeat;border:0;padding:0;position:relative}
.v15hunt .srTitle{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.v15select #v15back{align-self:center;min-height:36px;width:60%;font-size:15px;padding:5px}

body.land #v15rule{top:34px;left:50%}
</style>
'''
rep('</head>',css+'</head>')
path.write_text(s)
# Keep the checked-in mirrors in sync with the single-file runtime.
js=s.split('<script>')[-1].split('</script>')[0]; (root/'src/game.js').write_text(js)
styles=re.findall(r'<style[^>]*>(.*?)</style>',s,re.S); (root/'src/game.css').write_text('\n'.join(styles))
