// Mide el balance con varios bots en paralelo y junta los números.
// uso: node medir.js [cacerías por proceso=6] [procesos por persona=3] [personas separadas por coma]
// variables: T, MENTOR (se pasan a bots.js). Ejemplo: T=1 node medir.js 5 2 optimizador,casual
const {execFile}=require('child_process');
const N=+(process.argv[2]||6),K=+(process.argv[3]||3);
const P=(process.argv[4]||'novato,casual,impaciente,optimizador').split(',');
const jobs=[];for(const p of P)for(let k=0;k<K;k++)jobs.push(p);
const res=[];let running=0,i=0;
function next(){if(i>=jobs.length){if(!running)report();return}const p=jobs[i++];running++;
 execFile('node',[__dirname+'/bots.js',p,String(N)],{env:{...process.env,JSON:'1'},maxBuffer:1e7,timeout:900000},(e,out)=>{running--;
  try{res.push(JSON.parse(out.trim().split('\n').pop()))}catch(x){console.error('fallo',p,(e&&e.message||'').slice(0,200))}next()});}
for(let j=0;j<4;j++)next();
function report(){
 const add=(a,b)=>{for(const k in b){if(typeof b[k]==='number')a[k]=(a[k]||0)+b[k];else if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k]))a[k]=add(a[k]||{},b[k])}return a};
 const pct=(a,b)=>b?Math.round(a/b*100)+'%':'-';
 const rows=[...P,'TODOS'].map(p=>{const rs=res.filter(r=>p==='TODOS'||r.persona===p);
  const s={normal:{n:0,won:0,t1:0},normal1:{n:0,won:0,t1:0},elite:{n:0,won:0},boss:{n:0,won:0}};let runs=0,rw=0,et=0,ov=0,om=0,tn=0,tnn=0,te=0,ten=0,tb=0,tbn=0,t1n=0,t1t=0,stuck=0;const probs={},errs=[];
  for(const r of rs){runs+=r.runs;rw+=r.runWins;et+=r.enemyTurns;ov+=r.overForecast;om=Math.max(om,r.overMax);stuck+=r.stuck;
   for(const k of ['normal','normal1','elite','boss']){s[k].n+=r[k].n;s[k].won+=r[k].won;if(r[k].t1!=null)s[k].t1+=r[k].t1}
   if(r.normal.avgTurns){tn+=r.normal.avgTurns*r.normal.won;tnn+=r.normal.won}
   if(r.normal1.avgTurns){t1t+=r.normal1.avgTurns*r.normal1.won;t1n+=r.normal1.won}
   if(r.elite.avgTurns){te+=r.elite.avgTurns*r.elite.won;ten+=r.elite.won}
   if(r.boss.avgTurns){tb+=r.boss.avgTurns*r.boss.won;tbn+=r.boss.won}
   add(probs,r.problems);errs.push(...r.errors)}
  return {p,runs,rw,s,et,ov,om,stuck,probs,errs,tn:tnn?(tn/tnn).toFixed(2):'-',t1:t1n?(t1t/t1n).toFixed(2):'-',te:ten?(te/ten).toFixed(2):'-',tb:tbn?(tb/tbn).toFixed(2):'-'}});
 console.log('persona      cacerías ganadas | normales gan. | gan.turno1 | turnos | bosque t1 / turnos | élite gan. turnos | jefe gan. turnos | daño>anuncio');
 for(const r of rows)console.log(r.p.padEnd(12),String(r.runs).padStart(4),pct(r.rw,r.runs).padStart(5),'|',pct(r.s.normal.won,r.s.normal.n).padStart(5),'de',String(r.s.normal.n).padStart(3),'|',pct(r.s.normal.t1,r.s.normal.won).padStart(5),'|',r.tn,'|',pct(r.s.normal1.t1,r.s.normal1.won).padStart(4),r.t1,'|',(r.s.elite.won+'/'+r.s.elite.n).padStart(6),r.te,'|',(r.s.boss.won+'/'+r.s.boss.n).padStart(6),r.tb,'|',r.ov+'/'+r.et,'máx +'+r.om,r.stuck?'| atascadas '+r.stuck:'',Object.keys(r.probs).length?JSON.stringify(r.probs):'',r.errs.length?'ERR '+r.errs[0]:'');
}
