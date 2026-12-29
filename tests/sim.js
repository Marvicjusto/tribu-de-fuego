// Simulador rápido de cacerías: el juego REAL (index.html) en jsdom, sin esperas.
// Todos los temporizadores del juego (setTimeout, wait, requestAnimationFrame) se ejecutan al instante,
// sin canvas, sin audio y con "movimiento reducido", así que las reglas son exactamente las del juego
// (no hay una copia de las reglas que se pueda desincronizar). El bot no duerme: espera a que el juego
// quede quieto (sin temporizadores pendientes y sin busy) y juega.
//
// uso:  node sim.js [opciones]          (o: npm run sim -- [opciones])
//   --runs N          cacerías por combinación (por defecto 100)
//   --personas a,b    bots: optimizador, casual, novato, agresivo, defensivo, impaciente (por defecto optimizador,casual)
//   --mentors a,b     rastreadora, forjador, chaman (por defecto los 3)
//   --profile p,q     fresh (sin aldea, Bosque) · aldea (aldea mejorada como bots.js T) · veterano (aldea + equipo)
//   --T n             territorio 0 bosque, 1 tundra, 2 volcán (por defecto 0; con fresh siempre 0)
//   --jobs N          procesos en paralelo (por defecto 2, máximo 4)
//   --seed N          semilla (misma semilla = mismas cacerías)
//   --chunk N         cacerías por proceso (por defecto 50)
//   --json archivo    guarda todos los datos crudos (una línea JSON por pelea/cacería)
//   --bal '{...}'     prueba números sin tocar el juego: {"eliteE":2,"FOES.jefe.hp":90,"EC.zarp.a":8}
//   --from archivo    vuelve a sacar las tablas de un --json anterior
//   --curve           tabla por paso de la cacería (curva de dificultad)
//   --foes            tabla por rival
// ejemplo: node sim.js --runs 200 --profile fresh --personas optimizador,casual
//          node sim.js --runs 200 --profile aldea --T 2 --curve
const path=require('path'),fs=require('fs');
const ARGS=(()=>{const a=process.argv.slice(2),o={};for(let i=0;i<a.length;i++){if(a[i].startsWith('--')){const k=a[i].slice(2),v=a[i+1]&&!a[i+1].startsWith('--')?a[++i]:'1';o[k]=v}}return o})();

