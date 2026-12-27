// Convierte assets/originales -> art/*.webp y anota los tamaños en art/medidas.json (build.js los mete en index.html).
// uso: cd tools && npm install && node arte.js
// Baja la resolución lo justo para la pantalla y conserva los colores del original: NO reduce a 64 px ni fuerza paleta.
const sharp=require('sharp'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..'),O=path.join(R,'assets/originales/'),OUT=path.join(R,'art/');
sharp.cache(false);const files=fs.readdirSync(O);const f=k=>{const n=files.find(x=>x.includes(k));if(!n)throw Error('falta original '+k);return O+n};
const SZ={};const W=(o)=>o.webp({quality:88,alphaQuality:95,effort:5,smartSubsample:true});
async function save(name,buf,dispW){const i=await W(sharp(buf)).toFile(OUT+name+'.webp');SZ[name]=[i.width,i.height,+(dispW/i.width).toFixed(5)]}
const raw=s=>s.ensureAlpha().raw().toBuffer({resolveWithObject:true});
const png=(d,w,h)=>sharp(d,{raw:{width:w,height:h,channels:4}}).png().toBuffer();
async function bbox(buf){const {data:d,info:{width:w,height:h}}=await raw(sharp(buf));let a=w,b=-1,c=h,e=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>100){if(x<a)a=x;if(x>b)b=x;if(y<c)c=y;if(y>e)e=y}return{left:a,top:c,width:b-a+1,height:e-c+1}}
// quita restos casi transparentes y recorta al contenido
async function clean(src){const {data:d,info:{width:w,height:h}}=await raw(sharp(src));for(let i=3;i<d.length;i+=4)if(d[i]<60)d[i]=0;const p=await png(d,w,h);return sharp(p).extract(await bbox(p)).png().toBuffer()}

