// Lee el volcado de bots.js (DUMP=archivo) y da números por rival y por mentor.
const fs=require('fs');const rows=fs.readFileSync(process.argv[2],'utf8').trim().split('\n').map(l=>JSON.parse(l));
const fights=rows.flatMap(r=>r.stats.filter(x=>x.k==='fight').map(x=>({...x,persona:r.persona})));
const g=(key)=>{const m={};for(const f of fights){const k=key(f);(m[k]=m[k]||[]).push(f)}return m};
const line=(k,a)=>{const w=a.filter(x=>x.won);return k.padEnd(26)+' n='+String(a.length).padStart(4)+' gan '+String(Math.round(w.length/a.length*100)).padStart(3)+'%  t1 '+String(w.length?Math.round(w.filter(x=>x.turns===1).length/w.length*100):0).padStart(3)+'%  turnos '+(w.length?(w.reduce((s,x)=>s+x.turns,0)/w.length).toFixed(2):'-')+'  rápida '+(w.length?Math.round(w.filter(x=>x.fast).length/w.length*100):0)+'%  remate '+(w.length?Math.round(w.filter(x=>x.remate).length/w.length*100):0)+'%'};
const by=process.argv[3]||'foe';
const groups=g(f=>by==='mentor'?f.type+' '+f.mentor:by==='persona'?f.type+' '+f.persona:f.type+' '+f.foe);
Object.keys(groups).sort().forEach(k=>console.log(line(k,groups[k])));
