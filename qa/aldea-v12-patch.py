from pathlib import Path
from PIL import Image
base=Path(__file__).resolve().parents[1]; target=base/'index.html'; source=base.parent/'visual-v11/index.html'
s=source.read_text()
s=s.replace('<meta name="tribu-build" content="v11">','<meta name="tribu-build" content="v12-aldea">',1)
s=s.replace('<section class="scr" id="village">','<section class="scr v12-village" id="village">',1)
s=s.replace('<div class="top"><h1>Tribu de Fuego</h1><div class="res" id="vres"></div>','<div class="top"><h1 aria-label="Aldea">Aldea</h1><div class="res" id="vres" aria-label="Recursos de la tribu"></div>',1)
# All layout styling scoped to village, untouched combat, routes and other screens.
css=r'''
/* ========== V12 ALDEA: la referencia aprobada, recortada en piezas reales ========== */
#village.v12-village{background:#160f1c;color:#ffe5b2;isolation:isolate;--out:-1px -1px 0 #422117,1px -1px 0 #422117,-1px 1px 0 #422117,1px 2px 0 #422117}
#village.v12-village #vland{display:none}
#village.v12-village .top{position:absolute;inset:0 0 auto;height:7.65%;padding:0;display:block;background:url(art/v12/header_bg.webp) center/100% 100%;z-index:5}
#village.v12-village .top::before{display:none}
#village.v12-village .top h1{position:absolute;left:1.14%;top:11.7%;width:29.46%;height:90.51%;background:url(art/v12/header_title.webp) center/100% 100% no-repeat;font-size:0;text-shadow:none;color:transparent}
#village.v12-village .top #vres{position:absolute;left:30.94%;top:26.99%;width:54.27%;height:64.23%;padding:0 4.8%;background:url(art/v12/head_res.webp) center/100% 100% no-repeat;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;container-type:inline-size}
#village.v12-village #vres span{gap:3%;justify-content:center;font:400 clamp(11px,13cqw,26px)/1 var(--t);letter-spacing:-.25px;color:#ffeabd;text-shadow:0 2px #1b0e11,1px 0px #1b0e11,-1px 0px #1b0e11;white-space:nowrap}
#village.v12-village #vres span img{width:43%;height:auto;max-height:78%;object-fit:contain;image-rendering:auto}
#village.v12-village .top .r{position:absolute;left:85.32%;top:8.76%;width:14%;height:89.78%;display:block}
#village.v12-village #settings{width:100%;height:100%;background:url(art/v12/settings.webp) center/100% 100% no-repeat;border:0}
#village.v12-village #scene{position:absolute;inset:7.6% 0 auto;height:43.2%;width:100%;overflow:hidden;isolation:isolate;container-type:inline-size;background:url(art/v12/scene.webp) center/100% 100% no-repeat}
#village.v12-village .v12-building,#village.v12-village .v12-hero{position:absolute;padding:0;border:0;background:none;overflow:visible;display:block;z-index:1}
#village.v12-village .v12-building .v12-art,#village.v12-village .v12-hero img{width:100%;height:100%;display:block;object-fit:fill}
#village.v12-village .v12-building .v12-tag{position:absolute;display:grid;place-items:center;z-index:2;white-space:nowrap;color:#f6d19a;font:400 clamp(9px,2.56cqw,24px)/1 var(--t);background:url(art/v12/level_idle.webp) center/100% 100% no-repeat;text-shadow:0 1.5px #211012;letter-spacing:0}
#village.v12-village .v12-building.sel .v12-tag{background-image:url(art/v12/level_selected.webp);color:#ffcf57;filter:drop-shadow(0 0 2px #f28023)}
#village.v12-village .v12-building:focus-visible{outline:0}
#village.v12-village .v12-building:focus-visible .v12-tag{outline:2px solid #ffdc72;outline-offset:1px}
#village.v12-village .v12-building .v12-up{position:absolute;right:5%;top:7%;z-index:3;border:2px solid #78400e;color:#b9ff77;font:400 clamp(11px,3.2cqw,24px)/1.2 var(--t);background:#3b251d;border-radius:8px;padding:1px 4px;text-shadow:0 1px #232914}
#village.v12-village .v12-building.pop2{animation:v12Pulse .33s ease-out}
@keyframes v12Pulse{50%{filter:brightness(1.25)}}
#village.v12-village #vpanel{position:absolute;inset:50.45% 0 0;overflow:visible;width:auto;max-height:none;display:grid;grid-template-rows:44% 17.7% 18% 15.4%;gap:.65%;padding:0 .8% 2.35%;background:#160f1c url(art/v12/foot.webp) bottom center/100% 6.1% no-repeat;z-index:4}
#village.v12-village #binfo{position:relative;display:grid;grid-template-rows:25% 21% 29% 25%;gap:0;align-content:stretch;min-height:0;margin:0;overflow:hidden;border:1px solid transparent;border-image:url(art/v12/panel_frame.webp) 40 56 44 56/10% 6.57% 11.35% 6.57% stretch;background:#50261d url(art/v12/panel_wood.webp) center/100% 100% no-repeat;padding:3.7% 7% 4.1%;color:#ffe2a9;container-type:inline-size;box-shadow:none}
#village.v12-village #binfo *{min-width:0}
#village.v12-village .v12-panel-title{display:flex;align-items:center;gap:2%; min-width:0}
#village.v12-village .v12-panel-title .v12-symbol{width:9%;height:91%;object-fit:contain;flex:0 0 9%;filter:drop-shadow(0 2px 0 #422316);image-rendering:auto}
#village.v12-village .v12-panel-title h3{font:400 clamp(16px,6.25cqw,42px)/.98 var(--t);color:#ffe3a3;text-shadow:1px 1px #4f2418,0 2px #442318;letter-spacing:0;white-space:normal;flex:1;overflow-wrap:anywhere}
#village.v12-village .v12-panel-title.long h3{font-size:clamp(13px,4.8cqw,32px)}
#village.v12-village .v12-level{font:400 clamp(10px,3.4cqw,20px)/1 var(--t);height:65%;padding:0 3.3%;background:url(art/v12/level_idle.webp) center/100% 100% no-repeat;display:grid;place-items:center;color:#ffe5b0;text-shadow:1px 1px #482a1c;white-space:nowrap}
#village.v12-village #binfo .pips{display:grid;grid-template-columns:repeat(var(--pips),1fr);width:27%;gap:3%;margin:0;align-items:center}
#village.v12-village #binfo .pips i{width:auto;height:clamp(5px,1.9cqw,15px);border-radius:3px;background:#776052;box-shadow:inset 0 1px #9d8170,inset 0 -2px #4c3026,0 1px #381b14}
#village.v12-village #binfo .pips i.on{background:linear-gradient(#ffd85c,#ef8616);box-shadow:inset 0 1px #fff0a1,inset 0 -2px #a95213,0 1px #421c14}
#village.v12-village .v12-effect{height:100%;min-height:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:1% 1.2%;color:#ffe2a9;background:#331a16aa;border:2px solid #6d3c2ad9;border-radius:8px;line-height:1.02;font:400 clamp(11px,4.6cqw,29px)/1.05 var(--t);text-shadow:0 1.5px #392112;overflow:hidden}
#village.v12-village .v12-effect strong{color:#8cdb52;font-weight:400}
#village.v12-village .v12-effect .v12-sep{color:#ffe3a3;margin-inline:.5em}
#village.v12-village .v12-effect.long{font:600 clamp(10px,3.65cqw,22px)/1.08 var(--b);text-shadow:none}
#village.v12-village .v12-effect.long span{display:block}
#village.v12-village .v12-cost{display:flex;justify-content:space-between;align-items:center;gap:1%;padding-block:1.8%;min-height:0}
#village.v12-village .v12-prices{display:flex;flex:1;justify-content:center;align-items:center;background:#331a16aa;border:1px solid #704231;border-radius:9px;height:86%;gap:4%;padding:0 2%}
#village.v12-village .v12-prices span{display:flex;align-items:center;gap:2px;color:#e6d78b;font:400 clamp(12px,5.25cqw,32px)/1 var(--t);text-shadow:1px 2px #3a1815;white-space:nowrap}
#village.v12-village .v12-prices span.no{color:#f06c57}
#village.v12-village .v12-prices span img{width:clamp(18px,8cqw,45px);height:auto;max-width:50%;object-fit:contain}
#village.v12-village .v12-prices.many span{font-size:clamp(10px,4cqw,23px)}
#village.v12-village .v12-prices.many span img{width:clamp(13px,6cqw,34px)}
#village.v12-village #upg{margin:0;width:44%;height:98%;min-height:0;flex:none;border:0;background:url(art/ui_gold_n.webp) center/100% 100% no-repeat;border-image:none;padding:0 5%;font:400 clamp(12px,4.9cqw,30px)/1 var(--t);color:#ffeab3;text-shadow:1px 2px #4c250e}
#village.v12-village #upg:disabled{background-image:url(art/v12/upgrade_gray.webp);color:#a49181;text-shadow:0 2px #34271e;filter:none}
#village.v12-village .v12-note{margin-top:1%;padding:0 3%;height:77%;align-self:center;display:flex;align-items:center;justify-content:center;gap:1%;font:600 clamp(10px,3.55cqw,21px)/1.1 var(--b);color:#ffe6af;text-align:center;background:#331a16aa;border:1px solid #714331;border-radius:7px;overflow:hidden;text-wrap:balance}
#village.v12-village .v12-note .v12-lock{font-family:system-ui,sans-serif;font-size:.95em;flex:none;filter:grayscale(1) sepia(.35)}
#village.v12-village #terrs{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;gap:.5%;padding:0 2.4%;margin:0;min-height:0}
#village.v12-village #terrs button[data-t]{position:relative;width:100%;height:100%;padding:0;min-height:0;min-width:0;border:0;border-radius:0;background-size:100% 100%;background-position:center;background-repeat:no-repeat;box-shadow:none;filter:none;text-align:center}
#village.v12-village #terrs button[data-t="0"]{background-image:url(art/v12/world_b.webp)}
#village.v12-village #terrs button[data-t="1"]:disabled{background-image:url(art/v12/world_t.webp)}
#village.v12-village #terrs button[data-t="2"]:disabled{background-image:url(art/v12/world_v.webp)}
#village.v12-village #terrs button[data-t] .v12-worldlabel{position:absolute;bottom:5%;left:4%;right:4%;font:400 clamp(10px,3.45vw,22px)/1 var(--t);color:#ffe6ad;text-shadow:0 2px #1b0f19;z-index:1}
#village.v12-village #terrs button[data-t="0"] .v12-worldlabel,#village.v12-village #terrs button:disabled .v12-worldlabel{font-size:0;color:transparent;text-shadow:none}
#village.v12-village #terrs button[data-t]:not(:disabled):not(.on){filter:saturate(.72) brightness(.89)}
#village.v12-village #terrs button[data-t="1"]:not(:disabled),#village.v12-village #terrs button[data-t="2"]:not(:disabled){border:2px solid #927969;border-radius:clamp(8px,2vw,18px);background-size:cover;overflow:hidden}
#village.v12-village #terrs button[data-t="1"]:not(:disabled){background-image:linear-gradient(transparent 40%,#130f1edb),url(art/bg_tundra_horizontal_nuevo.webp)}
#village.v12-village #terrs button[data-t="2"]:not(:disabled){background-image:linear-gradient(transparent 40%,#130f1edb),url(art/bg_volcan_horizontal_nuevo.webp)}
#village.v12-village #terrs button.on[data-t="1"],#village.v12-village #terrs button.on[data-t="2"]{border:3px solid #ffce42}
#village.v12-village #terrs #asc{position:absolute;right:2.8%;top:-7%;height:30%;min-height:19px;max-width:47%;font:600 clamp(9px,2.1vw,13px)/1 var(--b);z-index:3;background:#432219;color:#ffd693;border:1px solid #e7ad4a;padding:2px 4px}
#village.v12-village .go{padding:0 3.45%;display:block;min-height:0;position:static;margin:0}
#village.v12-village #go{display:block;width:100%;height:100%;min-height:0;position:static;margin:0;padding:0;border:0;border-image:none;background:url(art/v12/hunt.webp) center/100% 100% no-repeat;font-size:0;color:transparent;text-shadow:none}
#village.v12-village .vnav{position:static;display:grid;grid-template-columns:1.04fr 1fr 1.03fr;gap:.55%;padding:0 2%;margin:0;min-height:0}
#village.v12-village .vnav button{width:100%;height:100%;min-height:0;padding:0;border:0;border-image:none;font-size:0;color:transparent;text-shadow:none;background-size:100% 100%;background-position:center;background-repeat:no-repeat}
#village.v12-village #eqb{background-image:url(art/v12/nav_eq.webp)}
#village.v12-village #trb{background-image:url(art/v12/nav_tree.webp)}
#village.v12-village #matb{background-image:url(art/v12/nav_mat.webp)}
#village.v12-village #vstats{position:absolute;display:flex;left:7%;right:7%;bottom:.2%;height:3.2%;justify-content:space-between;align-items:center;gap:2px;margin:0;padding:0;border:0;background:none;font:600 clamp(8px,2vw,13px)/1 var(--b);color:#f6dcb1;text-shadow:1px 1px #1a0e12;z-index:1;pointer-events:none;white-space:nowrap}
#village.v12-village #vstats span{white-space:nowrap}
#village.v12-village button:not(:disabled):active{filter:brightness(1.13)}
body.land #village.v12-village .top{right:auto;width:54%;height:15%}
body.land #village.v12-village #scene{inset:14.8% auto 0 0;width:54%;height:85.2%}
body.land #village.v12-village #vpanel{inset:0 0 0 54%;background-size:100% 5.2%;grid-template-rows:45% 18% 17% 14%;gap:.9%;padding:1.2% .7% 0}
body.land #village.v12-village #binfo{padding:4% 7%}
body.land #village.v12-village #terrs button[data-t] .v12-worldlabel{font-size:clamp(10px,1.45vw,17px)}
body.land #village.v12-village #vstats{font-size:clamp(7px,1.1vw,12px)}
@media (orientation:landscape) and (max-height:400px){
body.land #village.v12-village #binfo{padding:3% 6%;grid-template-rows:24% 20% 31% 25%}
body.land #village.v12-village .v12-panel-title h3{font-size:clamp(13px,5.3cqw,30px)}
body.land #village.v12-village .v12-effect.long{font-size:clamp(9px,3.1cqw,17px)}
body.land #village.v12-village .v12-note{font-size:clamp(9px,3.3cqw,19px)}
}
@media (max-width:360px){#village.v12-village .v12-panel-title h3{font-size:clamp(12px,5.5cqw,25px)}#village.v12-village .v12-note{font-size:clamp(8px,3.4cqw,18px)}}
'''
css+=r'''
@font-face{font-family:V12Nunito;src:url(art/v12/nunito-bold.ttf) format("truetype");font-weight:700;font-style:normal;font-display:swap}
#village.v12-village{--t:"Lilita One",V12Nunito,"Arial Black",sans-serif;--b:"Fredoka",V12Nunito,sans-serif}
#village.v12-village .top h1{font-size:0!important;color:transparent!important;text-indent:-9999px;overflow:hidden;text-shadow:none!important}
#village.v12-village #vres span{font-family:var(--t);font-size:clamp(10px,10.8cqw,23px);font-weight:700}
#village.v12-village .v12-tag,#village.v12-village .v12-panel-title h3,#village.v12-village .v12-level,#village.v12-village .v12-effect,#village.v12-village .v12-prices span,#village.v12-village #upg{font-weight:700}
#village.v12-village .v12-effect strong{font-weight:700}
#village.v12-village .v12-building .v12-art,#village.v12-village .v12-hero img{position:absolute;inset:-.6px;width:calc(100% + 1.2px);height:calc(100% + 1.2px)}
body:not(.land) #village.v12-village #vpanel{inset:50.45% 0 0 0;width:100%;height:auto;grid-template-columns:minmax(0,1fr);justify-items:stretch;justify-content:stretch;align-content:stretch;gap:.65%;padding:0 .8% 2.35%}
body.land #village.v12-village #vpanel{grid-template-columns:minmax(0,1fr);justify-items:stretch;justify-content:stretch;align-content:stretch}
#village.v12-village #vpanel>*{max-width:100%}
#village.v12-village #vpanel #vstats span:last-child{display:inline}
#village.v12-village .v12-panel-title{gap:1.5%}
#village.v12-village .v12-panel-title h3{flex:1 1 40%}
#village.v12-village .v12-level{flex:0 0 20%;padding:0 1%;font-size:clamp(10px,3.35cqw,20px)}
#village.v12-village #binfo .pips{flex:0 0 26%;width:26%}

#village.v12-village .v12-level{background-image:url(art/v12/panel_level.webp);font-size:clamp(11px,3.8cqw,21px)}
#village.v12-village .v12-panel-title h3{font-size:clamp(17px,7.15cqw,45px);letter-spacing:-.15px;-webkit-text-stroke:.2px currentColor}
#village.v12-village .v12-panel-title.long h3{font-size:clamp(13px,4.85cqw,32px);letter-spacing:-.1px}
#village.v12-village .v12-effect:not(.long){font-size:clamp(12px,5.25cqw,31px)}
#village.v12-village .v12-note{font-size:clamp(10px,3.9cqw,22px)}
#village.v12-village .v12-prices span{font-size:clamp(13px,6cqw,34px)}
#village.v12-village .v12-prices span img{width:clamp(20px,9.7cqw,48px)}
#village.v12-village .v12-prices.many span{font-size:clamp(10px,4.1cqw,23px)}
#village.v12-village .v12-prices.many span img{width:clamp(13px,6.3cqw,34px)}
#village.v12-village #upg{font-size:clamp(14px,5.5cqw,32px);height:100%}
#village.v12-village .v12-cost{padding-block:0}
#village.v12-village .v12-building .v12-up{font-size:0!important;color:transparent;right:6%;top:7%;width:13%;height:15%;background:url(art/i_up.webp) center/contain no-repeat;border:0;border-radius:0;filter:drop-shadow(0 1px 2px #1c1317)}
#village.v12-village #vres span[data-digits="3"]{font-size:clamp(9px,8.8cqw,18px)}
#village.v12-village #vres span[data-digits="4"]{font-size:clamp(8px,7.5cqw,16px)}
@media(orientation:landscape) and (max-height:400px){
 body.land #village.v12-village .v12-panel-title h3{font-size:clamp(14px,5.6cqw,32px)}
 body.land #village.v12-village .v12-panel-title.long h3{font-size:clamp(12px,4.4cqw,30px)}
 body.land #village.v12-village .v12-prices span{font-size:clamp(12px,5.15cqw,24px)}
 body.land #village.v12-village .v12-effect:not(.long){font-size:clamp(11px,4.8cqw,24px)}
}
'''
s=s.replace('</style>',css+'\n</style>',1)
a=s.index('function drawVillage(){');b=s.index("\n$('scene').addEventListener",a)
js=r'''
const V12_TILES={choza:[14,381,343,606],totem:[356,337,552,568],taller:[583,395,879,611],muro:[10,607,266,817],hoguera:[295,575,495,783],hero:[495,575,598,768],despensa:[600,616,879,827]};
const V12_TAG={choza:[132,383,220,435],totem:[408,339,497,391],taller:[675,399,764,450],muro:[116,607,208,661],hoguera:[375,727,477,779],despensa:[704,616,794,669]};
const v12rect=(r,base=[0,136,879,908])=>{let [x,y,x2,y2]=r,[X,Y,X2,Y2]=base;const W=X2-X,H=Y2-Y;return 'left:'+(100*(x-X)/W)+'%;top:'+(100*(y-Y)/H)+'%;width:'+(100*(x2-x)/W)+'%;height:'+(100*(y2-y)/H)+'%';};
function drawVillage(){
 document.body.classList.toggle('land',isLand());
 $('vres').innerHTML=RES.map(([k,i,n])=>'<span data-digits="'+Math.min(4,String(S.res[k]||0).length)+'" aria-label="'+(S.res[k]||0)+' '+n+'"><img alt="" src="art/v12/icon_'+i+'.webp">'+(S.res[k]||0)+'</span>').join('');
 const sc=$('scene');
 sc.innerHTML=BLD.map(b=>{
  const l=S.lv[b.id],r=V12_TILES[b.id],on=S.sel===b.id,upgrade=l<b.max&&!villageGate(l+1)&&canPay(b.cost(l+1));
  return '<button class="v12-building '+(on?'sel':'')+'" style="'+v12rect(r)+'" data-b="'+b.id+'" data-level="'+l+'" aria-label="'+b.n+' nivel '+l+'" aria-pressed="'+on+'"><img class="v12-art" alt="" draggable="false" src="art/v12/scene_'+b.id+'.webp"><span class="v12-tag" style="'+v12rect(V12_TAG[b.id],r)+'">Nv '+l+'</span>'+(upgrade?'<span class="v12-up" aria-label="Mejora disponible">↑</span>':'')+'</button>';
 }).join('')+'<div class="v12-hero" aria-label="Tu personaje" style="'+v12rect(V12_TILES.hero)+'"><img alt="" src="art/v12/scene_hero.webp"></div>';
 const b=BLD.find(x=>x.id===S.sel)||BLD[0],l=S.lv[b.id],mx=l>=b.max,cost=mx?{}:b.cost(l+1),lock=mx?'':villageGate(l+1);
 Object.keys(cost).forEach(k=>{if(!cost[k])delete cost[k]});
 const icoPath=b.id==='hoguera'?'art/v12/flame.webp':'art/'+b.s+'.webp';
 const h=b.id==='hoguera';
 const effect=h?'Vida máxima&nbsp; '+(40+8*l)+(mx?'':'<span class="v12-sep">➜</span><strong>'+(40+8*(l+1))+'</strong>'):(mx?b.fx(l):((l?'<span>'+b.fx(l)+'</span>':'')+'<span>'+(l?'Siguiente · ':'')+b.fx(l+1)+'</span>'));
 const note=mx?'Nivel máximo · efecto permanente':lock?lock:uxMissing(cost)?'Te falta: '+uxMissing(cost):'¡Mejora disponible!';
 $('binfo').innerHTML='<div class="v12-panel-title '+(b.n.length>11?'long':'')+'"><img class="v12-symbol" alt="" src="'+icoPath+'"><h3>'+b.n+'</h3><div class="v12-level">Nivel '+l+'</div><div class="pips" style="--pips:'+b.max+'">'+Array.from({length:b.max},(_,i)=>'<i class="'+(i<l?'on':'')+'"></i>').join('')+'</div></div><div class="v12-effect '+(h?'':'long')+'">'+effect+'</div><div class="v12-cost"><div class="v12-prices '+(Object.keys(cost).length>=3?'many':'')+'">'+(mx?'Completado':resLine(cost,k=>S.res[k]<cost[k]?'no':''))+'</div><button class="btn cy" id="upg" '+(!mx&&canPay(cost)&&!lock?'':'disabled')+'>'+(mx?'Máximo':l?'Mejorar':'Construir')+'</button></div><div class="v12-note">'+(lock?'<span class="v12-lock" aria-hidden="true">🔒</span>':'')+note+'</div>';
 $('terrs').innerHTML=TERR.map((t,i)=>'<button data-t="'+i+'" class="'+(S.terr===i?'on':'')+'" '+(i<S.un?'':'disabled')+' aria-label="'+t.n+(i<S.un?'':' · Bloqueado')+'" aria-pressed="'+(S.terr===i)+'"><span class="v12-worldlabel">'+t.n+'</span></button>').join('')+(S.ascMax&&S.terr===2?'<button id="asc" class="on red">Luna de sangre '+S.asc+'</button>':'');
 $('vstats').innerHTML='<span>Vida <b>'+maxHp()+'</b></span><span>Energía <b>'+(S.lv.totem>=3&&S.un>=3?'3–4':'3')+'</b></span><span>Mano <b>'+(S.lv.totem>=2?5:4)+'</b></span><span>Carne seca <b>'+S.jerky+'</b></span><span>Victorias <b>'+S.wins+'</b></span>';
}
'''
s=s[:a]+js+s[b:]
# Ensure maxed buildings still show stable info without errors.
target.write_text(s)
im=Image.open(base.parents[1]/'generated_images/exec-fd8ac67d-5260-4b56-83a1-61ca1db1e28c.png').convert('RGBA')
crop=im.crop((498,1087,807,1188));crop.paste(im.crop((552,1109,563,1155)).resize((207,46),Image.Resampling.NEAREST),(54,24));crop.save(base/'art/v12/upgrade_gray.webp',lossless=True)
plate=im.crop((435,944,585,1009));plate.paste(im.crop((453,963,459,990)).resize((114,27),Image.Resampling.NEAREST),(19,19));plate.save(base/'art/v12/panel_level.webp',lossless=True)