/* ---------- héroe: base, armas y capas de equipo en el mismo lienzo ---------- */
async function hero(){
  const N=502;const load=async k=>(await raw(sharp(f(k)).resize(N,N,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}))).data;
  const K={hero:'espaldas_en_guardia',hero_garrote:'garrote_levantado',hero_hacha:'hacha_alzada',hero_hueso:'mazo_de_hueso',hero_lanza:'espaldas_con_lanza',
    L_craneo:'casco_de_cr',L_plumas:'penacho',L_cuernos:'casco_de_cuernos',L_lobo:'capa_de_lobo',L_oso:'capa_de_oso',L_costillas:'armadura_de_costillas',L_colmillos:'collar_de_colmillos',L_ambar:'amuleto',L_sol:'disco_solar'};
  const G={};for(const k in K)G[k]=await load(K[k]);const B=G.hero;
  let y0=N,y1=0,x0=N,x1=0;for(let i=0;i<N*N;i++)if(B[i*4+3]>128){const y=i/N|0,x=i%N;if(y<y0)y0=y;if(y>y1)y1=y;if(x<x0)x0=x;if(x>x1)x1=x}const H=y1-y0;
  const shift=(a,dx,dy)=>{const o=Buffer.alloc(a.length);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x-dx,v=y-dy;if(u<0||v<0||u>=N||v>=N)continue;a.copy(o,(y*N+x)*4,(v*N+u)*4,(v*N+u)*4+4)}return o};
  for(const k in G){if(k==='hero')continue;const a=G[k];let best=[-1];
    const sc=(dx,dy,st)=>{let e=0,n=0;for(let y=y0+(H*.55|0);y<=y1;y+=st)for(let x=0;x<N;x+=st){const u=x-dx,v=y-dy,i=(y*N+x)*4,j=(v*N+u)*4;const q=u>=0&&v>=0&&u<N&&v<N&&a[j+3]>128,p=B[i+3]>128;if(!p&&!q)continue;n++;if(p!==!!q)e+=1;else e+=Math.min(1,(Math.abs(B[i]-a[j])+Math.abs(B[i+1]-a[j+1])+Math.abs(B[i+2]-a[j+2]))/200)}return 1-e/n};
    for(let dy=-48;dy<=48;dy+=4)for(let dx=-48;dx<=48;dx+=4){const s=sc(dx,dy,5);if(s>best[0])best=[s,dx,dy]}
    const[,cx,cy]=best;best=[-1];for(let dy=cy-4;dy<=cy+4;dy++)for(let dx=cx-4;dx<=cx+4;dx++){const s=sc(dx,dy,3);if(s>best[0])best=[s,dx,dy]}
    G[k]=shift(a,best[1],best[2]);console.log(k,'alineado',best.map(v=>+v.toFixed(2)).join(' '))}
  // zona de cada objeto sobre el héroe: [arriba, abajo, izquierda, derecha]; evita copiar manos y ojos
  const REG={craneo:[-.2,.52,-1,2],plumas:[-.3,.5,-1,.65],cuernos:[-.2,.45,-1,2],colmillos:[.3,.6,.2,.63],ambar:[.3,.66,.3,.63],sol:[.3,.66,.3,.63],lobo:[.22,.8,.08,.73],oso:[.22,.8,.04,.7],costillas:[.28,.72,.25,.635]};
  for(const k in REG){const a=G['L_'+k];const[r0,r1,q0,q1]=REG[k];const A=await blur(a,N,1.6),C=await blur(B,N,1.6);let m=new Uint8Array(N*N);
    for(let y=Math.max(0,y0+H*r0|0);y<Math.min(N,y0+H*r1);y++)for(let x=0;x<N;x++){const i=y*N+x,j=i*4;if(a[j+3]<100||x<x0+(x1-x0)*q0||x>x0+(x1-x0)*q1)continue;if(B[j+3]<100||Math.abs(A[j]-C[j])+Math.abs(A[j+1]-C[j+1])+Math.abs(A[j+2]-C[j+2])>78)m[i]=1}
    m=morph(m,N,-2);m=comps(m,N,.05);m=morph(m,N,9);m=morph(m,N,-4);m=fill(m,N);
    const o=Buffer.alloc(a.length);for(let i=0;i<N*N;i++)if(m[i]&&a[i*4+3]>60)a.copy(o,i*4,i*4,i*4+4);G['L_'+k]=o}
  let b=[N,N,0,0];for(const k in G)for(let i=0;i<N*N;i++)if(G[k][i*4+3]>100){const x=i%N,y=i/N|0;b=[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)]}
  const r={left:b[0],top:b[1],width:b[2]-b[0]+1,height:b[3]-b[1]+1};
  for(const k in G)await save(k,await sharp(await png(G[k],N,N)).extract(r).png().toBuffer(),44/H*r.width);
}
const blur=async(a,N,s)=>(await sharp(a,{raw:{width:N,height:N,channels:4}}).blur(s).raw().toBuffer());
function morph(m,N,r){const grow=r>0;r=Math.abs(r);let a=m;for(const ax of[1,N]){const o=new Uint8Array(N*N);for(let i=0;i<N*N;i++){let v=grow?0:1;for(let k=-r;k<=r;k++){const j=i+k*ax;const q=j<0||j>=N*N?0:a[j];if(grow?q:!q){v=grow?1:0;break}}o[i]=v}a=o}return a}
function comps(m,N,frac){const l=new Int32Array(N*N),sz=[0],q=[];for(let s=0;s<N*N;s++){if(!m[s]||l[s])continue;const id=sz.length;let n=0;q.push(s);while(q.length){const i=q.pop();if(!m[i]||l[i])continue;l[i]=id;n++;if(i%N)q.push(i-1);if(i%N<N-1)q.push(i+1);if(i>=N)q.push(i-N);if(i<N*N-N)q.push(i+N)}sz.push(n)}const mx=Math.max(...sz);return m.map((v,i)=>v&&sz[l[i]]>=mx*frac?1:0)}
function fill(m,N){const o=new Uint8Array(N*N),q=[0];while(q.length){const i=q.pop();if(o[i]||m[i])continue;o[i]=1;if(i%N)q.push(i-1);if(i%N<N-1)q.push(i+1);if(i>=N)q.push(i-N);if(i<N*N-N)q.push(i+N)}return m.map((v,i)=>v||!o[i]?1:0)}

/* ---------- enemigos y edificios: [archivo, ancho en pantalla (px de juego), alto máximo del archivo] ---------- */
const SPR={lobo:['Lobo_gris',38.9],loboB:['Lobo_de_nieve',38.9],jabali:['Jabal__prehist',41],jabaliF:['Jabal__de_brasas',41],guerrero:['con_escudo_y_garrote',33.8],guerreroB:['huesos_helados',43.8],guerreroF:['ceniza-24',43.8],lanzador:['Cazador_rival',38.1],chaman:['Cham_n',40],
  vibora:['Vibora_verde',38.9],viboraB:['Vibora_de_cristal',38.9],mono:['Mono',38.9],escarabajo:['Escarabajo_acorazado',38],escarabajoF:['Escarabajo_negro',38],murcielago:['Murci_lago_cavernario',43.2],murcielagoB:['Murci_lago_de_hielo',43.2],tigre:['sable_amenazante',41],tigreF:['sable_de_ceniza',41],oso:['Oso_cavernario',43.2],osoB:['Oso_polar',43.2],
  jefe:['Cacique',55],mamut:['Jefe_mamut',61.6],mamutL:['Mamut_de_lava',61.6],b_fire:['Fogata_tribal',32],b_hut:['Choza',48],b_rack:['Estante',40],b_wall:['Muralla',48],b_forge:['Taller',40],b_totem:['Totem_tallado',35.8],hero_frente:['confiado',27]};
