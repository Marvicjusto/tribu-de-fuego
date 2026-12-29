const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const P=process.argv[2],RUNS=+(process.argv[3]||3);
const errs=[],viol={};const V=(k)=>viol[k]=(viol[k]||0)+1;
const dom=new JSDOM(html,{url:'https://x.test/?intro=0',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){
  const ctx=new Proxy({},{get:(t,k)=>k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
  w.HTMLCanvasElement.prototype.getContext=()=>ctx;
  const st=w.setTimeout.bind(w);w.setTimeout=(f,ms,...a)=>st(f,Math.max(0,(ms||0)/12),...a);
  w.innerWidth=390;w.innerHeight=844;
  w.HTMLMediaElement.prototype.play=function(){return Promise.resolve()};w.HTMLMediaElement.prototype.pause=function(){};w.HTMLMediaElement.prototype.load=function(){};
  w.localStorage.setItem('tribu_intro_seen','1');
  w.addEventListener('error',e=>errs.push(e.message));
  if(process.env.T)w.localStorage.setItem('tribu_fuego_v1',JSON.stringify({un:3,terr:+process.env.T,lv:{hoguera:4,muro:2,taller:2,totem:1,despensa:2,choza:1}}));
}});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const click=el=>el&&el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const R=n=>Math.floor(Math.random()*n);
const cards=()=>[...$('hand').querySelectorAll('.card')].map(el=>({el,no:el.classList.contains('no'),t:['atk','def','skl','pow','cur'].find(c=>el.classList.contains(c)),cost:+el.querySelector('.co').textContent,txt:el.textContent,dmg:+((el.querySelector('small').textContent.match(/Daño (\d+)/)||[0,0])[1])}));
const telAtk=()=>!!$('foe').querySelector('.tel.atk,.tel .atk');
const myHp=()=>{const m=$('plinfo').textContent.match(/(\d+)\/(\d+)/);return m?+m[1]:0};
const psn=()=>/Veneno/.test($('plinfo').textContent);
const S={
 casual:c=>c[R(c.length)],
 agresivo:c=>c.filter(x=>x.t==='atk').sort((a,b)=>b.dmg-a.dmg)[0]||c[0],
 defensivo:c=>(telAtk()?c.find(x=>x.t==='def'):null)||c.find(x=>x.t==='atk')||c[0],
 impaciente:c=>c[0],
 completista:c=>c[R(c.length)],
 speedrunner:c=>c.filter(x=>x.t==='atk').sort((a,b)=>a.cost-b.cost)[0]||c[0],
 minimalista:c=>(telAtk()?c.find(x=>x.t==='def'):null)||c.find(x=>x.t==='atk')||c[0],
 novato:c=>c[0],
 ahorrador:c=>(telAtk()?c.find(x=>x.t==='def'):null)||c.find(x=>x.t==='atk')||c[0],
 optimizador:c=>{if(psn()){const h=c.find(x=>/Hierbas/.test(x.txt));if(h)return h}const buf=c.find(x=>/Furia|Racha|energía|Afilar|Tambor|Ojo/.test(x.txt)&&x.t!=='atk');if(buf)return buf;if(telAtk()&&myHp()<30){const df=c.find(x=>x.t==='def');if(df)return df}return c.filter(x=>x.t==='atk').sort((a,b)=>b.dmg/(b.cost||.5)-a.dmg/(a.cost||.5))[0]||c.find(x=>x.t!=='cur')||c[0]}
}[P];
const path={completista:/Cueva|Tesoro|Fogata/,defensivo:/Fogata|Tesoro/,agresivo:/Élite|Pelea/,optimizador:/Élite|Pelea|Jefe/,speedrunner:/Pelea/,ahorrador:/Pelea/}[P];
(async()=>{await sleep(400);
 click(d.querySelector('#title [data-m="vill"]'));await sleep(20);
 const vb=d.querySelectorAll('#scene .b img').length;if(vb!==6)V('village_buildings_'+vb);if(!d.querySelector('#scene .vhero img'))V('village_hero');
 var dieRun=0;const out=[],turnsL=[];let ecards=new Set(),banners=0,auto=0,tired=0,phase=0,poisoned=0;
 for(let r=0;r<RUNS;r++){
  if(['optimizador','ahorrador','completista'].includes(P)){for(const b of ['hoguera','muro','taller','despensa','totem','choza'])for(let k=0;k<2;k++){click(d.querySelector(`[data-b="${b}"]`));await sleep(1);const u=$('upg');if(u&&!u.disabled){click(u);await sleep(1)}}}
  if(process.env.T){const tb=d.querySelector(`[data-t="${process.env.T}"]`);tb&&!tb.disabled&&click(tb)}
  click($('go'));await sleep(5);let st=0,turns=0,res='',lastClicks=0;
  for(let g=0;g<6000;g++){const ov=$('ov');
   if(ov.classList.contains('on')){const b=ov.querySelector('#home');if(b){res=(ov.textContent.includes('celebra')?'G':'P')+st;click(b);break}
     if(/ganada/.test(ov.textContent)&&turns){turnsL.push(turns);turns=0}
     const grid=[...ov.querySelectorAll('.grid [data-i]')];
     const c=ov.querySelector('#eqn')||(grid.length&&/Elige una carta/.test(ov.textContent)?(P==='minimalista'?ov.querySelector('#ovx'):grid[R(grid.length)]):null)||ov.querySelector('#ok,#c1,#e1,#kp')||grid[0]||ov.querySelector('#ovx');click(c);await sleep(3);continue}
   if($('map').classList.contains('on')){st++;const n=[...$('mapw').querySelectorAll('[data-n]')];if(!n.length)V('map_nodes');click((path&&n.find(x=>path.test(x.textContent)))||n[R(n.length)]);await sleep(4);continue}
   if($('fight').classList.contains('on')){
     await sleep(30);
     const fe=$('foe');if(fe.classList.contains('die')&&!fe.querySelector('.spr'))V('foe_die_empty');
     if(!fe.querySelector('img.spr'))V('foe_no_img');if(!$('pl').querySelector('.hero img'))V('pl_no_img');
     if(fe.classList.contains('die')){dieRun=(typeof dieRun==='number'?dieRun:0)+1;if(dieRun===40)V('foe_stays_dead_visible')}else dieRun=0;
     const el=$('elast').textContent;if(el)ecards.add(el);
     if(/Cansancio/.test($('banner').textContent))tired++;if(/fase 2/.test($('foeinfo').textContent))phase=1;if(/Veneno/.test($('plinfo').textContent))poisoned++;
     const p=cards().filter(x=>!x.no);
     if(p.length&&!(P==='impaciente'&&lastClicks>=2)){click(S(p).el);lastClicks++;await sleep(60)}else{if(!p.length)auto++;click($('endt'));turns++;lastClicks=0;await sleep(330)}
     continue}
   await sleep(10)}
  out.push(res||'?');
 }
 const avg=turnsL.length?(turnsL.reduce((a,b)=>a+b,0)/turnsL.length).toFixed(1):'-';
 console.log(P.padEnd(12),out.join(' '),'| turnos',avg,'max',Math.max(0,...turnsL),'| cartas rival',ecards.size,'| cansancio',tired?'sí':'no','| veneno',poisoned?'sí':'no','| fase2',phase,'| problemas',JSON.stringify(viol),'| errores',errs.slice(0,2).join(';'));
 process.exit(0)})();