/* ================= trabajador: juega cacerías ================= */
async function makeGame({seed=1,profile:prof='fresh',T:terr=0}={}){
 // Sin CSS real: jsdom crea un CSSStyleDeclaration completo por cada elemento y es lo más lento.
 // El juego solo escribe estilos (posiciones, colores); ninguna regla los lee.
 const cs=require('cssstyle');cs.CSSStyleDeclaration=class{constructor(){}set cssText(v){}get cssText(){return ''}setProperty(){}removeProperty(){}getPropertyValue(){return ''}item(){return ''}get length(){return 0}};
 const {JSDOM}=require('jsdom');
 const html=fs.readFileSync(process.env.SIM_HTML||path.join(__dirname,'..','index.html'),'utf8');
 // PRNG con semilla (mulberry32) para Math.random del juego y del bot.
 let s=seed>>>0;const rnd=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
 const pending=new Set(),errs=[];
 const dom=new JSDOM(html,{url:'https://x.test/?intro=0',runScripts:'dangerously',beforeParse(w){
  const ctx=new Proxy({},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:0}):()=>{},set:()=>true});
  w.HTMLCanvasElement.prototype.getContext=()=>ctx;
  // Cancelar observadores solo al desmontar jsdom; cerrar la ventana no forma parte de una cacería.
  const NativeObserver=w.MutationObserver, observers=[];
  if(NativeObserver){w.MutationObserver=class extends NativeObserver{constructor(fn){super(fn);observers.push(this)}};const close=w.close.bind(w);w.close=()=>{observers.forEach(o=>o.disconnect());close()};}
  // Temporizadores instantáneos (setImmediate: sin el mínimo de 1 ms de setTimeout).
  w.setTimeout=(f,ms,...a)=>{const h=setImmediate(()=>{pending.delete(h);try{typeof f==='function'&&f(...a)}catch(e){errs.push(String(e&&e.stack||e).slice(0,300))}});pending.add(h);return h};
  w.clearTimeout=h=>{if(h&&pending.has(h)){clearImmediate(h);pending.delete(h)}};
  // Estilos de mentira: el juego solo escribe posiciones y colores; leerlos no cambia ninguna regla.
  const sty=new WeakMap(),mk=()=>{const d={};return new Proxy(d,{get:(o,k)=>k==='setProperty'?(a,b)=>{o[a]=b}:k==='removeProperty'?a=>{delete o[a]}:k==='getPropertyValue'?a=>o[a]||'':(o[k]??''),set:(o,k,v)=>{o[k]=v;return true}})};
  for(const P of [w.HTMLElement,w.SVGElement])Object.defineProperty(P.prototype,'style',{configurable:true,get(){let s=sty.get(this);if(!s){s=mk();sty.set(this,s)}return s},set(v){}});
  // Contenedores que solo pintan (vida, estados, intención, pilas, carteles): no se vuelven a dibujar.
  // Lo que el juego calcula para pintarlos (p. ej. el plan del rival) se sigue calculando igual.
  if(!process.env.SIM_FULLDOM){const D=Object.getOwnPropertyDescriptor(w.Element.prototype,'innerHTML'),skip=new Set(SKIP_IDS),skipC=/^(damageBadge|v18combo|v18remate|pop)/;
   Object.defineProperty(w.Element.prototype,'innerHTML',{configurable:true,get(){return D.get.call(this)},set(v){if(skip.has(this.id)||skipC.test(this.className||''))return;
    // Cartas de la mano ya creadas: refresh() solo repinta su texto.
    if(this._card||(this.parentNode&&this.parentNode.id==='hand')){this._card=1;return}
    // Mapa: solo quedan los botones de destino (con su tipo en la clase), que es lo que se toca.
    if(this.id==='mapw')v=(String(v).match(/<button[^>]*\sdata-n="\d+"[^>]*>/g)||[]).map(t=>t+'</button>').join('');
    D.set.call(this,v)}})}
  w.setInterval=()=>0;w.clearInterval=()=>{};
  w.requestAnimationFrame=f=>w.setTimeout(()=>f(0));w.cancelAnimationFrame=h=>w.clearTimeout(h);
  w.Math.random=rnd;
  w.innerWidth=390;w.innerHeight=844;
  w.matchMedia=q=>({matches:/portrait|max-width|coarse|reduce/.test(q),addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
  w.HTMLMediaElement.prototype.play=function(){return Promise.resolve()};w.HTMLMediaElement.prototype.pause=function(){};w.HTMLMediaElement.prototype.load=function(){};
  w.Audio=undefined;w.AudioContext=undefined;w.webkitAudioContext=undefined;
  w.localStorage.setItem('tribu_intro_seen','1');
  w.localStorage.setItem('tribu_fuego_v1',JSON.stringify(profile(prof,terr)));
  w.addEventListener('error',e=>errs.push(e.message));
  // Cada estadística que el juego registra se anota con la vida del jugador en ese momento.
  const st=[];st.push=function(x){if(x.k==='fight'&&w.__tribu&&w.__tribu.run){x.hpEnd=w.__tribu.run.hp;x.max=w.__tribu.run.max;x.hpStart=cur.hpStart}return Array.prototype.push.call(this,x)};w.__tribuStats=st;
 }});
 const w=dom.window,d=w.document,$=id=>d.getElementById(id),T=()=>w.__tribu;
 const cur={hpStart:0};let lastF=null;
 const tickImm=()=>new Promise(r=>setImmediate(r));
 async function settle(cap=20000){for(let i=0;i<cap;i++){if(!pending.size&&!(T()&&T().F&&T().busy))return true;await tickImm()}return false}
 const click=el=>el&&el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
 const R=n=>Math.floor(rnd()*n);
 await settle();for(let i=0;i<50&&!T();i++)await tickImm();
 return {w,d,$,T,settle,click,R,rnd,cur,pending,errs,tickImm};
}
async function worker(job){
 const G=await makeGame(job),{w,d,$,T,settle,click,R,rnd,cur,errs}=G;let lastF=null;
 // Ajustes de prueba (--bal): claves sueltas van a BAL; con puntos, a cualquier tabla (p. ej. "FOES.jefe.hp", "EC.zarp.a").
 if(job.bal)for(const [k,v] of Object.entries(job.bal)){if(!k.includes('.')){T().BAL[k]=v;continue}const ps=k.split('.'),last=ps.pop();let o=T();for(const q of ps)o=o[q];o[last]=v}
 const P=job.persona,strat=STRATS[P];if(!strat)throw new Error('Persona desconocida '+P);
 const ctx={T,R,$};
 const path_={optimizador:['el','fight','camp','boss','treasure','cave'],agresivo:['el','fight','boss'],defensivo:['camp','treasure','fight','boss'],novato:null,casual:null,impaciente:['fight','boss']}[P];
 function pickNode(nodes){if(!path_)return nodes[R(nodes.length)];const hp=T().run.hp/T().run.max;
  const pref=hp<.45&&P==='optimizador'?['camp','treasure','cave','fight','el','boss']:path_;
  for(const k of pref){const n=nodes.find(x=>x.classList.contains(k));if(n)return n}return nodes[R(nodes.length)]}
 const viol={};const V=k=>viol[k]=(viol[k]||0)+1;
 async function overlay(ov){
  const q=s=>ov.querySelector(s);
  if(q('[data-mentor]')){click(q(`[data-mentor="${job.mentor}"]`));click(q('#v15start'));return}
  if(q('#uxIntroOk'))return click(q('#uxIntroOk'));
  if(q('[data-init]'))return click(q('[data-init]'));
  if(q('#home'))return 'home';
  const rc=[...ov.querySelectorAll('.rewardCards [data-i]')];
  if(rc.length){const k=strat.reward?strat.reward(rc.map(b=>b.querySelector('.card')?.dataset?.id||b.dataset.id||''),ctx):R(rc.length);click(rc[k==null?R(rc.length):k]);await settle();const a=q('#applyCard');if(a&&!a.disabled)return click(a);return click(q('#ovx'))}
  if(q('#eqn'))return click(q('#eqn'));
  if(q('#kp'))return click(q('#kp'));
  if(q('#v19mN'))return click(q('#v19mB:not([disabled])')||q('#v19mH:not([disabled])')||q('#v19mN'));
  if(q('#v18newOk'))return click(q('#v18newOk'));
  const hs=[...ov.querySelectorAll('.sceneHotspot:not([disabled])')];
  if(hs.length){let pickH=hs[0];const hp=T().run.hp/T().run.max;
   if(q('#c1')){pickH=hp<.7&&q('#c1:not([disabled])')?q('#c1'):q('#c2:not([disabled])')||q('#c3')}else pickH=hs[R(hs.length)];
   click(pickH);await settle();click(pickH);return}
  if(/Afilar una carta|Quemar una carta/.test(ov.textContent)&&q('.grid [data-i]')){const g=[...ov.querySelectorAll('.grid [data-i]')];return click(g[R(g.length)])}
  if(q('#applyCard'))return click(q('#applyCard'));
  for(const id of ['#campDone','#ok','#sceneConfirm','#resume','#backTactics','#returnHand','#ovx'])if(q(id))return click(q(id));
  const b=q('button:not([disabled])');if(b){V('overlay_generico');return click(b)}
  V('overlay_sin_boton');
 }
 let plays=0,lastTurn=-1;
 async function fightStep(t,F){
  if(t.busy||F.enemyTurn)return;
  if(F.turn!==lastTurn){lastTurn=F.turn;plays=0}
  if(t.run.hp<t.run.max*.35&&t.S.jerky&&!$('eat').disabled)click($('eat'));
  const p=playable(t);const ch=p.length?strat.play(p,plays,ctx):null;
  if(ch){plays++;await t.play(ch.i);return}
  click($('endt'));
 }
 const hunts=[],bank=[];
 // Modo repetición: juega solo las peleas del banco, desde el mismo estado de entrada.
 if(job.entries){
  for(const e of job.entries){
   const S=T().S;for(const k of Object.keys(S))delete S[k];Object.assign(S,profile(e.profile,e.T),{items:e.items,eq:e.eq,ilv:e.ilv,jerky:e.jerky});
   $('ov').className='ov';T().startRun(e.mentor);await settle();$('ov').className='ov';
   const run=T().run;run.deck=e.deck.map(c=>({...c}));run.hp=e.hp;run.max=e.max;run.step=e.step;
   const n0=w.__tribuStats.length;cur.hpStart=e.hp;plays=0;lastTurn=-1;
   T().startFight(e.foes,e.type);
   for(let g=0;g<20000;g++){await settle();const F=T().F;if(!F)break;if($('ov').classList.contains('on')){$('ov').className='ov';continue}await fightStep(T(),F)}
   const f=w.__tribuStats.slice(n0).find(x=>x.k==='fight');if(f)f.entry=e.id;
  }
  const stats=w.__tribuStats.slice();w.close();
  return {job:{...job,entries:undefined},hunts:[],stats,viol,errs:errs.slice(0,5)};
 }
 for(let r=0;r<job.runs;r++){
  // Mismo punto de partida en cada cacería: se rehace el guardado en memoria.
  const S=T().S;for(const k of Object.keys(S))delete S[k];Object.assign(S,profile(job.profile,job.T));
  if($('ov').classList.contains('on'))click($('ovx'));
  const st0=w.__tribuStats.length;
  T().startRun(job.mentor);await settle();
  let res=null,guard=0;plays=0;lastTurn=-1;
  while(!res&&guard++<60000){
   await settle();
   const ov=$('ov');
   if(ov.classList.contains('on')){const a=await overlay(ov);if(a==='home'){res={won:w.__tribuStats.slice(st0).some(x=>x.k==='fight'&&x.type==='boss'&&x.won),step:T().run?T().run.step:-1};click(ov.querySelector('#home'))}continue}
   if($('map').classList.contains('on')){const n=[...$('mapw').querySelectorAll('[data-n]:not([disabled])')];if(!n.length){V('mapa_sin_nodos');break}click(pickNode(n));continue}
   if($('fight').classList.contains('on')){
    const t=T(),F=t.F;if(!F){continue}
    if(F!==lastF){lastF=F;cur.hpStart=t.run.hp;plays=0;lastTurn=-1;
     // Banco de peleas: el estado exacto al entrar (mazo, vida, equipo) para repetir la pelea con otros números.
     if(job.bank)bank.push({type:F.type,foes:F.foes.map(f=>f.id),step:t.run.step,t:t.run.t,hp:t.run.hp,max:t.run.max,deck:t.run.deck.map(c=>({id:c.id,up:c.up})),mentor:job.mentor,profile:job.profile,T:job.T,persona:P,jerky:t.S.jerky,items:t.S.items.slice(),eq:{...t.S.eq},ilv:{...t.S.ilv}})}
    await fightStep(t,F);continue}
   if(!T().run)break;
  }
  if(!res){V('cacería_atascada');res={won:false,step:-1,stuck:1}}
  hunts.push(res);
 }
 const stats=w.__tribuStats.slice();w.close();
 return {job,hunts,stats,bank,viol,errs:errs.slice(0,5)};
}
const SKIP_IDS=['foe','foeinfo','plinfo','pl','piles','eat','env','v15rule','feedback','racha','energy','skill','banner','ecard','foeQueue','amb','mhaul','mexp','mleg','mterr','mhp','elast','timer'];
function playable(t){const F=t.F;return F.hand.map((c,i)=>({c,i,cost:t.costOf(c),t:typeOf(t,c),dmg:dmgOf(t,c),id:c.id})).filter(x=>x.cost<=F.energy)}
const typeOf=(t,c)=>{const k=t.CARDS[c.id].t;return k==='pow'?'skl':k};
// Daño estimado (con Furia, Racha y armas). Contra el Mamut lanudo, los golpes de menos de 6 cuentan 0 (su ley).
function dmgOf(t,c){const d=t.CARDS[c.id];if(d.t!=='atk')return 0;const v=t.cardValues(c),b=t.attackBase(c,v),h=t.attackHits(c,v),one=t.dmgOut(b,c.id);const F=t.F,f=t.foe();if(F&&F.type==='boss'&&f&&f.id==='mamut'&&one<6)return 0;return one*h}
function profile(p,T){
 const base={res:{c:0,m:0,p:0,h:0},lv:{hoguera:0,choza:0,totem:0,muro:0,taller:0,despensa:0},un:1,terr:0,runs:5,wins:0,sel:'hoguera',mute:true,items:['garrote'],eq:{arma:'garrote',cabeza:null,cuerpo:null,collar:null},ilv:{},jerky:0,asc:0,ascMax:0,sk:{},skEq:null,mat:'cuero',tree:{},initiationDone:true,uxVillageIntro:true};
 if(p==='fresh')return base;
 const t=+T||0;
 // Igual que bots.js con T: aldea mejorada a mitad de camino.
 const aldea={...base,un:3,terr:t,lv:{hoguera:4,muro:2,taller:2,totem:1,despensa:2,choza:1},runs:8,wins:t};
 if(p==='aldea')return aldea;
 // Veterano: además lleva equipo de nivel 1 de Bosque y Tundra (lo que suelta un élite o jefe).
 if(p==='veterano')return {...aldea,items:['garrote','hueso','craneo','lobo','colmillos','plumas','costillas'],eq:{arma:'hueso',cabeza:'craneo',cuerpo:'costillas',collar:'colmillos'},ilv:{hueso:1,craneo:1,costillas:1,colmillos:1},jerky:2};
 throw new Error('perfil desconocido '+p);
}
/* ================= bots ================= */
const STRATS={
 novato:{play:p=>p[0]},
 casual:{play:(p,n,{R})=>p[R(p.length)]},
 impaciente:{play:(p,n)=>n>=2?null:p[0]},
 agresivo:{play:p=>p.filter(x=>x.t==='atk').sort((a,b)=>b.dmg-a.dmg)[0]||p.find(x=>x.id!=='maldicion')||p[0]},
 defensivo:{play:(p,n,{T})=>(incoming(T)>0?p.find(x=>x.t==='def'):null)||p.filter(x=>x.t==='atk').sort((a,b)=>b.dmg-a.dmg)[0]||p[0]},
 // Igual que el optimizador de bots.js (para comparar con los números anteriores).
 optimizador:{play:(p,n,{T})=>{
  const t=T(),F=t.F,f=t.foe(),hp=t.run.hp,max=t.run.max;
  const lethal=p.filter(x=>x.t==='atk'&&x.dmg>=f.hp+(x.id==='lanza'?0:f.block)).sort((a,b)=>a.cost-b.cost)[0];if(lethal)return lethal;
  if(F.psn>=3){const h=p.find(x=>x.id==='hierbas');if(h)return h}
  const buf=p.find(x=>['grito','rugido','rugido_cazador','pintura','totem','afilar','tambor','cardo','danza','ojo'].includes(x.id)&&(x.cost===0||F.turn<=2));if(buf)return buf;
  // Chamán: la Quema no baja, así que se apila mientras al rival le quede vida para sufrirla (no contra el Mamut de lava).
  const burnC=p.find(x=>['incendio','avivar','brasa','lanza_ignea','antorcha'].includes(x.id)&&f.hp>f.burn*2+8&&!(F.type==='boss'&&f.id==='mamutL'));if(burnC&&t.run.mentor==='chaman')return burnC;
  const inc=incoming(T);
  // Forjador: el Bloqueo se queda, así que defenderse nunca se pierde y la Embestida crece con él.
  if(t.run.mentor==='forjador'){const emb=p.find(x=>x.id==='embestida'&&F.block>=8);if(emb)return emb;if(inc>F.block){const df=p.filter(x=>x.t==='def').sort((a,b)=>b.cost-a.cost)[0];if(df)return df}}
  if(inc>=Math.min(12,hp*.35)){const df=p.filter(x=>x.t==='def').sort((a,b)=>b.cost-a.cost)[0];if(df)return df}
  if(hp<max*.45){const h=p.find(x=>['asado','hierbas'].includes(x.id));if(h)return h}
  const last=F.lastT;const atk=p.filter(x=>x.t==='atk').sort((a,b)=>(b.dmg+(b.t!==last?2:0))/(b.cost||.6)-(a.dmg+(a.t!==last?2:0))/(a.cost||.6));
  const alt=last==='atk'?p.find(x=>x.t!=='atk'&&x.id!=='maldicion'&&(x.t==='def'||x.cost===0)):null;
  if(alt&&atk.length&&F.energy>alt.cost)return alt;
  return atk[0]||p.find(x=>x.t==='def')||p.find(x=>x.id!=='maldicion')||p[0];
 }}
};
const incoming=T=>{const f=T().forecast();return f?Math.max(0,f.dmg-T().F.block):0};