async function sprites(){for(const k in SPR){const[s,w]=SPR[k];const big=['jefe','mamut','mamutL','oso','osoB'].includes(k)?560:440;await save(k,await sharp(await clean(f(s))).resize({height:big,width:big+120,fit:'inside'}).png().toBuffer(),w)}}

/* ---------- íconos ---------- */
const IC=[['Iconos_prehist','club axe spear stone bone claw shield trap flame poison heart herb meat drum eye skull'],['Hoja_de__conos','sun feather horn log neck paint pelt wind up chest cave crown'],
  ['cartas/iconos-cartas','energia energiaR escudo furia debil quema veneno espinas racha cansado mazo descarte mejora elite jefe reloj']];
const ICB={};
async function icons(){for(const[s,names]of IC){const p=s.startsWith('cartas/')?O+s+'.png':f(s);const m=await sharp(p).metadata(),c=m.width/4;let k=0;for(const n of names.split(' ')){
  const cell=await clean(await sharp(p).extract({left:Math.round(k%4*c),top:Math.round((k/4|0)*c),width:Math.floor(c),height:Math.floor(c)}).png().toBuffer());ICB[n]=cell;
  await save('i_'+n,await sharp(cell).resize(96,96,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).png().toBuffer(),16);k++}}}

/* ---------- fondos ---------- */
const BG={bosque:'bajo_las_estrellas',tundra:'nevado',volcan:'volc_nico',aldea:'Aldea_cavern_cola_al_atardecer'};
async function bgs(){for(const k in BG){const i=await sharp(f(BG[k])).webp({quality:82,effort:5}).toFile(OUT+'bg_'+k+'.webp');SZ['bg_'+k]=[i.width,i.height,1]}}

