// Pruebas de contrato de V19 mundo con el juego real, sin modificar index.html.
const {strict:assert}=require('assert'),fs=require('fs'),path=require('path');
const {JSDOM}=require('jsdom');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const source=read('src/game.js'),html=read('index.html');
const a=html.lastIndexOf('<script>')+8,b=html.indexOf('</script>',a);
const qa=html.slice(0,a)+'\n'+source.slice(0,source.lastIndexOf('}'))+'\n;window.__worldTest=()=>({v19expedition,TERR,FOES,EC,ENV,V19WX,KW,ULTI,MINIBOSS,DROPS,V19_WORLD_ART,V19_WORLD_FALLBACK,ART,forecastDmg,foeForecast,v19foeStart,v19foeEnd,v19spr,v19tint,v19totemMax,v19totemStart,routeInfo,routePreview,huntedElite,get run(){return run},set run(v){run=v},get F(){return F},set F(v){F=v},get S(){return S},set S(v){S=v}});\n}'+html.slice(b);
const errs=[];
const dom=new JSDOM(qa,{url:'https://mundo.test/?intro=0&tuto=0',runScripts:'dangerously',beforeParse(w){
  const ctx=new Proxy({},{get:(o,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:1}):()=>{},set:()=>true});
  w.HTMLCanvasElement.prototype.getContext=()=>ctx;
  w.matchMedia=q=>({matches:/portrait|max-width|coarse|reduce/.test(q),addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
  w.requestAnimationFrame=()=>0;w.cancelAnimationFrame=()=>{};w.setInterval=()=>0;
  w.HTMLMediaElement.prototype.play=()=>Promise.resolve();w.HTMLMediaElement.prototype.pause=()=>{};w.HTMLMediaElement.prototype.load=()=>{};
  w.Audio=undefined;w.AudioContext=undefined;w.innerWidth=390;w.innerHeight=844;
  w.addEventListener('error',e=>errs.push(e.message));
}});
try{
 const t=dom.window.__worldTest();assert(t,'El juego debe cargar src/game.js');
 for(let i=0;i<3;i++)for(let seed=0;seed<200;seed++){
  const m=t.v19expedition(seed,t.TERR[i],6);
  assert.equal(m.length,9);assert.equal(m[5].length,1);assert.equal(m[5][0].type,'mini');assert.equal(m[5][0].foes[0],t.MINIBOSS[i]);
  assert.equal(m[8].length,1);assert.equal(m[8][0].type,'boss');
  assert.equal(JSON.stringify(m),JSON.stringify(t.v19expedition(seed,t.TERR[i],6)));
  m.forEach((row,s)=>row.forEach(n=>{
   if(n.foes){assert(n.res);assert(n.tag);n.foes.forEach(id=>assert(t.FOES[id]));}
   if(n.type==='cave')assert(n.ev>=0&&n.ev<6);
   if(s===8){assert.equal(n.next.length,0);return}
   assert(n.next.length>0);
   n.next.forEach(j=>{const next=m[s+1][j];assert(next);assert(n.lane===-1||next.lane===-1||n.lane===next.lane)});
  }));
 }
 Object.values(t.FOES).forEach(f=>{assert(f.drop);f.d.forEach(id=>assert(t.EC[id],id));if(f.kw)assert(t.KW[f.kw]);if(f.art)assert(t.ART[t.v19spr(f)],f.art)});
 Object.values(t.V19_WORLD_FALLBACK).forEach(a=>assert(t.ART[a],a));
 t.V19WX.forEach(group=>group.forEach(id=>assert(t.ENV[id],id)));
 t.run={t:0,step:0,v19:1,balance:6,asc:0,deck:[],map:[[{type:'mini'}]],path:[0]};
 t.F={enemyTurn:false,hand:[{frozen:1}],draw:[{frozen:1}],disc:[{frozen:1}],exh:[],stolen:[]};
 // In V18, the Fury keyword must not add any unannounced damage.
 const f={id:'jabali',d:t.FOES.jabali,fury:2,weak:0,charge:0};
 const c=t.EC.v19dent;const newDamage=t.forecastDmg(f,c);t.run.v19=0;assert.equal(t.forecastDmg(f,c),newDamage-f.d.kv);
 t.v19foeStart(f);assert.equal(f.fury,2);
 t.run.v19=1;t.v19foeStart(f);assert.equal(f.fury,3);assert([...t.F.hand,...t.F.draw,...t.F.disc].every(c=>!c.frozen));
 t.run.step=1;assert(t.huntedElite());
 t.S={un:1};t.v19totemStart();assert.equal(t.run.totem,0);t.S.un=2;t.v19totemStart();assert.equal(t.run.totem,1);t.S.un=3;t.v19totemStart();assert.equal(t.run.totem,2);
 assert.deepEqual(errs,[]);console.log('V19 mundo: 600 mapas, cartas/arte disponibles, Furia compatible V18, descongelación, minijefe y tótems OK');
}finally{dom.window.close()}
