// node qa/v18-gameplay/shots.mjs <raiz> <puerto> <salida> [escenario]
// Escenarios: fight (pelea normal), boss (jefe), map (mapa con jefe)
import {serve,browser,VP} from '/home/claude/qa/lib.mjs';import fs from 'fs';
const root=process.argv[2],port=+process.argv[3],out=process.argv[4],sc=process.argv[5]||'fight';fs.mkdirSync(out,{recursive:true});
const s=await serve(root,port);const b=await browser();
const save={un:3,terr:+(process.env.T||0),lv:{hoguera:2,muro:1,taller:1,totem:1,despensa:1,choza:1},uxVillageIntro:true,runs:4,wins:1};
for(const k of (process.env.VPS||'pc,phone').split(',')){const v=VP[k];const ctx=await b.newContext({viewport:{width:v.width,height:v.height},isMobile:!!v.isMobile,hasTouch:!!v.hasTouch,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.addInitScript(s=>{localStorage.setItem('tribu_fuego_v1',s);localStorage.setItem('tribu_intro_seen','1')},JSON.stringify(save));
 await p.goto(`http://localhost:${port}/?intro=0`);await p.waitForTimeout(1800);
 await p.evaluate(m=>{document.querySelector('#title [data-m="vill"]')?.click()});await p.waitForTimeout(300);
 await p.evaluate(m=>__tribu.startRun(m),process.env.MENTOR||'chaman');await p.waitForTimeout(600);
 if(sc==='map'){await p.evaluate(()=>{const r=__tribu.run;r.step=r.map.length-1});await p.evaluate(()=>{document.querySelector('#pauseMap')});}
 const T=+(process.env.T||0);
 if(sc==='fight')await p.evaluate(f=>__tribu.startFight([f],'fight'),process.env.FOE||'guerrero');
 if(sc==='boss')await p.evaluate(t=>__tribu.startFight([['jefe','mamut','mamutL'][t]],'boss'),T);
 await p.waitForTimeout(1500);await p.screenshot({path:`${out}/${k}-${sc}-1.png`});
 if(sc!=='map'){
  // juega 2 cartas por la ventana y saca otra captura
  for(let i=0;i<2;i++){await p.evaluate(()=>{const F=__tribu.F;const j=F.hand.findIndex(c=>__tribu.costOf(c)<=F.energy);if(j>=0)__tribu.play(j)});await p.waitForTimeout(900)}
  await p.screenshot({path:`${out}/${k}-${sc}-2.png`});
  // vista previa de una carta (hover/tap)
  await p.evaluate(()=>{const el=__tribu.F.hand[0]?._el;el&&el.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'}))});await p.waitForTimeout(400);
  await p.screenshot({path:`${out}/${k}-${sc}-3.png`});
 }
 console.log(k,sc,'errores:',errs.slice(0,4));await ctx.close()}
await b.close();s.close();