/* ---------- cartas: marcos, reversos y dibujos ---------- */
const CW=480,CH=318;
const dark=p=>sharp(p).flatten({background:'#1d1030'});
async function cards(){
  // el de ataque no existe: se saca del de defensa cambiando el azul por rojo brasa y el escudo por garras
  const fr={def:'defensa',skl:'habilidad',pow:'poder',cur:'maldicion',foe:'rival'};
  for(const k in fr){const b=await sharp(await clean(O+'cartas/marco-'+fr[k]+'.png')).resize(400,600,{fit:'fill'}).png().toBuffer();await save('c_'+k,b,64);
    if(k==='def'){const{data:d,info:i}=await raw(sharp(b));for(let j=0;j<d.length;j+=4){const[r,g,bl]=[d[j],d[j+1],d[j+2]];if(bl>r+45&&bl>70&&!(j/4/400>505&&Math.abs(j/4%400-200)<62)){const v=Math.max(r,g,bl);const t=g/(bl+1);d[j]=Math.min(255,v*1.04);d[j+1]=Math.min(255,v*(t>.8?.62:.16+t*.2));d[j+2]=v*.13}}
      await save('c_atk',await sharp(await png(d,i.width,i.height)).composite([{input:await sharp(ICB.furia).resize(84,84,{fit:'inside'}).png().toBuffer(),left:160,top:514}]).png().toBuffer(),64)}}
  for(const[k,s]of[['cb_atk','reverso-rival-ataque'],['cb_def','reverso-rival-defensa'],['cb_skl','reverso-rival-truco'],['cb_yo','reverso']])await save(k,await sharp(await clean(O+'cartas/'+s+'.png')).resize(220,330,{fit:'fill'}).png().toBuffer(),64);
  const art=async(n,b)=>{const i=await sharp(b).resize(CW,CH,{fit:'cover'}).flatten({background:'#1d1030'}).webp({quality:84,effort:5}).toFile(OUT+n+'.webp');SZ[n]=[i.width,i.height,.1]};
  for(const n of fs.readdirSync(O+'cartas')){const m=n.match(/^(carta|rival)-(.+)\.png$/);if(m)await art((m[1]==='carta'?'k_':'e_')+m[2],await dark(O+'cartas/'+n).extract({left:60,top:50,width:1416,height:924}).png().toBuffer())}
  // escenas armadas con dibujos aprobados mientras no haya ilustración propia: [rival, fondo, alto, x, y, voltear, [ícono,x,y,tamaño,giro]...]
  const CO={k_incendio:['b_fire','volcan',1.15,.5,.5,0,['quema',.15,.6,.6,0],['quema',.86,.62,.55,0]],k_pintura:['hero_frente','bosque',2.3,.4,1.02,0,['paint',.82,.62,.55,0]],k_rugido:['hero_frente','volcan',2.5,.42,1.12,0,['furia',.84,.4,.56,0]],
    e_rugE:['tigre','volcan',1.7,.55,.78,0,['debil',.15,.36,.46,0]],e_lanzas:['lanzador','volcan',1.3,.34,.66,0,['spear',.66,.4,.55,90],['spear',.8,.5,.55,90],['spear',.92,.38,.55,90]],e_lanzaE:['lanzador','bosque',1.35,.36,.66,0,['spear',.8,.45,.75,0]],e_vesc:['vibora','volcan',1.55,.6,.76,0,['poison',.24,.62,.4,0],['poison',.1,.8,.28,0],['poison',.34,.86,.24,0]],
    h_fuego:['b_fire','volcan',1.35,.5,.46,0,['quema',.5,.42,.95,0]],h_armas:['+espaldas_con_lanza','bosque',1.5,.42,.72,0,['spear',.82,.36,.6,0]],h_defensa:['+capa_de_oso','tundra',1.75,.42,.78,0,['escudo',.8,.52,.6,0]],h_caza:['lobo','bosque',1.15,.34,.6,0,['horn',.78,.46,.66,0]],
    desg:['lobo','bosque',1.25,.36,.62,0,['claw',.76,.4,.5,0],['claw',.6,.62,.42,20]],aull:['lobo','bosque',1.1,.4,.62,0,['wind',.82,.3,.38,0]],hoc:['jabali','bosque',1.35,.5,.6,0,['stone',.17,.72,.26,0],['stone',.84,.25,.2,30]],carga:['jabali','volcan',1.5,.55,.62,0,['up',.16,.42,.5,0]],brasa:['jabaliF','volcan',1.2,.55,.58,0,['quema',.17,.5,.5,0],['quema',.88,.28,.3,0]],
    garr:['guerrero','bosque',1.35,.46,.66,0,['club',.82,.42,.62,0]],escudo:['guerrero','bosque',1.35,.36,.66,0,['shield',.74,.56,.7,0]],gritoE:['guerrero','volcan',1.6,.45,.78,0,['furia',.84,.36,.46,0]],vmord:['vibora','bosque',1.5,.45,.72,0,['poison',.84,.42,.42,0],['poison',.7,.8,.22,0]],enros:['vibora','bosque',1.1,.42,.56,0,['escudo',.8,.55,.5,0]],
    robaE:['mono','bosque',1.25,.42,.62,0,['energia',.8,.4,.5,0]],fruta:['mono','bosque',1.5,.5,.68,0],robaC:['mono','tundra',1.25,.42,.62,0,['descarte',.8,.45,.55,0]],burla:['mono','volcan',1.7,.45,.82,0,['debil',.84,.34,.46,0]],capa:['escarabajo','tundra',1.05,.45,.56,0,['escudo',.84,.42,.46,0]],pinza:['escarabajo','bosque',1.6,.5,.62,0],
    chupa:['murcielago','volcan',1.15,.45,.5,0,['heart',.84,.68,.34,0]],chillo:['murcielago','tundra',1.15,.42,.5,0,['debil',.84,.42,.46,0]],maldE:['chaman','bosque',1.45,.38,.72,0,['elite',.78,.46,.6,0]],rayo:['chaman','tundra',1.45,.38,.72,0,['debil',.78,.45,.62,0]],curaE:['chaman','bosque',1.45,.38,.72,0,['heart',.78,.46,.5,0],['herb',.9,.74,.28,0]],
    zarp:['tigre','bosque',1.3,.42,.62,0,['claw',.74,.45,.72,0]],zarps:['tigre','volcan',1.3,.4,.62,0,['claw',.55,.35,.42,0],['claw',.72,.55,.42,0],['claw',.88,.35,.42,0]],abrazo:['oso','bosque',1.75,.5,.8,0],hiber:['oso','tundra',1.3,.4,.62,0,['heart',.8,.42,.42,0]],
    jgarr:['jefe','volcan',1.45,.45,.68,0,['stone',.84,.7,.36,0]],jesc:['jefe','bosque',1.4,.38,.68,0,['shield',.76,.55,.72,0]],jdob:['jefe','volcan',1.4,.38,.68,0,['club',.7,.4,.5,-15],['club',.86,.6,.5,15]],piso:['mamut','bosque',1.75,.52,.42,0,['stone',.12,.82,.24,0],['stone',.88,.84,.28,30]],barr:['mamut','tundra',1.4,.55,.68,0,['wind',.15,.24,.36,180]],lana:['mamut','tundra',2.3,.3,.7,0],lava:['mamutL','volcan',1.4,.56,.62,0,['quema',.15,.42,.46,0],['quema',.12,.8,.28,0]]};
  for(const n in CO){const[s,bg,h,x,y,fl,...fx]=CO[n];await art(/^[kh]_|^e_/.test(n)?n:'e_'+n,await scene(bg,[[f(s[0]==='+'?s.slice(1):SPR[s][0]),h,x,y,fl,0],...fx.map(([i,a,b,z,r])=>[ICB[i],z,a,b,0,r])]))}
  await art('e_piso2',await scene('tundra',[[f(SPR.mamut[0]),.85,.2,.45,0,0],[f(SPR.mamut[0]),.85,.82,.45,1,0],[f(SPR.mamut[0]),1.25,.5,.62,0,0]]));
}
async function scene(bg,layers){
  const base=await sharp(f(BG[bg])).extract({left:300,top:330,width:936,height:620}).resize(CW,CH).modulate({brightness:.5,saturation:.9}).composite([{input:{create:{width:CW,height:CH,channels:4,background:{r:60,g:15,b:95,alpha:.42}}}}]).png().toBuffer();
  const cmp=[];for(const[src,h,x,y,fl,rot]of layers){let s=sharp(await clean(src));if(fl)s=s.flop();if(rot)s=sharp(await s.png().toBuffer()).rotate(rot,{background:{r:0,g:0,b:0,alpha:0}});const b=await sharp(await s.png().toBuffer()).resize({height:Math.round(h*CH)}).png().toBuffer();const m=await sharp(b).metadata();
    let L=Math.round(x*CW-m.width/2),T=Math.round(y*CH-m.height/2);const cl=Math.max(0,-L),ct=Math.max(0,-T),cw=Math.min(m.width-cl,CW-Math.max(0,L)),ch=Math.min(m.height-ct,CH-Math.max(0,T));if(cw<2||ch<2)continue;cmp.push({input:await sharp(b).extract({left:cl,top:ct,width:cw,height:ch}).png().toBuffer(),left:Math.max(0,L),top:Math.max(0,T)})}
  return sharp(base).composite(cmp).png().toBuffer()}

