// Cálculo analítico para validar tests/sim.js (sin bots ni peleas: solo las cartas del jugador).
// Lee del juego real (window.__tribu): mazos iniciales de cada mentor, valores de las cartas y vida de cada rival.
//  1) Turno 1 EXACTO: recorre las 210 manos posibles de 4 cartas y todas las jugadas (con los robos de
//     Pedrada y Esquivar) y da la probabilidad de matar en el turno 1 a cada rival normal del Bosque
//     (jugando perfecto). El rival nunca tiene Bloqueo en tu primer turno; la Quema cuenta porque pega
//     al empezar su turno, antes de que juegue.
//  2) "Pez de colores" (goldfish): turnos para matar a un rival que no se defiende ni ataca, con mano que
//     se conserva, energía 3 y Racha por alternar tipo; jugador codicioso. Es una cota baja de los turnos reales.
// uso: node analitico.js [--goldfish N]   (N partidas por mazo y rival, 4000 por defecto)
const {makeGame,profile}=require('./sim.js');
const ARGS=process.argv.slice(2);const GF=+(ARGS[ARGS.indexOf('--goldfish')+1]||4000);
(async()=>{
 const G=await makeGame({seed:1,profile:'fresh',T:0}),T=G.T;
 const mentors=Object.keys(T().MENTORS);
 const out={};
 for(const m of mentors){
  const S=T().S;for(const k of Object.keys(S))delete S[k];Object.assign(S,profile('fresh',0));
  T().startRun(m);await G.settle();
  const run=T().run,deck=run.deck.map(c=>({id:c.id,up:c.up}));
  const cards=deck.map(c=>{const d=T().CARDS[c.id],v=T().cardValues(c);return {id:c.id,t:d.t==='pow'?'skl':d.t,c:d.c,v}});
  const foes={};for(let step=0;step<6;step++){run.step=step;for(const ids of T().TERR[0].norm){const id=ids[0];foes[id]=foes[id]||[];foes[id][step]=ids.reduce((s,x)=>s+T().foeMaxHP(T().FOES[x],false),0)}}
  const el={};for(let step=0;step<7;step++){run.step=step;for(const [id] of T().TERR[0].el){el[id]=el[id]||[];el[id][step]=T().foeMaxHP(T().FOES[id],false)}}
  run.step=0;const boss=T().foeMaxHP(T().FOES[T().TERR[0].boss[0]],true);
  out[m]={cards,foes,el,boss,mentor:m};
 }
 G.w.close();
 // ---------- reglas mínimas de la carta (mismos números que el juego; ver playHandCard/dmgOut) ----------
 // daño de un golpe = base + min(3, Racha); Racha +1 si la carta es de otro tipo que la anterior.
 function effect(card,st){
  const v=card.v;let dmg=0,burn=0,block=0,draw=0;const r=Math.min(3,st.racha);
  if(card.t==='atk'){
   const base=card.id==='embestida'?st.block+v[0]:v[0],hits=card.id==='doble'?v[1]:1;dmg=(base+r)*hits;
   if(card.id==='antorcha')burn=v[1];if(card.id==='hacha')block=v[1];if(card.id==='piedra')draw=v[1];
  }else if(card.t==='def'){block=v[0];if(card.id==='esquiva')draw=v[1]}
  else{if(card.id==='incendio')burn=v[0]}
  return {dmg,burn,block,draw};
 }
 // ---------- 1) turno 1 exacto ----------
 function turn1(cards,HP){
  const memo=new Map();
  // estado: mano (índices), mazo (índices), energía, último tipo, racha, daño, quema, bloqueo
  function best(hand,deck,en,last,racha,dmg,burn,block){
   if(dmg+burn>=HP)return 1;
   const key=hand.slice().sort().join(',')+'|'+deck.length+'|'+deck.slice().sort().join(',')+'|'+en+last+racha+'|'+dmg+'|'+burn+'|'+block;
   if(memo.has(key))return memo.get(key);
   let p=0;
   for(let i=0;i<hand.length&&p<1;i++){const c=cards[hand[i]];if(c.c>en)continue;if(i>0&&hand.slice(0,i).some(j=>cards[j].id===c.id))continue;
    const up=last&&last!==c.t?1:0,nr=racha+up,e=effect(c,{racha:nr,block}),h2=hand.slice(0,i).concat(hand.slice(i+1));
    let q;
    if(e.draw&&deck.length){q=0;for(let k=0;k<deck.length;k++){q+=best(h2.concat(deck[k]),deck.slice(0,k).concat(deck.slice(k+1)),en-c.c,c.t,nr,dmg+e.dmg,burn+e.burn,block+e.block)}q/=deck.length}
    else q=best(h2,deck,en-c.c,c.t,nr,dmg+e.dmg,burn+e.burn,block+e.block);
    if(q>p)p=q}
   memo.set(key,p);return p;
  }
  const n=cards.length,idx=[...Array(n).keys()];let tot=0,cnt=0;
  for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)for(let c=b+1;c<n;c++)for(let d=c+1;d<n;d++){const hand=[a,b,c,d],deck=idx.filter(x=>!hand.includes(x));tot+=best(hand,deck,3,null,0,0,0,0);cnt++}
  return tot/cnt;
 }
 // ---------- 2) pez de colores ----------
 let s=99;const rnd=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 function goldfish(cards,mentor,HP){
  let draw=shuffle([...cards.keys()]),disc=[],hand=[],hp=HP,burn=0,block=0;
  const take=()=>{if(!draw.length){draw=shuffle(disc);disc=[]}return draw.pop()};
  for(let turn=1;turn<=30;turn++){
   if(turn>1)block=mentor==='forjador'?Math.floor(block/2):0;
   while(hand.length<4){const c=take();if(c==null)break;hand.push(c)}
   const kept=mentor==='rastreadora'?new Set(hand):new Set();let keptUsed=false,en=3,last=null,racha=0;
   for(;;){
    // elige la carta que empieza la mejor secuencia de este turno (sin contar robos futuros)
    let bestV=-1,bestI=-1;
    const cost=(j,ku)=>Math.max(0,cards[j].c-(!ku&&kept.has(j)?1:0));
    const dfs=(h,en,last,racha,blk,ku,val,first)=>{if(val>bestV){bestV=val;bestI=first}
     for(let i=0;i<h.length;i++){const j=h[i],c=cards[j],k=cost(j,ku);if(k>en)continue;const nr=racha+(last&&last!==c.t?1:0),e=effect(c,{racha:nr,block:blk});
      dfs(h.slice(0,i).concat(h.slice(i+1)),en-k,c.t,nr,blk+e.block,ku||k<c.c,val+e.dmg+e.burn*(mentor==='chaman'?2:1.5)+e.block*.01+.001,first<0?j:first)}};
    dfs(hand,en,last,racha,block,keptUsed,0,-1);
    if(bestI<0)break;
    const c=cards[bestI],k=cost(bestI,keptUsed);if(k<c.c)keptUsed=true;en-=k;racha+=last&&last!==c.t?1:0;last=c.t;
    const e=effect(c,{racha,block});hp-=e.dmg;burn+=e.burn;block+=e.block;hand.splice(hand.indexOf(bestI),1);disc.push(bestI);
    for(let q=0;q<e.draw;q++){const x=take();if(x!=null)hand.push(x)}
    if(hp<=0)return turn;
   }
   if(burn){hp-=burn;if(mentor!=='chaman')burn--}
   if(hp<=0)return turn;
  }
  return 30;
 }
 // ---------- informe ----------
 const fmt=x=>(100*x).toFixed(0).padStart(3)+'%';
 console.log('TURNO 1 EXACTO · probabilidad de matar en tu primer turno (juego perfecto), rivales normales del Bosque, paso 1');
 const ids=Object.keys(out[mentors[0]].foes);
 console.log('mentor'.padEnd(13)+ids.map(i=>(i+' '+out[mentors[0]].foes[i][0]).padStart(13)).join('')+'   media');
 for(const m of mentors){const o=out[m];const ps=ids.map(i=>turn1(o.cards,o.foes[i][0]));console.log(m.padEnd(13)+ps.map(p=>fmt(p).padStart(13)).join('')+'   '+fmt(ps.reduce((a,b)=>a+b,0)/ps.length))}
 console.log('\nPEZ DE COLORES · turnos medios para matar a un rival que no se defiende (cota baja), Bosque');
 const hpCols=[['normal paso1',o=>ids.reduce((s,i)=>s+o.foes[i][0],0)/ids.length],['normal paso4',o=>ids.reduce((s,i)=>s+o.foes[i][3],0)/ids.length],['élite paso5',o=>(o.el.tigre[4]+o.el.oso[4])/2],['jefe',o=>o.boss]];
 console.log('mentor'.padEnd(13)+hpCols.map(([n,f])=>(n+' ('+Math.round(f(out[mentors[0]]))+')').padStart(20)).join(''));
 for(const m of mentors){const o=out[m];console.log(m.padEnd(13)+hpCols.map(([n,f])=>{const H=Math.round(f(o));let t=0,t1=0;for(let k=0;k<GF;k++){const r=goldfish(o.cards,m,H);t+=r;if(r===1)t1++}return ((t/GF).toFixed(2)+' (t1 '+fmt(t1/GF).trim()+')').padStart(20)}).join(''))}
 console.log('\nMazos:',mentors.map(m=>m+': '+out[m].cards.map(c=>c.id+'('+c.v.join('/')+')').join(' ')).join('\n       '));
 console.log('Vida élite Bosque por paso:',JSON.stringify(out[mentors[0]].el),'· jefe',out[mentors[0]].boss);
 process.exit(0);
})();
