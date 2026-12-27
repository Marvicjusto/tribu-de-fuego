// Capturas de cada pantalla en 3 tamaños. uso: cd tests && npm i playwright-core && node capturas.js <carpeta>
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=require('path').join(__dirname,'..');const out=process.argv[2]||'capturas';fs.mkdirSync(out,{recursive:true});
const T={'.html':'text/html','.png':'image/png','.webp':'image/webp','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const p=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]==='/'?'/index.html':q.url.split('?')[0]));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});r.end(b)})}).listen(0);
const save={res:{c:60,m:45,p:38,h:22},lv:{hoguera:2,choza:1,totem:1,muro:1,taller:2,despensa:0},un:2,terr:0,items:['garrote','lanza','hacha','craneo','lobo','colmillos'],eq:{arma:'hacha',cabeza:'craneo',cuerpo:'lobo',collar:'colmillos'},ilv:{hacha:2},jerky:2,wins:2,runs:5,tree:{}};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const url='http://localhost:'+srv.address().port+'/';
const one=async([w,h,tag,mob])=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:!!mob,isMobile:!!mob,deviceScaleFactor:mob?2:1});
 await c.addInitScript(s=>{if(!localStorage.tribu_fuego_v1)localStorage.tribu_fuego_v1=JSON.stringify(s)},save);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()+' '+m.location().url));
 const S=n=>p.screenshot({path:`${out}/${tag}-${n}.png`});const ev=(s)=>p.evaluate(s);const wt=ms=>p.waitForTimeout(ms);
 try{
 await p.goto(url);await p.waitForSelector('#title.on');await wt(500);await S('1-inicio');
 await ev(`document.querySelector('#title [data-m="tree"]').click()`);await wt(300);await S('5-arbol');
 if(await ev(`!!document.querySelector('[data-tab="hab"]')`)){await ev(`document.querySelector('[data-tab="hab"]').click()`);await wt(200);await S('5b-habilidades')}
 await ev(`document.getElementById('ovx').click()`);await wt(100);
 await ev(`document.getElementById('village').classList.contains('on')||document.querySelector('#title [data-m="vill"]').click()`);await wt(400);await S('2-aldea');
 await ev(`document.getElementById('eqb').click()`);await wt(300);await S('4-inventario');await ev(`document.getElementById('ovx').click()`);
 await ev(`document.getElementById('go').click()`);await wt(500);await S('3-mapa');
 await ev(`document.getElementById('mdeck').click()`);await wt(300);await S('6-mazo');await ev(`document.getElementById('ovx').click()`);
 await ev(`document.querySelector('#mapw [data-n]').click()`);await wt(2900);await S('7-pelea');
 const card=await ev(`(()=>{const c=[...document.querySelectorAll('#hand .card.ok')].pop();if(!c)return 0;c.click();return 1})()`);await wt(900);
 await ev(`document.getElementById('endt').click()`);await wt(1150);await S('8-rival-juega');
 }catch(e){errs.push('SCRIPT '+e.message)}
 const of=await ev(`document.documentElement.scrollWidth>innerWidth`);
 console.log(tag,errs.length?errs:'sin errores',of?'DESBORDA':'');await c.close()};
await Promise.all([[1366,768,'pc'],[390,844,'cel',1],[844,390,'hor',1]].map(one));
await b.close();srv.close()})();