/* ---------- hoja de interfaz (Recursos_de_interfaz): piezas sueltas sin el fondo blanco ---------- */
async function kit(){
  const{data:d,info:{width:w,height:h}}=await raw(sharp(f('Recursos_de_interfaz')));const seen=new Uint8Array(w*h),q=[];
  for(let x=0;x<w;x++)q.push(x,(h-1)*w+x);for(let y=0;y<h;y++)q.push(y*w,y*w+w-1);
  const nw=i=>Math.min(d[i*4],d[i*4+1],d[i*4+2])>200;while(q.length){const i=q.pop();if(seen[i]||!nw(i))continue;seen[i]=1;d[i*4+3]=0;const x=i%w;if(x)q.push(i-1);if(x<w-1)q.push(i+1);if(i>=w)q.push(i-w);if(i<w*(h-1))q.push(i+w)}
  // borde: lo claro que toca lo transparente se oscurece para que no quede halo
  for(let i=w;i<w*(h-1);i++)if(d[i*4+3]&&(!d[(i-1)*4+3]||!d[(i+1)*4+3]||!d[(i-w)*4+3]||!d[(i+w)*4+3])&&Math.min(d[i*4],d[i*4+1],d[i*4+2])>90){d[i*4]=24;d[i*4+1]=20;d[i*4+2]=37}
  const all=await png(d,w,h);const cut=(l,t,W,H)=>sharp(all).extract({left:l,top:t,width:W,height:H}).png().toBuffer();
  const P={u_btn:[27,11,268,77],u_gold:[313,11,261,77],u_brown:[591,11,258,77],u_gray:[866,11,240,77],u_slot:[1500,20,63,63],u_piedra:[1123,226,311,219],u_cuero:[1443,235,320,222],u_x:[1413,506,80,74],u_gear:[1538,677,197,153]};
  for(const k in P){let b=await cut(...P[k]);if(k==='u_x')b=await clean(await sharp(b).composite([{input:Buffer.from('<svg width="80" height="74"><circle cx="40" cy="37" r="36.5"/></svg>'),blend:'dest-in'}]).png().toBuffer());await save(k,b,P[k][2])}
  // botones de color de los paneles: se quita el pergamino que asoma en las esquinas
  for(const[k,r]of Object.entries({u_red:[681,770,157,65],u_green:[850,770,155,65],u_orange:[1223,764,171,71]})){const{data:e,info:{width:a,height:c}}=await raw(sharp(await cut(...r)));const z=new Uint8Array(a*c),s=[];for(let x=0;x<a;x++)s.push(x,(c-1)*a+x);for(let y=0;y<c;y++)s.push(y*a,y*a+a-1);
    while(s.length){const i=s.pop();if(z[i]||e[i*4]+e[i*4+1]<230)continue;z[i]=1;e[i*4+3]=0;const x=i%a;if(x)s.push(i-1);if(x<a-1)s.push(i+1);if(i>=a)s.push(i-a);if(i<a*(c-1))s.push(i+a)}await save(k,await clean(await png(e,a,c)),a)}
  // barras: se vacía el relleno pintado para que el juego dibuje el suyo
  for(const[k,t]of[['u_vida',11],['u_ener',105]]){const H=k==='u_vida'?84:92;const b=await cut(1128,t,346,H);const r=await raw(sharp(b));const x0=104,x1=312;for(let y=0;y<H;y++)for(let x=x0;x<x1;x++){const j=(y*r.info.width+x)*4,[a,g,bl]=[r.data[j],r.data[j+1],r.data[j+2]];const c=k==='u_vida'?(a>g*1.9&&a>60&&bl<g*1.5+40&&g<130):(bl>a*1.25&&bl>60);if(c||(y>H*.34&&y<H*.64)){r.data[j]=34;r.data[j+1]=16;r.data[j+2]=24;r.data[j+3]=255}}await save(k,await png(r.data,r.info.width,H),346)}
  // pergamino liso para rellenar paneles
  const i=await sharp(all).extract({left:690,top:585,width:300,height:170}).flatten({background:'#ecd2a0'}).webp({quality:85}).toFile(OUT+'u_papel.webp');SZ.u_papel=[i.width,i.height,1];
}

