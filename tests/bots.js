// Bots que juegan cacerías completas en jsdom (sin navegador).
// uso: node bots.js <persona> <cacerías>      personas: novato casual impaciente agresivo defensivo optimizador
// variables: T=0|1|2 aldea mejorada en ese territorio · MENTOR=rastreadora|forjador|chaman (si no, rota) · JSON=1 salida en una línea JSON
// Juegan llamando a las funciones del juego por window.__tribu (no dependen de clics ni arrastres de la mano).
const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const P=process.argv[2]||'casual',RUNS=+(process.argv[3]||3);
const MENTORS=['rastreadora','forjador','chaman'];
const errs=[],viol={};const V=(k)=>viol[k]=(viol[k]||0)+1;
const dom=new JSDOM(html,{url:'https://x.test/?intro=0',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){
  const ctx=new Proxy({},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
  w.HTMLCanvasElement.prototype.getContext=()=>ctx;
  const st=w.setTimeout.bind(w);w.setTimeout=(f,ms,...a)=>st(f,Math.max(0,(ms||0)/12),...a);
  w.innerWidth=390;w.innerHeight=844;
  w.matchMedia=q=>({matches:/portrait|max-width|coarse/.test(q),addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
  w.HTMLMediaElement.prototype.play=function(){return Promise.resolve()};w.HTMLMediaElement.prototype.pause=function(){};w.HTMLMediaElement.prototype.load=function(){};
  w.localStorage.setItem('tribu_intro_seen','1');
  w.__tribuStats=[];
  w.addEventListener('error',e=>errs.push(e.message));
  if(process.env.T)w.localStorage.setItem('tribu_fuego_v1',JSON.stringify({un:3,terr:+process.env.T,lv:{hoguera:4,muro:2,taller:2,totem:1,despensa:2,choza:1},uxVillageIntro:true,runs:3}));
}});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const click=el=>el&&el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const R=n=>Math.floor(Math.random()*n);
const T=()=>w.__tribu;
const typeOf=c=>{const t=T().CARDS[c.id].t;return t==='pow'?'skl':t};
// Daño estimado de una carta de ataque, con Furia, Racha y armas.
function dmgOf(c){const t=T(),d=t.CARDS[c.id];if(d.t!=='atk')return 0;const v=t.cardValues(c),b=t.attackBase(c,v),h=t.attackHits(c,v);return t.dmgOut(b,c.id)*h}
function playable(){const t=T(),F=t.F;return F.hand.map((c,i)=>({c,i,cost:t.costOf(c),t:typeOf(c),dmg:dmgOf(c),id:c.id})).filter(x=>x.cost<=F.energy)}
const incoming=()=>{const f=T().forecast();return f?Math.max(0,f.dmg-T().F.block):0};
const S={
 novato:p=>p[0],
 casual:p=>p[R(p.length)],
 impaciente:(p,n)=>n>=2?null:p[0],
 agresivo:p=>p.filter(x=>x.t==='atk').sort((a,b)=>b.dmg-a.dmg)[0]||p.find(x=>x.id!=='maldicion')||p[0],
 defensivo:p=>(incoming()>0?p.find(x=>x.t==='def'):null)||p.filter(x=>x.t==='atk').sort((a,b)=>b.dmg-a.dmg)[0]||p[0],
 optimizador:p=>{
  const t=T(),F=t.F,f=t.foe(),hp=t.run.hp,max=t.run.max;
  const lethal=p.filter(x=>x.t==='atk'&&x.dmg>=f.hp+(x.id==='lanza'?0:f.block)).sort((a,b)=>a.cost-b.cost)[0];if(lethal)return lethal;
  if(F.psn>=3){const h=p.find(x=>x.id==='hierbas');if(h)return h}
  const buf=p.find(x=>['grito','rugido','rugido_cazador','pintura','totem','afilar','tambor','cardo','danza','ojo'].includes(x.id)&&(x.cost===0||F.turn<=2));if(buf)return buf;
  const burnC=p.find(x=>['incendio','avivar','brasa','lanza_ignea','antorcha'].includes(x.id)&&f.hp>12&&!f.burn);if(burnC&&t.run.mentor==='chaman')return burnC;
  const inc=incoming();
  if(inc>=Math.min(12,hp*.35)){const df=p.filter(x=>x.t==='def').sort((a,b)=>b.cost-a.cost)[0];if(df)return df}
  if(hp<max*.45){const h=p.find(x=>['asado','hierbas'].includes(x.id));if(h)return h}
  const last=F.lastT;const atk=p.filter(x=>x.t==='atk').sort((a,b)=>(b.dmg+(b.t!==last?2:0))/(b.cost||.6)-(a.dmg+(a.t!==last?2:0))/(a.cost||.6));
  const alt=last==='atk'?p.find(x=>x.t!=='atk'&&x.id!=='maldicion'&&(x.t==='def'||x.cost===0)):null;
  if(alt&&atk.length&&F.energy>alt.cost)return alt;
  return atk[0]||p.find(x=>x.t==='def')||p.find(x=>x.id!=='maldicion')||p[0];
 }
}[P];
if(!S){console.error('Persona desconocida: '+P);process.exit(2)}
const path={optimizador:['el','fight','camp','boss','treasure','cave'],agresivo:['el','fight','boss'],defensivo:['camp','treasure','fight','boss'],novato:null,casual:null,impaciente:['fight','boss']}[P];
function pickNode(nodes){if(!path)return nodes[R(nodes.length)];const hp=T().run.hp/T().run.max;
  const pref=hp<.45&&P==='optimizador'?['camp','treasure','cave','fight','el','boss']:path;
  for(const k of pref){const n=nodes.find(x=>x.classList.contains(k));if(n)return n}return nodes[R(nodes.length)]}
let runIdx=0;
async function overlay(ov){
  const q=s=>ov.querySelector(s);
  if(q('[data-mentor]')){const m=process.env.MENTOR||MENTORS[runIdx%3];click(q(`[data-mentor="${m}"]`));await sleep(2);click(q('#v15start'));return}
  if(q('#uxIntroOk'))return click(q('#uxIntroOk'));
  if(q('[data-init]'))return click(q('[data-init]'));
  if(q('#home'))return 'home';
  const rc=[...ov.querySelectorAll('.rewardCards [data-i]')];
  if(rc.length){click(rc[R(rc.length)]);await sleep(2);const a=q('#applyCard');if(a&&!a.disabled)return click(a);return click(q('#ovx'))}
  if(q('#eqn'))return click(q('#eqn'));
  if(q('#kp'))return click(q('#kp'));
  const hs=[...ov.querySelectorAll('.sceneHotspot:not([disabled])')];
  if(hs.length){let pickH=hs[0];const hp=T().run.hp/T().run.max;
    if(q('#c1')){pickH=hp<.7&&q('#c1:not([disabled])')?q('#c1'):q('#c2:not([disabled])')||q('#c3')}else pickH=hs[R(hs.length)];
    click(pickH);await sleep(2);click(pickH);return}
  if(/Afilar una carta|Quemar una carta/.test(ov.textContent)&&q('.grid [data-i]')){const g=[...ov.querySelectorAll('.grid [data-i]')];return click(g[R(g.length)])}
  if(q('#applyCard'))return click(q('#applyCard'));
  for(const id of ['#v18newOk','#campDone','#ok','#sceneConfirm','#resume','#backTactics','#returnHand','#ovx'])if(q(id))return click(q(id));
  const b=q('button:not([disabled])');if(b){V('overlay_generico');return click(b)}
}
(async()=>{await sleep(400);
 click(d.querySelector('#title [data-m="vill"]'));await sleep(20);
 if(d.querySelectorAll('#scene [data-b]').length!==6)V('aldea_edificios_'+d.querySelectorAll('#scene [data-b]').length);
 const out=[];let stuck=0;
 for(let r=0;r<RUNS;r++){runIdx=r;
  for(let k=0;k<20&&$('ov').classList.contains('on');k++){await overlay($('ov'));await sleep(4)}
  if(['optimizador'].includes(P)){for(const b of ['hoguera','muro','taller','despensa','totem','choza'])for(let k=0;k<2;k++){click(d.querySelector(`[data-b="${b}"]`));await sleep(1);const u=$('upg');if(u&&!u.disabled){click(u);await sleep(1)}}}
  if(process.env.T){const tb=d.querySelector(`[data-t="${process.env.T}"]`);tb&&!tb.disabled&&click(tb)}
  click($('go'));await sleep(5);
  // V18: el mentor se elige en la aldea (Salir de cacería → mentor → Salir de cacería).
  if($('village').classList.contains('v18-prep')){const m=process.env.MENTOR||MENTORS[runIdx%3];click(d.querySelector(`#scene [data-mentor="${m}"]`));await sleep(2);click($('go'));await sleep(5)}
  let res='',plays=0,lastTurn=-1,idle=0;
  for(let g=0;g<20000;g++){const ov=$('ov');
   if(ov.classList.contains('on')){const a=await overlay(ov);if(a==='home'){res=(/celebra|completada/i.test(ov.textContent)?'G':'P')+(T().run?T().run.step:'');click(ov.querySelector('#home'));break}await sleep(3);continue}
   if($('map').classList.contains('on')){const n=[...$('mapw').querySelectorAll('[data-n]:not([disabled])')];if(!n.length){V('mapa_sin_nodos');await sleep(10);continue}click(pickNode(n));await sleep(40);continue}
   if($('fight').classList.contains('on')){
     const t=T(),F=t.F;
     if(!F||t.busy||F.enemyTurn){await sleep(4);continue}
     if(!$('foe').querySelector('img.spr'))V('rival_sin_imagen');if(!$('pl').querySelector('.hero img'))V('heroe_sin_imagen');
     if(F.turn!==lastTurn){lastTurn=F.turn;plays=0}
     if(t.run.hp<t.run.max*.35&&t.S.jerky&&!$('eat').disabled){click($('eat'));await sleep(3)}
     const p=playable();
     const ch=p.length?S(p,plays):null;
     if(ch){plays++;await t.play(ch.i);idle=0;await sleep(2);continue}
     click($('endt'));await sleep(8);if(++idle>400){V('pelea_atascada');break}
     continue}
   if(!T().run){break}
   await sleep(10)}
  if(!res)stuck++;
  out.push(res||'?');
 }
 // Métricas
 const st=w.__tribuStats,fights=st.filter(x=>x.k==='fight'),turns=st.filter(x=>x.k==='turn');
 const by=k=>fights.filter(x=>x.type===k),wins=a=>a.filter(x=>x.won);
 const avg=a=>a.length?+(a.reduce((s,x)=>s+x.turns,0)/a.length).toFixed(2):null;
 const norm=by('fight'),elite=by('el'),boss=by('boss');
 const over=turns.filter(x=>x.took>x.ann);
 const M={persona:P,runs:RUNS,results:out,runWins:out.filter(x=>x[0]==='G').length,
  normal:{n:norm.length,won:wins(norm).length,t1:wins(norm).filter(x=>x.turns===1).length,avgTurns:avg(wins(norm))},
  normal1:{n:norm.filter(x=>x.t===0).length,won:wins(norm.filter(x=>x.t===0)).length,t1:wins(norm.filter(x=>x.t===0)).filter(x=>x.turns===1).length,avgTurns:avg(wins(norm.filter(x=>x.t===0)))},
  elite:{n:elite.length,won:wins(elite).length,avgTurns:avg(wins(elite))},
  boss:{n:boss.length,won:wins(boss).length,avgTurns:avg(wins(boss))},
  enemyTurns:turns.length,overForecast:over.length,overMax:over.reduce((m,x)=>Math.max(m,x.took-x.ann),0),
  stuck,problems:viol,errors:errs.slice(0,3)};
 if(process.env.DUMP)fs.appendFileSync(process.env.DUMP,JSON.stringify({persona:P,stats:st})+'\n');
 if(process.env.JSON){console.log(JSON.stringify(M));process.exit(0)}
 const pct=(a,b)=>b?Math.round(a/b*100)+'%':'-';
 console.log(P.padEnd(12),out.join(' '),'| normales',M.normal.won+'/'+M.normal.n,'turno1',pct(M.normal.t1,M.normal.won),'turnos',M.normal.avgTurns,
  '| élite',M.elite.won+'/'+M.elite.n,'t',M.elite.avgTurns,'| jefe',M.boss.won+'/'+M.boss.n,'| daño>anuncio',M.overForecast+'/'+M.enemyTurns,
  '| problemas',JSON.stringify(viol),'| errores',errs.slice(0,2).join(';'));
 process.exit(errs.length||stuck?1:0)})();
