const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');const errs=[];
const dom=new JSDOM(html,{url:'https://x.test/?intro=0',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){const ctx=new Proxy({},{get:(t,k)=>k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});w.HTMLCanvasElement.prototype.getContext=()=>ctx;w.HTMLMediaElement.prototype.play=function(){return Promise.resolve()};w.HTMLMediaElement.prototype.pause=function(){};w.HTMLMediaElement.prototype.load=function(){};w.matchMedia=q=>({matches:false,addEventListener(){},removeEventListener(){}});w.addEventListener('error',e=>errs.push(e.message));
w.localStorage.setItem('tribu_fuego_v1',JSON.stringify({res:{c:99,m:99,p:99,h:99},wins:5}))}});
const w=dom.window,d=w.document;const click=el=>el&&el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
setTimeout(()=>{console.log('before',d.getElementById('tres').textContent);click(d.querySelector('#title [data-m="reset"]'));click(d.getElementById('rsy'));
console.log('after',d.getElementById('tres').textContent,'saved',w.localStorage.getItem('tribu_fuego_v1').slice(0,60),'errs',errs);process.exit(0)},5000);