/* ---------- objetos del equipo: la misma pieza que se ve puesta en el héroe (el color de rareza lo pone el juego) ---------- */
async function items(){
  const bg=async()=>sharp(Buffer.from('<svg width="200" height="200"><defs><radialGradient id="g"><stop offset="0" stop-color="#8a5cc0"/><stop offset="1" stop-color="#33184f"/></radialGradient></defs><rect width="200" height="200" fill="url(#g)"/></svg>')).png().toBuffer();
  const L={garrote:ICB.club,lanza:ICB.spear,hacha:ICB.axe,hueso:ICB.bone};for(const k of['craneo','plumas','cuernos','lobo','oso','costillas','colmillos','ambar','sol'])L[k]=OUT+'L_'+k+'.webp';
  for(const k in L){const b=await sharp(await clean(L[k])).resize(168,168,{fit:'inside'}).png().toBuffer();await save('o_'+k,await sharp(await bg()).composite([{input:b}]).png().toBuffer(),40)}
}
(async()=>{
  const only=process.argv.slice(2);const step=async(n,fn)=>{if(only.length&&!only.includes(n))return;const t=Date.now();await fn();console.log(n,((Date.now()-t)/1000).toFixed(1)+'s')};
  await icons();await Promise.all([step('hero',hero),step('sprites',sprites),step('bgs',bgs),step('cards',cards),step('kit',kit)]);await step('items',items);
  const ix=path.join(R,'art/medidas.json'),old=only.length&&fs.existsSync(ix)?JSON.parse(fs.readFileSync(ix,'utf8')):{};fs.writeFileSync(ix,JSON.stringify({...old,...SZ}));console.log(Object.keys(SZ).length,'dibujos');
})();