/* ================= maestro: reparte y junta ================= */
if(process.env.SIM_WORKER){
 process.on('message',async job=>{try{process.send(await worker(job))}catch(e){process.send({job,error:String(e&&e.stack||e)})}});
}else if(require.main===module){main()}

async function runJobs(jobs,J){
 const {fork}=require('child_process');const out=[];let i=0;
 await new Promise(done=>{let alive=0;
  const spawn=()=>{if(i>=jobs.length){if(!alive)done();return}alive++;
   const cp=fork(__filename,[],{env:{...process.env,SIM_WORKER:'1'}});
   const next=()=>{if(i>=jobs.length){cp.kill();alive--;if(!alive)done();return}cp.send(jobs[i++])};
   cp.on('message',m=>{out.push(m);if(m.error)console.error('fallo',m.job.persona,m.job.mentor,m.error.slice(0,300));if(!ARGS.quiet)process.stderr.write('.');next()});
   cp.on('exit',c=>{});next()};
  for(let k=0;k<J;k++)spawn()});
 if(!ARGS.quiet)process.stderr.write('\n');
 return out;
}
async function main(){
 const t0=Date.now();
 const runs=+(ARGS.runs||100),chunk=+(ARGS.chunk||50),J=Math.min(4,+(ARGS.jobs||2));
 const personas=(ARGS.personas||'optimizador,casual').split(','),mentors=(ARGS.mentors||'rastreadora,forjador,chaman').split(','),profiles=(ARGS.profile||'fresh').split(',');
 const T=+(ARGS.T||0),seed=+(ARGS.seed||12345);
 const bal=ARGS.bal?JSON.parse(ARGS.bal):null;
 const jobs=[];let k=0;
 for(const pr of profiles)for(const p of personas)for(const m of mentors)for(let done=0;done<runs;done+=chunk)jobs.push({persona:p,mentor:m,profile:pr,T:pr==='fresh'?0:T,runs:Math.min(chunk,runs-done),seed:seed+1000003*(++k),bal,bank:!!ARGS.bank});
 if(ARGS.replay){const all=fs.readFileSync(ARGS.replay,'utf8').trim().split('\n').map(l=>JSON.parse(l)).map((e,i)=>({...e,id:i}));const types=(ARGS.types||'boss').split(',');const sel=all.filter(e=>types.includes(e.type)&&(!ARGS.persona||e.persona===ARGS.persona));const reps=+(ARGS.reps||1);jobs.length=0;
  // cada trabajo juega con la persona que jugó esa pelea en el banco
  for(const pe of [...new Set(sel.map(e=>e.persona))]){const ss=sel.filter(e=>e.persona===pe);for(let r=0;r<reps;r++)for(let i=0;i<ss.length;i+=chunk)jobs.push({persona:pe,replay:1,entries:ss.slice(i,i+chunk),seed:seed+7919*(r*100000+i),bal,mentor:ss[0].mentor,profile:ss[0].profile,T:ss[0].T})}}
 const res=ARGS.from?fs.readFileSync(ARGS.from,'utf8').trim().split('\n').map(l=>JSON.parse(l)):await runJobs(jobs,J);
 if(ARGS.bank){const f=fs.createWriteStream(ARGS.bank);for(const r of res)for(const e of (r.bank||[]))f.write(JSON.stringify(e)+'\n');f.end()}
 if(ARGS.replay){reportReplay(res);return}
 if(ARGS.json&&!ARGS.from){const f=fs.createWriteStream(ARGS.json);for(const r of res)if(!r.error){f.write(JSON.stringify({job:r.job,hunts:r.hunts,stats:r.stats})+'\n')}f.end()}
 report(res,{personas,mentors,profiles});
 console.log(`\n${res.reduce((s,r)=>s+(r.hunts?r.hunts.length:0),0)} cacerías en ${((Date.now()-t0)/1000).toFixed(1)} s con ${J} procesos`);
 const bad=res.filter(r=>r.error||(r.errs&&r.errs.length)||(r.viol&&Object.keys(r.viol).length));
 if(bad.length){console.log('Avisos:',JSON.stringify(bad.slice(0,3).map(r=>({j:r.job.persona+'/'+r.job.mentor,e:r.error||r.errs,v:r.viol}))))}
}
function reportReplay(res){
 const f=res.flatMap(r=>(r.stats||[]).filter(x=>x.k==='fight')),turns=res.flatMap(r=>(r.stats||[]).filter(x=>x.k==='turn'));
 const g={};for(const x of f){const k=x.type+' '+x.foe+' '+x.mentor;(g[k]=g[k]||[]).push(x)}
 const line=(k,a)=>{const w=a.filter(x=>x.won);return k.padEnd(30)+' n '+String(a.length).padStart(4)+' gana '+(pct(w.length,a.length)+ci(w.length,a.length)).padStart(8)+' turnos '+avg(w,x=>x.turns)+' (todas '+avg(a,x=>x.turns)+') vida- '+avg(a,x=>Math.max(0,x.hpStart-x.hpEnd))+' ráp '+pct(w.filter(x=>x.fast).length,w.length)};
 Object.keys(g).sort().forEach(k=>console.log(line(k,g[k])));
 const bt={};for(const x of f){const k=x.type+' '+x.mentor;(bt[k]=bt[k]||[]).push(x)}Object.keys(bt).sort().forEach(k=>console.log(line('= '+k,bt[k])));
 console.log(line('= TODAS',f),'| daño>anuncio',turns.filter(x=>x.took>x.ann).length+'/'+turns.length);
}
const pct=(a,b)=>b?(100*a/b).toFixed(0)+'%':'-';
const ci=(a,b)=>b?'±'+(196*Math.sqrt((a/b)*(1-a/b)/b)).toFixed(0):'';
const avg=(a,f)=>a.length?(a.reduce((s,x)=>s+f(x),0)/a.length).toFixed(2):'-';
function summarize(rs){
 const hunts=rs.flatMap(r=>r.hunts||[]),st=rs.flatMap(r=>r.stats||[]);
 const fights=st.filter(x=>x.k==='fight'),turns=st.filter(x=>x.k==='turn');
 const by=t=>fights.filter(x=>x.type===t),W=a=>a.filter(x=>x.won);
 const n=by('fight'),e=by('el'),b=by('boss'),nw=W(n),ew=W(e),bw=W(b);
 // cacería ganada = jefe vencido (una pelea de jefe por cacería como mucho)
 return {hunts:hunts.length,hw:fights.filter(x=>x.type==='boss'&&x.won).length,
  n:n.length,nw:nw.length,t1:nw.filter(x=>x.turns===1).length,nt:avg(nw,x=>x.turns),nfast:nw.filter(x=>x.fast).length,nrem:nw.filter(x=>x.remate).length,nlost:avg(n,x=>Math.max(0,x.hpStart-x.hpEnd)),
  e:e.length,ew:ew.length,et:avg(ew,x=>x.turns),efast:ew.filter(x=>x.fast).length,elost:avg(e,x=>Math.max(0,x.hpStart-x.hpEnd)),
  b:b.length,bw:bw.length,bt:avg(bw,x=>x.turns),bAll:avg(b,x=>x.turns),
  et_:turns.length,over:turns.filter(x=>x.took>x.ann).length,overMax:turns.reduce((m,x)=>Math.max(m,x.took-x.ann),0),fights};
}
function row(lbl,s){return [lbl.padEnd(26),String(s.hunts).padStart(4),(pct(s.hw,s.hunts)+ci(s.hw,s.hunts)).padStart(8),'|',pct(s.nw,s.n).padStart(4),pct(s.t1,s.nw).padStart(4),String(s.nt).padStart(5),pct(s.nfast,s.nw).padStart(4),pct(s.nrem,s.nw).padStart(4),String(s.nlost).padStart(5),'|',pct(s.ew,s.e).padStart(4),String(s.et).padStart(5),pct(s.efast,s.ew).padStart(4),String(s.elost).padStart(5),'|',String(s.b).padStart(4),(pct(s.bw,s.b)+ci(s.bw,s.b)).padStart(8),String(s.bt).padStart(5),'|',s.over+'/'+s.et_].join(' ')}
function report(res,{personas,mentors,profiles}){
 const ok=res.filter(r=>!r.error);
 console.log('\n'+'grupo'.padEnd(26),'caz.','ganadas','|','gan.','t1','turn','ráp','rem','vida-','|','élite','turn','ráp','vida-','|','jefe','gana','turn','|','daño>anuncio');
 console.log(''.padEnd(26),'','','| ---- peleas normales ----------------- | ---- élite ------------ | ---- jefe -------- |');
 for(const pr of profiles){for(const p of personas){
  for(const m of mentors){const g=ok.filter(r=>r.job.profile===pr&&r.job.persona===p&&r.job.mentor===m);if(g.length)console.log(row(`${pr} ${p} ${m}`,summarize(g)))}
  const g=ok.filter(r=>r.job.profile===pr&&r.job.persona===p);console.log(row(`${pr} ${p} TODOS`,summarize(g)))}}
 if(ARGS.curve){
  console.log('\nCurva por paso (todas las personas y mentores): gan% · turnos · vida perdida · vida al empezar');
  for(const pr of profiles){const f=summarize(ok.filter(r=>r.job.profile===pr)).fights;const steps=[...new Set(f.map(x=>x.step))].sort((a,b)=>a-b);
   for(const s of steps){const a=f.filter(x=>x.step===s);const types=[...new Set(a.map(x=>x.type))];
    console.log(`${pr} paso ${s+1}`.padEnd(18),types.map(t=>{const b=a.filter(x=>x.type===t),w=b.filter(x=>x.won);return `${t.padEnd(5)} n=${String(b.length).padStart(4)} gan ${pct(w.length,b.length).padStart(4)} t ${avg(w,x=>x.turns)} vida- ${avg(b,x=>Math.max(0,x.hpStart-x.hpEnd))} (${avg(b,x=>x.hpStart/x.max*100)}% al entrar)`}).join('  ·  '))}}}
 if(ARGS.foes){
  console.log('\nPor rival (todas las personas y mentores):');
  const f=ok.flatMap(r=>r.stats.filter(x=>x.k==='fight'));const ids=[...new Set(f.map(x=>x.type+' '+x.foe))].sort();
  for(const id of ids){const a=f.filter(x=>x.type+' '+x.foe===id),w=a.filter(x=>x.won);console.log(id.padEnd(22),'n',String(a.length).padStart(4),'gan',pct(w.length,a.length).padStart(4),'t1',pct(w.filter(x=>x.turns===1).length,w.length).padStart(4),'turnos',avg(w,x=>x.turns),'vida-',avg(a,x=>Math.max(0,x.hpStart-x.hpEnd)))}}
}
module.exports={worker,makeGame,profile,STRATS,summarize};
