const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');const errs=[];
const dom=new JSDOM(html,{url:'https://x.test/?intro=0',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){const ctx=new Proxy({},{get:(t,k)=>k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});w.HTMLCanvasElement.prototype.getContext=()=>ctx;w.HTMLMediaElement.prototype.play=function(){return Promise.resolve()};w.HTMLMediaElement.prototype.pause=function(){};w.HTMLMediaElement.prototype.load=function(){};w.matchMedia=q=>({matches:false,addEventListener(){},removeEventListener(){}});w.addEventListener('error',e=>errs.push(e.message));
w.localStorage.setItem('tribu_fuego_v1',JSON.stringify({res:{c:99,m:99,p:99,h:99},lv:{hoguera:0,choza:0,totem:0,muro:0,taller:0,despensa:0},un:1,terr:0,items:['garrote'],eq:{arma:'garrote'},ilv:{},jerky:0}))}});
const w=dom.window,d=w.document;const click=el=>el&&el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
setTimeout(()=>{click(d.querySelector('#title [data-m="tree"]'));setTimeout(()=>{
 const n=d.querySelectorAll('.tn');console.log('nodes',n.length,'ok',d.querySelectorAll('.tn.ok').length);
 click(d.querySelector('.tn[data-t="su1"]'));click(d.getElementById('tbuy'));
 console.log('after buy on',d.querySelectorAll('.tn.on').length,'ok',d.querySelectorAll('.tn.ok').length,'hp text',d.getElementById('vstats')?.textContent.slice(0,40));
 click(d.getElementById('ovx'));console.log('village on',d.getElementById('village').className,'errs',errs);process.exit(0)},600)},5000);
