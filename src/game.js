
{
const $=id=>document.getElementById(id);
const ART=JSON.parse($('artsz').textContent);
const SRC=n=>'art/'+n+'.webp';
const DS=n=>{const a=ART[n]||[16,16],u=a[2]||1;return [a[0]*u,a[1]*u]};
const img=(n,sc,cls='',st='')=>{const d=DS(n);return `<img class="px ${cls}" src="${SRC(n)}" width="${Math.round(d[0]*sc)}" height="${Math.round(d[1]*sc)}" style="${st}" alt="">`};
const ico=(n,sc=2)=>img('i_'+n,sc);
function heroHTML(sc,cls=''){const wb=S.eq.arma&&ART['hero_'+S.eq.arma]?'hero_'+S.eq.arma:'hero';const a=DS(wb);const ls=['cuerpo','collar','cabeza'].concat(wb==='hero'?['arma']:[]).map(k=>S.eq[k]&&ITEMS[S.eq[k]].L).filter(l=>l&&ART[l]);
  return `<div class="hero ${cls}" style="width:${Math.round(a[0]*sc)}px;height:${Math.round(a[1]*sc)}px">${img(wb,sc)}${ls.map(l=>img(l,sc)).join('')}</div>`}
const frontHTML=sc=>ART.hero_frente?`<div class="hero" style="width:${DS('hero_frente')[0]*sc}px;height:${DS('hero_frente')[1]*sc}px">${img('hero_frente',sc)}</div>`:heroHTML(sc);

/* ---------- sound & music ---------- */
let AC=null,muted=false,mus=null;
function ac(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}return AC}
function tone(f,d=.08,type='square',v=.06,slide=0,when=0){
  if(muted||!ac())return;
  try{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+when;
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02)}catch(e){}
}
function noise(d=.1,v=.08){if(muted||!ac())return;try{const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=AC.createBufferSource(),g=AC.createGain();g.gain.value=v;s.buffer=b;s.connect(g).connect(AC.destination);s.start()}catch(e){}}
const sfx={
  card:()=>tone(660,.05,'square',.04,300),deal:()=>tone(900,.03,'triangle',.025,200),
  hit:()=>{noise(.08,.1);tone(160,.12,'sawtooth',.07,-110)},big:()=>{noise(.18,.16);tone(90,.25,'sawtooth',.1,-60)},
  block:()=>tone(240,.1,'triangle',.08,-80),heal:()=>{tone(520,.08,'triangle',.06,200);tone(780,.1,'triangle',.05,0,.07)},
  hurt:()=>{noise(.1,.1);tone(140,.18,'sawtooth',.08,-100)},flip:()=>tone(300,.06,'triangle',.05,500),
  win:()=>[523,659,784,1046].forEach((f,i)=>tone(f,.14,'square',.05,0,i*.09)),lose:()=>[392,330,262,196].forEach((f,i)=>tone(f,.2,'triangle',.07,0,i*.14)),
  buy:()=>[440,660,880].forEach((f,i)=>tone(f,.08,'square',.05,0,i*.06)),combo:n=>tone(400+n*80,.06,'square',.04),no:()=>tone(120,.08,'square',.05),
  banner:()=>{tone(330,.1,'square',.05);tone(495,.14,'square',.05,0,.1)},poison:()=>tone(200,.2,'sine',.06,-120)
};
const SONGS=[[0,3,7,10],[0,2,7,9],[0,1,5,7]];
function oldMusic(on,t=0){clearInterval(mus);mus=null;if(!on||muted)return;let i=0;const sc=SONGS[t]||SONGS[0],base=[110,98,92][t]||110;
  mus=setInterval(()=>{if(muted||!AC)return;const n=sc[i%4]+(i%8>=4?12:0);tone(base*2**(n/12)*2,.12,'square',.018);if(i%4===0)tone(base*2**(sc[(i/4|0)%4]/12),.3,'triangle',.04);i++},200)}

const musicFiles=['aldea_marvic_v11','caceria_marvic_v11','caceria_marvic_v11','caceria_marvic_v11'];let musicPlayer=null,musicIndex=-1,musicEnabled=false;
const fxCache={};const fxFiles={card:'jugar',deal:'robar',hit:'golpe',big:'golpe',block:'bloqueo',win:'victoria',lose:'derrota',combo:'combo'};
function soundFx(name){if(muted||typeof Audio==='undefined')return false;try{const src=fxCache[name]||(fxCache[name]=new Audio('art/audio/'+name+'.wav'));const a=src.cloneNode();a.volume=name==='robar'?.34:name==='combo'?.16:.58;a.play().catch(()=>{});return true}catch{return false}}
for(const [fn,name] of Object.entries(fxFiles)){const fallback=sfx[fn];sfx[fn]=(...args)=>{if(!soundFx(name))fallback(...args)}}
function music(on,t=0){clearInterval(mus);mus=null;musicEnabled=on&&!muted;if(typeof Audio==='undefined'){oldMusic(on,t);return}if(!musicEnabled){musicPlayer?.pause();return}const index=Math.max(0,Math.min(3,t));try{if(index!==musicIndex||!musicPlayer){musicPlayer?.pause();musicPlayer=new Audio('art/audio/'+musicFiles[index]+'.ogg');musicPlayer.loop=true;musicPlayer.volume=.54;musicIndex=index}if(!document.hidden)musicPlayer.play().catch(()=>{})}catch{oldMusic(on,t)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)musicPlayer?.pause();else if(musicEnabled&&!muted)musicPlayer?.play().catch(()=>{})});
/* ---------- data ---------- */
const RES=[['c','meat','Carne'],['m','log','Madera'],['p','stone','Piedra'],['h','bone','Hueso']];
// player cards: f = effects
const CARDS={
 garrote:{n:'Garrotazo',t:'atk',c:1,ic:'club',v:[6],u:[9],d:'Daño {0}'},
 piedra:{n:'Pedrada',t:'atk',c:1,ic:'stone',v:[4,1],u:[6,1],d:'Daño {0}. Roba {1}'},
 doble:{n:'Golpe doble',t:'atk',c:1,ic:'club',v:[3,2],u:[5,2],d:'Daño {0} ×{1}',r:0},
 antorcha:{n:'Antorcha',t:'atk',c:1,ic:'flame',v:[3,3],u:[4,5],d:'Daño {0}. Quema {1}'},
 colmillo:{n:'Colmillo',t:'atk',c:0,ic:'bone',v:[3],u:[5],d:'Daño {0}'},
 lanza:{n:'Lanza',t:'atk',c:2,ic:'spear',v:[12],u:[16],d:'Rompe el bloqueo. Daño {0}',r:1},
 hacha:{n:'Hacha de piedra',t:'atk',c:2,ic:'axe',v:[9,5],u:[12,7],d:'Daño {0}. Bloqueo {1}',r:1},
 boleadora:{n:'Boleadora',t:'atk',c:1,ic:'stone',v:[4,2],u:[6,3],d:'Daño {0}. Débil {1}',r:1},
 embestida:{n:'Embestida',t:'atk',c:1,ic:'shield',v:[2],u:[6],d:'Daño = tu bloqueo +{0}',r:1},
 frenesi:{n:'Frenesí',t:'atk',c:1,ic:'claw',v:[3],u:[4],d:'Daño {0} por cada carta jugada este turno',r:1},
 lluvia:{n:'Lluvia de piedras',t:'atk',c:2,ic:'stone',v:[3,4],u:[4,4],d:'Daño {0} ×{1}',r:1},
 mazazo:{n:'Mazazo',t:'atk',c:3,ic:'club',v:[22],u:[30],d:'Daño {0}',r:2},
 cuero:{n:'Piel de oso',t:'def',c:1,ic:'shield',v:[5],u:[8],d:'Bloqueo {0}'},
 esquiva:{n:'Esquivar',t:'def',c:1,ic:'wind',v:[4,1],u:[6,1],d:'Bloqueo {0}. Roba {1}'},
 contra:{n:'Contraataque',t:'def',c:1,ic:'shield',v:[5,3],u:[7,5],d:'Bloqueo {0}. Espinas {1} este turno'},
 trampa:{n:'Trampa de púas',t:'def',c:1,ic:'trap',v:[5],u:[8],d:'Anula el próximo golpe y devuelve {0}',r:1},
 muralla:{n:'Muralla de mamut',t:'def',c:2,ic:'shield',v:[11],u:[15],d:'Bloqueo {0} que se conserva',r:1},
 grito:{n:'Grito de guerra',t:'skl',c:0,ic:'up',v:[1],u:[2],d:'+{0} Furia. Se gasta',ex:1},
 hierbas:{n:'Hierbas',t:'skl',c:1,ic:'herb',v:[4],u:[7],d:'Cura {0} y quita el veneno'},
 asado:{n:'Carne asada',t:'skl',c:1,ic:'meat',v:[8],u:[12],d:'Cura {0}. Se gasta',ex:1},
 danza:{n:'Danza tribal',t:'skl',c:0,ic:'drum',v:[2],u:[3],d:'Roba {0}. Se gasta',ex:1,r:1},
 tambor:{n:'Tambor',t:'skl',c:0,ic:'drum',v:[0],u:[0],d:'Tu próxima carta cuesta 0',r:1},
 afilar:{n:'Afilar',t:'skl',c:1,ic:'axe',v:[3],u:[5],d:'Garrotazos +{0} esta pelea. Se gasta',ex:1,r:1},
 ojo:{n:'Ojo del chamán',t:'skl',c:0,ic:'eye',v:[1],u:[1],d:'Revela la próxima carta rival. Roba {0}',r:1},
 incendio:{n:'Incendio',t:'skl',c:2,ic:'flame',v:[8],u:[12],d:'Quema {0}',r:2},
 pintura:{n:'Pintura de guerra',t:'skl',c:1,ic:'paint',v:[3,1],u:[5,1],d:'+{0} Racha. Roba {1}',r:2},
 totem:{n:'Tótem del sol',t:'pow',c:1,ic:'sun',v:[1],u:[1],uc:0,d:'+{0} energía por turno. Se gasta',ex:1,r:2},
 cardo:{n:'Espinas de cardo',t:'pow',c:1,ic:'feather',v:[2],u:[3],d:'Espinas {0} esta pelea. Se gasta',ex:1,r:1},
 rugido:{n:'Rugido',t:'pow',c:1,ic:'up',v:[3],u:[4],d:'+{0} Furia. Se gasta',ex:1,r:2},
 brasa:{n:'Brasa viva',t:'skl',c:0,ic:'flame',v:[2],u:[3],d:'Quema {0}. Se gasta',ex:1,r:0,v5:1},
 avivar:{n:'Avivar',t:'skl',c:1,ic:'flame',v:[2,3],u:[3,4],d:'Quema {0} + hasta {1} de la Quema actual',r:1,v5:1},
 lanza_ignea:{n:'Lanza ígnea',t:'atk',c:2,ic:'spear',v:[8,4],u:[11,5],d:'Daño {0}. Quema {1}',r:2,v5:1},
 ascendente:{n:'Golpe ascendente',t:'atk',c:1,ic:'club',v:[6,3],u:[8,4],d:'Daño {0}. +{1} tras 2 cartas',r:0,v5:1},
 rugido_cazador:{n:'Rugir en la caza',t:'skl',c:1,ic:'up',v:[2,1],u:[3,1],d:'+{0} Furia. Roba {1}. Se gasta',ex:1,r:1,v5:1},
 torbellino:{n:'Torbellino',t:'atk',c:2,ic:'bone',v:[4,3,1],u:[5,3,1],d:'Daño {0}×{1}. +{2}/golpe tras 2 cartas',r:2,v5:1},
 guardia:{n:'Guardia firme',t:'def',c:1,ic:'shield',v:[4,3],u:[6,4],d:'Bloqueo {0}. +{1} si anuncia ataque',r:0,v5:1},
 pua:{n:'Coraza de púas',t:'def',c:1,ic:'trap',v:[4,1],u:[6,2],d:'Bloqueo {0}. Espinas {1} (pelea). Se gasta',ex:1,r:1,v5:1},
 fortaleza:{n:'Fortaleza ancestral',t:'def',c:2,ic:'shield',v:[11,3],u:[15,4],d:'Retén {0} bloqueo. Espinas {1} (turno)',r:2,v5:1},
 martillo_esquirlas:{n:'Martillo de esquirlas',t:'atk',c:1,ic:'club',v:[5,5],u:[7,7],d:'Daño {0}. +{1} si tiene bloqueo',r:0,v5:1},
 maldicion:{n:'Maldición',t:'cur',c:1,ic:'skull',v:[0],u:[0],d:'No hace nada. Juégala para quitarla',ex:1,r:9}
};
const START=['garrote','garrote','garrote','garrote','piedra','cuero','cuero','cuero','contra','hierbas'];
// enemy cards: t atk/def/skl
const EC={
 mord:{n:'Mordisco',t:'atk',ic:'claw',a:6},desg:{n:'Desgarrar',t:'atk',ic:'claw',a:3,x:2},aull:{n:'Aullido',t:'skl',ic:'up',fu:1},
 helado:{n:'Aliento helado',t:'atk',ic:'wind',a:4,wk:1},
 emb:{n:'Embestida',t:'atk',ic:'up',a:9},hoc:{n:'Hocicazo',t:'atk',ic:'stone',a:5},pez:{n:'Pezuñas firmes',t:'def',ic:'shield',b:6},carga:{n:'Carga',t:'skl',ic:'up',chg:1},
 brasa:{n:'Brasas',t:'atk',ic:'flame',a:4,brn:3},
 garr:{n:'Garrotazo',t:'atk',ic:'club',a:7},escudo:{n:'Guardia de cuero',t:'def',ic:'shield',a:3,b:6},gritoE:{n:'Grito de guerra',t:'skl',ic:'up',fu:2},
 lanzaE:{n:'Lanza arrojada',t:'atk',ic:'spear',a:8},lanzas:{n:'Lanzas de la tribu',t:'atk',ic:'spear',a:4,x:3},
 vmord:{n:'Mordida venenosa',t:'atk',ic:'poison',a:3,psn:3},vesc:{n:'Escupir veneno',t:'skl',ic:'poison',psn:4},enros:{n:'Enroscarse',t:'def',ic:'shield',b:6},
 robaE:{n:'Robar energía',t:'atk',ic:'claw',a:3,sap:1},fruta:{n:'Lanzar fruta',t:'atk',ic:'stone',a:4},robaC:{n:'Robar carta',t:'skl',ic:'claw',thief:1},burla:{n:'Burla',t:'skl',ic:'skull',wk:2},
 capa:{n:'Caparazón',t:'def',ic:'shield',b:12,keep:1},pinza:{n:'Pinza',t:'atk',ic:'claw',a:7},
 chupa:{n:'Chupar sangre',t:'atk',ic:'heart',a:3,x:2,drain:1},chillo:{n:'Chillido',t:'skl',ic:'wind',wk:2},
 maldE:{n:'Maldición',t:'skl',ic:'skull',curse:1},rayo:{n:'Rayo de sombra',t:'atk',ic:'eye',a:6},curaE:{n:'Curación',t:'skl',ic:'heart',heal:8},
 zarp:{n:'Zarpazo',t:'atk',ic:'claw',a:9},zarps:{n:'Zarpazos',t:'atk',ic:'claw',a:4,x:3},rugE:{n:'Rugido',t:'skl',ic:'skull',wk:2,fu:1},
 abrazo:{n:'Abrazo de oso',t:'atk',ic:'claw',a:12},hiber:{n:'Hibernar',t:'def',ic:'heart',b:8,heal:8},
 jgarr:{n:'Garrotazo del jefe',t:'atk',ic:'club',a:10},jesc:{n:'Guardia del jefe',t:'def',ic:'shield',b:10},jdob:{n:'Golpe doble',t:'atk',ic:'club',a:5,x:2},
 piso:{n:'Pisotón',t:'atk',ic:'up',a:14},barr:{n:'Barritar',t:'skl',ic:'skull',wk:2,fu:1},lana:{n:'Lana gruesa',t:'def',ic:'pelt',b:14,keep:1},piso2:{n:'Estampida',t:'atk',ic:'up',a:18},
 lava:{n:'Escupir lava',t:'atk',ic:'flame',a:6,brn:4}
};
const ecCost=c=>c.c!=null?c.c:(c.a>=12||c.b>=12?3:(c.x||c.a>=5||c.heal||c.b>=10||(c.a&&(c.psn||c.brn||c.wk||c.drain||c.sap)))?2:1);
const FOES={
 lobo:{n:'Lobo gris',s:'lobo',hp:14,k:'a',d:['mord','mord','desg','aull']},
 loboB:{n:'Lobo de nieve',s:'loboB',hp:16,k:'a',d:['mord','desg','helado','aull']},
 jabali:{n:'Jabalí',s:'jabali',hp:24,k:'a',d:['emb','hoc','pez','carga']},
 jabaliF:{n:'Jabalí de brasa',s:'jabaliF',hp:24,k:'a',d:['emb','brasa','carga','hoc']},
 guerrero:{n:'Guerrero Hueso',s:'guerrero',hp:22,k:'t',d:['garr','escudo','gritoE','garr']},
 guerreroB:{n:'Guerrero Escarcha',s:'guerreroB',hp:24,k:'t',d:['garr','escudo','helado','gritoE']},
 guerreroF:{n:'Guerrero Ceniza',s:'guerreroF',hp:26,k:'t',d:['garr','brasa','gritoE','garr']},
 lanzador:{n:'Lanzador',s:'lanzador',hp:16,k:'t',d:['lanzaE','lanzaE','escudo']},
 chaman:{n:'Chamán rival',s:'chaman',hp:20,k:'t',d:['maldE','rayo','curaE','burla']},
 vibora:{n:'Víbora del pantano',s:'vibora',hp:16,k:'a',d:['vmord','vesc','enros','vmord']},
 viboraB:{n:'Víbora de cristal',s:'viboraB',hp:22,k:'a',d:['vmord','vesc','vesc','enros']},
 mono:{n:'Mono ladrón',s:'mono',hp:16,k:'a',d:['robaE','fruta','robaC','burla']},
 escarabajo:{n:'Escarabajo coraza',s:'escarabajo',hp:22,k:'a',d:['capa','pinza','pinza','capa']},
 escarabajoF:{n:'Escarabajo de lava',s:'escarabajoF',hp:26,k:'a',d:['capa','pinza','brasa']},
 murcielago:{n:'Murciélago',s:'murcielago',hp:14,k:'a',d:['chupa','chupa','chillo']},
 murcielagoB:{n:'Murciélago de hielo',s:'murcielagoB',hp:16,k:'a',d:['chupa','helado','chillo']},
 tigre:{n:'Dientes de sable',s:'tigre',hp:42,k:'a',el:1,d:['zarp','zarps','rugE','carga','mord']},
 tigreF:{n:'Tigre de ceniza',s:'tigreF',hp:44,k:'a',el:1,d:['zarp','zarps','brasa','carga','rugE']},
 oso:{n:'Oso cavernario',s:'oso',hp:50,k:'a',el:1,d:['abrazo','carga','hiber','zarp']},
 osoB:{n:'Oso polar',s:'osoB',hp:54,k:'a',el:1,d:['abrazo','helado','hiber','carga','zarp']},
 jefe:{n:'Jefe Colmillo Rojo',s:'jefe',hp:82,k:'t',boss:1,d:['jgarr','gritoE','jesc','jdob'],p2:{at:.5,txt:'¡El jefe llama a su tribu!',add:['lanzas','lanzas','gritoE'],env:'tambores'}},
 mamut:{n:'Mamut lanudo',s:'mamut',hp:102,k:'a',boss:1,d:['piso','carga','barr','lana','piso'],p2:{at:.5,txt:'¡El mamut entra en estampida!',add:['piso2','carga'],env:'avalancha'}},
 mamutL:{n:'Mamut de lava',s:'mamutL',hp:120,k:'a',boss:1,d:['piso','lava','carga','lana','barr'],p2:{at:.5,txt:'¡El volcán despierta!',add:['piso2','lava'],env:'erupcion'}}
};
const ENV={
 viento:{n:'Viento del bosque',d:'Cada 3 turnos robas 1 carta más'},
 ventisca:{n:'Ventisca',d:'Cada 3 turnos los dos pierden el bloqueo y reciben 2 de daño'},
 ceniza:{n:'Lluvia de ceniza',d:'Cada 3 turnos los dos reciben Quema 3'},
 tambores:{n:'Tambores de guerra',d:'Cada turno el jefe gana 1 Furia'},
 avalancha:{n:'Avalancha',d:'Cada turno los dos reciben 3 de daño'},
 erupcion:{n:'Erupción',d:'Cada turno los dos reciben Quema 2'}
};
const TERR=[
 {n:'Bosque Verde',sky:['#160c38','#4a1a6a','#8a2a6a'],mt:['#2a1858','#173a4a'],gr:['#1c5a40','#123e2e','#2a7050'],tr:'#0a3a30',hm:1,dm:1,lm:1,env:'viento',amb:'bosque',
  norm:[['lobo'],['jabali'],['guerrero'],['vibora'],['mono'],['lobo','lobo'],['lanzador']],el:[['tigre'],['oso']],boss:['jefe']},
 {n:'Tundra Helada',sky:['#081232','#1c3c7a','#3a7ac0'],mt:['#4a6aa8','#9ac0e8'],gr:['#4a7ab8','#36609a','#6a9ad0'],tr:'#1c3a6a',hm:1.3,dm:1.25,lm:1.7,env:'ventisca',amb:'tundra',
  norm:[['loboB'],['escarabajo'],['guerreroB'],['chaman'],['murcielagoB','murcielagoB'],['loboB','loboB'],['mono']],el:[['osoB'],['tigre']],boss:['mamut']},
 {n:'Volcán Rugiente',sky:['#1a0610','#5a0e1a','#c0301a'],mt:['#3a0a14','#1c0608'],gr:['#3a1410','#220a08','#5a2014'],tr:'#ff8c1a',hm:1.55,dm:1.45,lm:2.5,env:'ceniza',amb:'volcan',
  norm:[['jabaliF'],['escarabajoF'],['guerreroF'],['viboraB'],['murcielago','murcielago'],['chaman','guerreroF']],el:[['tigreF'],['oso']],boss:['mamutL']}
];
const ITEMS={
 garrote:{n:'Garrote de roble',sl:'arma',ic:'club',t:-1,d:l=>'Tu arma de siempre',L:'L_garrote'},
 hueso:{n:'Garrote de hueso',sl:'arma',ic:'bone',t:0,d:l=>`+${l} daño en cada golpe`,L:'L_hueso'},
 lanza:{n:'Lanza de sílex',sl:'arma',ic:'spear',t:1,d:l=>`Tu primer golpe de cada turno hace +${2+2*l}`,L:'L_lanza'},
 hacha:{n:'Hacha de obsidiana',sl:'arma',ic:'axe',t:2,d:l=>`+${1+l} daño en cada golpe`,L:'L_hacha'},
 craneo:{n:'Casco de cráneo',sl:'cabeza',ic:'skull',t:0,d:l=>`Empiezas cada pelea con ${3+2*l} bloqueo`,L:'L_craneo'},
 plumas:{n:'Penacho de plumas',sl:'cabeza',ic:'feather',t:1,d:l=>`Robas ${l} carta${l>1?'s':''} más en tu primer turno`,L:'L_plumas'},
 cuernos:{n:'Cuernos de bisonte',sl:'cabeza',ic:'horn',t:2,d:l=>`Empiezas cada pelea con ${l} Furia`,L:'L_cuernos'},
 lobo:{n:'Piel de lobo',sl:'cuerpo',ic:'pelt',t:0,d:l=>`+${4+4*l} vida máxima`,L:'L_lobo'},
 costillas:{n:'Coraza de hueso',sl:'cuerpo',ic:'bone',t:1,d:l=>`Ganas ${1+2*l} bloqueo al empezar cada turno`,L:'L_costillas'},
 oso:{n:'Piel de oso',sl:'cuerpo',ic:'pelt',t:2,d:l=>`+${8+8*l} vida máxima y Espinas ${l}`,L:'L_oso'},
 colmillos:{n:'Collar de colmillos',sl:'collar',ic:'neck',t:0,d:l=>`La racha empieza en ${l} cada turno`,L:'L_colmillos'},
 ambar:{n:'Collar de ámbar',sl:'collar',ic:'neck',t:1,d:l=>`Curas ${3+2*l} al ganar cada pelea y resistes ${l} de veneno`,L:'L_ambar'},
 sol:{n:'Disco del sol',sl:'collar',ic:'sun',t:2,d:l=>`+${l>=3?2:1} energía en tu primer turno${l>=2?', +1 carta':''}`,L:'L_sol'}
};
const SLOTS=[['arma','Arma'],['cabeza','Cabeza'],['cuerpo','Cuerpo'],['collar','Collar']];
const FORGE={p:21,m:16,h:8};const upCost=l=>({p:Math.ceil(12*l*1.5**(l-1)),m:Math.ceil(9*l*1.5**(l-1)),h:Math.ceil(5*l*1.5**(l-1))});const JERKY=10;
const C125=(b,l)=>Math.round(b*l*1.37**l);
const rankCost=(b,l)=>Math.ceil(b*l*1.18*1.5**(l-1));
const BLD=[
 {id:'hoguera',n:'Hoguera',s:'b_fire',max:8,x:46,row:0,cost:l=>({c:C125(8,l),m:C125(6,l)}),fx:l=>`Vida máxima ${40+8*l}`},
 {id:'choza',n:'Choza del chamán',s:'b_hut',max:3,x:16,row:0,cost:l=>({c:rankCost(8,l),h:rankCost(3,l)}),fx:l=>['Sin efecto aún','Eliges entre 4 cartas de botín','Además curas 6 al ganar cada pelea','Además empiezas cada cacería eligiendo una carta rara'][l]},
 {id:'totem',n:'Tótem del sol',s:'b_totem',max:3,x:86,row:0,cost:l=>({c:rankCost(8,l),p:rankCost(8,l),h:rankCost(4,l)}),fx:l=>['Sin efecto aún','+1 energía en tu primer turno','Además manos de 5 cartas','En Volcán, +1 energía en turnos impares'][l]},
 {id:'muro',n:'Empalizada',s:'b_wall',max:6,x:20,row:1,cost:l=>({m:C125(12,l),p:C125(5,l)}),fx:l=>`Empiezas cada pelea con ${3*l} bloqueo`},
 {id:'taller',n:'Taller de piedra',s:'b_forge',max:3,x:53,row:1,cost:l=>({p:rankCost(12,l),m:rankCost(6,l),h:l>1?rankCost(2,l):0}),fx:l=>['Sin efecto aún','Desbloquea Brasa viva y Guardia firme; botín poco común desde temprano','Desbloquea cartas nuevas tras descubrir Tundra; botín raro','Desbloquea Lanza ígnea y Torbellino en Tundra; Fortaleza ancestral en Volcán'][l]},
 {id:'despensa',n:'Despensa',s:'b_rack',max:6,x:82,row:1,cost:l=>({c:C125(10,l),m:C125(10,l)}),fx:l=>`+${12*l}% de recursos. Llevas hasta ${Math.min(5,2+(l>>1))} carnes secas`}
];

/* ---------- save ---------- */
const KEY='tribu_fuego_v1';
const fresh=()=>({res:{c:0,m:0,p:0,h:0},lv:{hoguera:0,choza:0,totem:0,muro:0,taller:0,despensa:0},un:1,terr:0,runs:0,wins:0,sel:'hoguera',mute:false,items:['garrote'],eq:{arma:'garrote',cabeza:null,cuerpo:null,collar:null},ilv:{},jerky:0,asc:0,ascMax:0,sk:{},skEq:null,mat:'cuero'});
let S;
function save(){try{if(run&&!F&&S.active)S.active.run=snapshot(run);localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function load(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}
window.claude?.hot?.snapshot?.(()=>({save:S}));

/* ---------- helpers ---------- */
const R=n=>Math.floor(Math.random()*n),pick=a=>a[R(a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const resLine=(o,cls)=>RES.filter(([k])=>o[k]).map(([k,i])=>`<span class="${cls&&cls(k)||''}">${ico(i,2)}${o[k]}</span>`).join('');
function show(id){const next=$(id),prev=document.querySelector('.scr.on:not(#'+id+')'),was=next?.classList.contains('on'),disp=prev&&GS()?getComputedStyle(prev).display:'';document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));if(next&&!was)v18screen(prev,next,disp)}
const has=id=>Object.values(S.eq).includes(id);
const iv=id=>has(id)?(S.ilv[id]||1):0;
const TREE=[
 {id:'raiz',n:'Fuego de la tribu',ic:'flame',x:50,y:50,d:'El corazón del árbol. Ya está encendido.',cost:{},req:null,free:1},
 {id:'fu1',n:'Sangre caliente',ic:'up',x:50,y:33,d:'Empiezas cada pelea con 1 Furia',cost:{h:3,c:6},req:'raiz',r:'Fuerza'},
 {id:'fu2',n:'Piel de púas',ic:'trap',x:50,y:19,d:'Espinas 1 en toda la pelea',cost:{h:6,c:10,p:6},req:'fu1',r:'Fuerza'},
 {id:'fu3',n:'Furia ancestral',ic:'skull',x:50,y:6,d:'Empiezas cada pelea con 1 Furia más',cost:{h:10,c:14,p:10},req:'fu2',r:'Fuerza'},
 {id:'su1',n:'Cuerpo de roble',ic:'heart',x:31,y:50,d:'+6 vida máxima',cost:{h:3,m:6},req:'raiz',r:'Supervivencia'},
 {id:'su2',n:'Hierbas del claro',ic:'herb',x:17,y:50,d:'Curas 4 al ganar cada pelea',cost:{h:6,m:10,c:6},req:'su1',r:'Supervivencia'},
 {id:'su3',n:'Corazón de mamut',ic:'heart',x:4,y:50,d:'+8 vida máxima más',cost:{h:10,m:14,c:10},req:'su2',r:'Supervivencia'},
 {id:'en1',n:'Chispa',ic:'sun',x:69,y:50,d:'+1 energía en tu primer turno',cost:{h:3,p:6},req:'raiz',r:'Energía de fuego'},
 {id:'en2',n:'Manos rápidas',ic:'drum',x:83,y:50,d:'Robas una carta más en tu primer turno, hasta 5',cost:{h:6,p:10,m:6},req:'en1',r:'Energía de fuego'},
 {id:'en3',n:'Fuego que no se apaga',ic:'flame',x:96,y:50,d:'+1 energía en el tercer turno de cada pelea',cost:{h:12,p:14,m:10},req:'en2',r:'Energía de fuego'},
 {id:'be1',n:'Rastreador',ic:'meat',x:50,y:67,d:'+25% de carne en cada botín',cost:{h:3,c:6},req:'raiz',r:'Bestias'},
 {id:'be2',n:'Despensa honda',ic:'chest',x:50,y:81,d:'+1 carne seca máxima',cost:{h:6,c:10,m:6},req:'be1',r:'Bestias'},
 {id:'be3',n:'Ojo del cazador',ic:'eye',x:50,y:94,d:'Siempre ves la próxima carta del rival',cost:{h:10,c:14,p:10},req:'be2',r:'Bestias'}
];
const TP=id=>!!(S.tree&&S.tree[id]);
const jmax=()=>Math.min(6,2+(S.lv.despensa>>1)+(TP('be2')?1:0));
function skillText(key,n){
  return {fuego:'Quema '+(1+2*n),armas:'Daño '+(3+3*n)+' que ignora bloqueo',defensa:'Bloqueo '+(2+4*n),caza:'Roba '+n+(n>1?' y gana hasta 1 energía':'')}[key];
}
function treeScreen(after,active=false,id='raiz'){
  S.tree??={};
  const list=TREE.map((n,i)=>{
    if(!i)return {...n,x:50,y:50,d:active?'Equipa una habilidad. Un uso por pelea, sin gastar energía.':n.d};
    const r=Math.floor((i-1)/3),l=(i-1)%3,key=['fuego','armas','defensa','caza'][r];
    const a=[34,21,8][l];
    const pos={rank:l+1,x:r%2?100-a:a,y:r>1?100-a:a,color:['#bc4325','#4278a4','#43824c','#9557ae'][r]};
    const cost=Object.fromEntries(Object.entries(n.cost).map(([k,v])=>[k,Math.ceil(v*[1.35,1.65,2.1][l])]));
    if(!active)return {...n,...pos,cost};
    const d=skillText(key,l+1);
    return {...n,...pos,cost,key,l:l+1,n:['Fuego','Armas','Defensa','Caza'][r]+' · '+(l+1),d,r:''};
  });
  const find=k=>list.find(t=>t.id===k);
  const on=n=>n.free||(active?S.sk[n.key]>=n.l:TP(n.id));
  const can=n=>!on(n)&&on(find(n.req))&&!villageGate(n.rank||1);
  const lines=list.slice(1).map(n=>{
    const p=find(n.req),xy=`x1="${p.x}" y1="${p.y}" x2="${n.x}" y2="${n.y}"`;
    return `<line ${xy}/><line ${xy} style="--c:${n.color}" class="a ${on(n)?'on':can(n)?'nx':''}"/>`
  }).join('');
  const nodes=list.map(n=>`<button data-t="${n.id}" aria-label="${n.n}" class="tn ${n.free?'cen ':''}${on(n)?'on':can(n)?'ok':'lock'} ${id===n.id?'sel':''}" style="left:${n.x}%;top:${n.y}%;--c:${n.color||'#e59422'};${n.key?'background-image:url('+SRC('h_'+n.key+'_v6')+')':''}">${n.free?frontHTML(1):n.key?`<i>${n.l}</i>`:ico(n.ic,1.6)}</button>`).join('');
  const n=find(id);
  const o=ov(`<h2 class="v13-tree-title">Árbol de la tribu</h2><div class="tabs"><button class="btn ${active?'':'cy'}" data-tab="pas">Mejoras</button><button class="btn ${active?'cy':''}" data-tab="hab">Habilidades</button></div>
  <div class="trw"><div class="tree ${active?'hab':''}"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${nodes}</div>
  <div class="pan tinfo" id="tinfo"><h3>${n.n}</h3>${n.r||''}<p>${n.d}</p>
  ${can(n)?`<div class="cost">${resLine(n.cost)}</div><button class="btn cy" id="tbuy" ${canPay(n.cost)?'':'disabled'}>Comprar</button>`:!on(n)?(on(find(n.req))?villageGate(n.rank||1):'Compra el nivel anterior'):n.key?`<button class="btn cy" id="useSkill">${S.skEq===n.key?'Quitar':'Equipar'} · Nv ${S.sk[n.key]}</button>`:n.free?'':'Ya lo tienes'}
  <div class="loot">${resLine(S.res)}</div><button class="btn" id="ovx">Volver</button></div></div>`,'v13-ald-ui v13-tree');
  o.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.id==='ovx'){closeOv();return after?after():drawVillage()}
    if(b.dataset.tab)return treeScreen(after,b.dataset.tab==='hab');
    if(b.dataset.t)return treeScreen(after,active,b.dataset.t);
    if(b.id==='tbuy'&&can(n)&&canPay(n.cost)){
      Object.entries(n.cost).forEach(([k,v])=>S.res[k]-=v);
      if(active){S.sk[n.key]=n.l;S.skEq=n.key}else S.tree[n.id]=1;
      sfx.win();uxToast('¡'+n.n+' aprendida! '+n.d);
    }else if(b.id==='useSkill')S.skEq=S.skEq===n.key?null:n.key;
    else return;
    save();treeScreen(after,active,id);
  };
}
const AM=()=>1+.12*((run&&run.asc)||0);
const DM=()=>run?1+.06*run.step:1;
const maxHp=()=>40+8*S.lv.hoguera+(TP('su1')?6:0)+(TP('su3')?8:0)+(iv('lobo')?4+4*iv('lobo'):0)+(iv('oso')?8+8*iv('oso'):0);
const isLand=()=>innerWidth>innerHeight*1.05;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function anim(el,cls){if(!el)return;if((cls==='reveal'||cls==='show')&&reduced()){clearTimeout(el._hide);el._hide=setTimeout(()=>el.classList.remove(cls),1450);el.classList.add(cls);return}el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);el.addEventListener('animationend',()=>el.classList.remove(cls),{once:true})}
function canPay(cost){return Object.entries(cost).every(([k,v])=>S.res[k]>=v)}
function banner(txt,sub,cls=''){const b=$('banner');b.className='banner '+cls;b.innerHTML=`<b>${txt}</b>${sub?`<small>${sub}</small>`:''}`;anim(b,'show');sfx.banner()}

/* ---------- landscape ---------- */
// V18: los fondos se cargan cuando hacen falta (antes se bajaban los 16 al abrir el juego)
const BGI={};function bgNeed(n){if(!n||!ART[n])return null;if(BGI[n])return BGI[n];const i=new Image();i.decoding='async';i.fetchPriority=n.startsWith('bg_aldea')?'high':'low';i.onload=()=>{try{if($('village').classList.contains('on'))drawVillage();if(F)land($('fland'),TERR[run.t],'fight');if(run&&$('map').classList.contains('on'))drawMap();land($('tland'),TERR[0],'vill')}catch(e){}};i.src=SRC(n);BGI[n]=i;return i}
bgNeed('bg_aldea');bgNeed('bg_aldea_'+(innerWidth>innerHeight?'horizontal':'vertical')+'_nuevo');
// Align the artwork's ground edge with the gameplay plane in every orientation.
function landImg(cv,t,mode){
  const original=mode==='vill'?'bg_aldea':'bg_'+(t.amb||'bosque');
  const candidate=original+'_'+(isLand()?'horizontal':'vertical')+'_nuevo';
  const mapKey='map_'+t.amb;
  bgNeed(original);if(['fland','vland'].includes(cv.id))bgNeed(candidate);if(cv.id==='mland'){bgNeed(mapKey);bgNeed(original+'_'+(isLand()?'horizontal':'vertical')+'_nuevo')}
  const key=cv.id==='mland'&&BGI[mapKey]?.complete&&BGI[mapKey]?.naturalWidth?mapKey:['fland','vland'].includes(cv.id)&&BGI[candidate]?.complete&&BGI[candidate]?.naturalWidth?candidate:original,im=BGI[key];
  if(!im||!im.complete||!im.naturalWidth)return false;
  const W=Math.max(1,cv.clientWidth||innerWidth),H=Math.max(1,cv.clientHeight||innerHeight);cv.width=W;cv.height=H;
  const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
  const iw=im.naturalWidth,ih=im.naturalHeight;
  if(cv.id!=='vland'&&cv.id!=='fland'){
    const s=Math.max(W/iw,H/ih);c.drawImage(im,(W-iw*s)/2,cv.id==='tland'?v18TitleTop(H,ih*s):H-ih*s,iw*s,ih*s);return true;
  }
  const cut=Math.round(ih*({bg_aldea:.62,bg_bosque:.635,bg_tundra:.68,bg_volcan:.68,bg_aldea_horizontal_nuevo:.32,bg_aldea_vertical_nuevo:.28,bg_bosque_horizontal_nuevo:.41,bg_bosque_vertical_nuevo:.33,bg_tundra_horizontal_nuevo:.42,bg_tundra_vertical_nuevo:.32,bg_volcan_horizontal_nuevo:.46,bg_volcan_vertical_nuevo:.31}[key]||.65));
  let horizon;
  if(cv.id==='vland'){const r=$('scene').getBoundingClientRect();horizon=r.top+r.height*.37;}
  else{horizon=L.free*(L.lnd?.61:.61);}
  horizon=Math.round(Math.min(H-1,Math.max(1,horizon)));
  // Uniform crop: align the ground without stretching the image separately.
  const floorEnd=cv.id==='vland'?$('scene').getBoundingClientRect().bottom+45:L.free+66;
  const depth=Math.min(H-horizon,Math.max(1,floorEnd-horizon));
  const scale=Math.max(W/iw,horizon/cut,depth/(ih-cut));
  c.fillStyle='#1b111b';c.fillRect(0,0,W,H);
  c.save();c.beginPath();c.rect(0,0,W,horizon+depth);c.clip();
  c.drawImage(im,(W-iw*scale)/2,horizon-cut*scale,iw*scale,ih*scale);c.restore();
  if(horizon+depth<H){const shade=c.createLinearGradient(0,horizon+depth-46,0,horizon+depth);shade.addColorStop(0,'#1b111b00');shade.addColorStop(1,'#1b111b');c.fillStyle=shade;c.fillRect(0,horizon+depth-46,W,46);}
  return true;
}
function land(cv,t,mode){
  if(landImg(cv,t,mode))return;
  const W=160,H=Math.max(70,Math.round(160*cv.clientHeight/Math.max(1,cv.clientWidth)));
  cv.width=W;cv.height=H;const c=cv.getContext('2d');
  const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
  const mix=(a,b,k)=>{const A=p(a),B=p(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*k))})`};
  const hz=Math.round(H*(mode==='vill'?.42:.5)),band=8;
  for(let y=0;y<hz;y++){const k=y/hz,q=Math.floor(k*band)/band;c.fillStyle=k<.5?mix(t.sky[0],t.sky[1],q*2):mix(t.sky[1],t.sky[2],(q-.5)*2);c.fillRect(0,y,W,1)}
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  c.fillStyle='#fff6d8';for(let i=0;i<46;i++){const x=Math.floor(rnd()*W),y=Math.floor(rnd()*hz*.65);c.globalAlpha=.35+rnd()*.65;c.fillRect(x,y,1,1)}c.globalAlpha=1;
  const mx=Math.round(W*.8),my=Math.round(hz*.25);
  for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++)if(x*x+y*y<=49&&!((x-4)**2+(y+2)**2<=36)){c.fillStyle='#ffe9b0';c.fillRect(mx+x,my+y,1,1)}
  t.mt.forEach((col,li)=>{c.fillStyle=col;for(let x=0;x<W;x++){const h=Math.round((li?12:22)+Math.sin(x*.07+li*2)*(li?5:8)+Math.sin(x*.19+li)*3+Math.sin(x*.5));c.fillRect(x,hz-h+li*4,1,h+20)}});
  c.fillStyle=t.tr;for(let i=0;i<18;i++){const x=Math.floor(rnd()*W),b=hz+1,h=5+Math.floor(rnd()*7);
    if(t.tr==='#ff8c1a'){c.fillRect(x,b-1,4+Math.floor(rnd()*6),1);continue}
    for(let y=0;y<h;y++)c.fillRect(x-Math.floor(y/2),b-h+y,1+Math.floor(y/2)*2,1)}
  const gh=H-hz;
  for(let y=hz;y<H;y++){const k=(y-hz)/gh;c.fillStyle=k<.15?t.gr[1]:k<.5?t.gr[0]:t.gr[2]||t.gr[0];c.fillRect(0,y,W,1)}
  c.fillStyle=t.gr[1];for(let y=hz+3,k=1;y<H;y+=k+1,k++)for(let x=(y*7)%11;x<W;x+=11+k*2)c.fillRect(x,y,2+k,1);
  if(mode==='fight'){c.globalAlpha=.18;c.fillStyle='#000';const vx=W/2;for(let i=-9;i<=9;i++)for(let y=hz+1;y<H;y++){const x=Math.round(vx+i*(y-hz)*1.1);if(x>=0&&x<W)c.fillRect(x,y,1,1)}c.globalAlpha=1;
    c.fillStyle=t.gr[2]||t.gr[0];for(let i=0;i<14;i++){const x=(i*37)%W,y=H-1-((i*7)%6);c.fillRect(x,y-4,1,4);c.fillRect(x+2,y-6,1,6);c.fillRect(x+4,y-3,1,3)}}
  if(mode==='vill'){
    c.fillStyle='#6a4a2a';for(let y=hz+2;y<H;y++){const k=(y-hz)/gh;const x=Math.round(W*.46+Math.sin(y*.15)*3);const w=Math.round(3+k*14);c.fillRect(x-w/2,y,w,1)}
    c.fillStyle='#8a6a3a';for(let y=hz+4;y<H;y+=3){const k=(y-hz)/gh;const x=Math.round(W*.46+Math.sin(y*.15)*3);c.fillRect(x-1,y,2,1)}
    for(let i=0;i<10;i++){const x=(i*41+7)%W,y=hz+6+((i*23)%(gh-8));if(Math.abs(x-W*.46)<10)continue;c.fillStyle='#7a8098';c.fillRect(x,y,3,2);c.fillStyle='#4a4e64';c.fillRect(x,y+2,3,1)}
    const g=c.createRadialGradient(W*.46,H*.8,2,W*.46,H*.8,80);g.addColorStop(0,'rgba(255,140,26,.35)');g.addColorStop(1,'rgba(255,140,26,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}
}
// ==== V18 fondos ====
// Portada en PC/horizontal (tland, bg_aldea 1536x1024): antes se anclaba abajo y en pantallas
// anchas (844x390) se perdía todo el cielo y la luna. Ahora el horizonte del dibujo (~60 % de su
// alto) queda al 58 % de la pantalla, sin salirse nunca del borde de la imagen.
function v18TitleTop(H,h){return Math.round(Math.min(0,Math.max(H-h,H*.58-h*.60)))}
function ambient(el,kind){const col={bosque:'#7dff9a',tundra:'#e8f4ff',volcan:'#ff9a2a'}[kind];el.className='amb '+kind;el.innerHTML=Array.from({length:16},(_,i)=>`<i style="left:${(i*53)%100}%;top:${(i*37)%90}%;background:${col};animation-delay:-${(i*0.7)%6}s;animation-duration:${5+(i%5)}s"></i>`).join('')}

/* ---------- title ---------- */
$('title').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;if(b.dataset.m==='reset')return resetAll();ac();music(true,0);const m=b.dataset.m;if(S.active)return m==='play'?continueRun():pendingRun();
  if(m==='play'){show('village');drawVillage();if(!uxVillageIntro())startRun();return}show('village');drawVillage();if(m==='eq')equipScreen();else if(m==='tree')treeScreen();else uxVillageIntro()};
function resetAll(){const o=ov(`<h2>¿Empezar de cero?</h2><p>Se borra todo: recursos, edificios, objetos, árbol de la tribu y victorias. No se puede deshacer.</p><div class="row"><button class="btn red" id="rsy">Borrar todo</button><button class="btn" id="rsn">Cancelar</button></div>`,'lose v13-ald-ui v13-reset');
  o.onclick=e=>{if(e.target.id==='rsn'){closeOv();return}if(e.target.id!=='rsy')return;try{localStorage.removeItem(KEY)}catch(x){}S=fresh();save();run=null;F=null;closeOv();show('title');drawTitleRes();sfx.card()}}
function drawTitleRes(){const b=document.querySelector('#title .tplay');b.textContent=S.active?'CONTINUAR':'JUGAR';b.dataset.resume=String(!!S.active);const r=$('tres');if(r){r.innerHTML=resLine(Object.fromEntries(RES.map(([k])=>[k,S.res[k]||'0'])));r.querySelectorAll('span').forEach((e,i)=>{e.dataset.digits=Math.min(4,String(S.res[RES[i][0]]||0).length);e.setAttribute('aria-label',(S.res[RES[i][0]]||0)+' '+RES[i][2])})}}

/* ---------- village ---------- */
const MATS=[{id:'cuero',n:'Cuero de cazador',un:1},{id:'hueso',n:'Hueso glacial',un:2},{id:'obsidiana',n:'Obsidiana ardiente',un:3}];
function activeMat(){return MATS.some(m=>m.id===S.mat&&S.un>=m.un)?S.mat:'cuero'}
function matScreen(){
 const o=ov('<h2>Tu tapete de cartas</h2><p>Desbloquea un nuevo material al descubrir cada territorio. Son cosméticos.</p><div class="matChoices">'+MATS.map(m=>'<button class="matChoice '+(m.id===activeMat()?'selected':'')+'" data-mat="'+m.id+'" '+(S.un<m.un?'disabled':'')+'><img src="'+SRC('mat_'+m.id)+'" alt=""><b>'+m.n+'</b><span>'+(S.un<m.un?'Desbloquea '+TERR[m.un-1].n:m.id===activeMat()?'Equipado':'Equipar')+'</span></button>').join('')+'</div><button id="backMat" class="btn cy">Volver</button>','v13-ald-ui v13-mats');
 o.onclick=e=>{if(e.target.closest('#backMat')){closeOv();drawVillage();return}const b=e.target.closest('[data-mat]');if(b&&!b.disabled){S.mat=b.dataset.mat;save();sfx.buy();matScreen()}};
}
const uxResNames={c:'carne',m:'madera',p:'piedra',h:'huesos'};
function uxMissing(cost){return Object.entries(cost).filter(([k,n])=>n>(S.res[k]||0)).map(([k,n])=>(n-(S.res[k]||0))+' '+uxResNames[k]).join(' · ')}
function uxVillageIntro(force=false){
 if(!force&&(S.uxVillageIntro||S.runs>0||S.wins>0||Object.values(S.lv||{}).some(Boolean)||Object.values(S.tree||{}).some(Boolean)))return false;
 const o=ov('<div class="pan box uxIntro"><h2>Tu tribu es tu fuerza</h2><img class="storyArt" src="art/story_win.webp" alt="La tribu celebra junto a la fogata"><p><b>1. Sal de cacería</b> para conseguir carne, madera, piedra y huesos.</p><p><b>2. Invierte el botín</b> en edificios, equipo o Árbol para ganar fuerza permanente.</p><p><b>3. Vuelve más fuerte.</b> Prueba la Hoguera primero si necesitas más vida.</p><button class="big" id="uxIntroOk">¡Entendido!</button></div>','v13-ald-ui v13-intro');
 o.onclick=e=>{if(e.target.closest('#uxIntroOk')){S.uxVillageIntro=true;save();closeOv();drawVillage()}};return true
}
function uxToast(msg){const old=$('uxToast');if(old)old.remove();const p=document.createElement('div');p.id='uxToast';p.setAttribute('role','status');p.textContent=msg;document.body.append(p);setTimeout(()=>p.remove(),2550)}


const V12_TILES={choza:[14,381,343,606],totem:[356,337,552,568],taller:[583,395,879,611],muro:[10,607,266,817],hoguera:[295,575,495,783],hero:[495,575,598,768],despensa:[600,616,879,827]};
const V12_TAG={choza:[132,383,220,435],totem:[408,339,497,391],taller:[675,399,764,450],muro:[116,607,208,661],hoguera:[375,727,477,779],despensa:[704,616,794,669]};
const v12rect=(r,base=[0,136,879,908])=>{let [x,y,x2,y2]=r,[X,Y,X2,Y2]=base;const W=X2-X,H=Y2-Y;return 'left:'+(100*(x-X)/W)+'%;top:'+(100*(y-Y)/H)+'%;width:'+(100*(x2-x)/W)+'%;height:'+(100*(y2-y)/H)+'%';};
function drawVillage(){
 document.body.classList.toggle('land',isLand());
 $('vres').innerHTML=RES.map(([k,i,n])=>'<span data-r="'+k+'" data-digits="'+Math.min(4,String(S.res[k]||0).length)+'" aria-label="'+(S.res[k]||0)+' '+n+'"><img alt="" src="art/v12/icon_'+i+'.webp">'+(S.res[k]||0)+'</span>').join('');
 const sc=$('scene'),dots=v18Dots();
 // V18: sin construir = silueta apagada con el hacha de construir; construido = color, brillo y vida (humo, chispas).
 sc.innerHTML='<div class="v17-sceneComposition">'+BLD.map(b=>{
  const l=S.lv[b.id],r=V12_TILES[b.id],on=S.sel===b.id,upgrade=l<b.max&&!villageGate(l+1)&&canPay(b.cost(l+1)),nw=dots.has('b:'+b.id);
  const st=l?(l>=b.max?'v18-on v18-max':'v18-on'):'v18-off';
  return '<button class="v12-building '+st+(on?' sel':'')+'" style="'+v12rect(r)+';--lvk:'+(l/b.max).toFixed(2)+'" data-b="'+b.id+'" data-level="'+l+'" aria-label="'+b.n+(l?' nivel '+l:' sin construir')+'" aria-pressed="'+on+'"><img class="v12-art" alt="" draggable="false" src="art/v12/scene_'+b.id+'.webp"><img class="v18-ghost" alt="" draggable="false" src="art/v12/scene_'+b.id+'.webp">'+v18Life(b.id,l,b.max)+'<span class="v12-tag'+(l?'':' v18-build')+'" style="'+v12rect(V12_TAG[b.id],r)+'">'+(l?(l>=b.max?'MÁX':'Nv '+l):'<img alt="" src="art/i_axe.webp"><span class="srTitle">Construir</span>')+(nw?'<span class="v18-dot" aria-label="Nuevo"></span>':'')+'</span>'+(upgrade?'<span class="v12-up" aria-label="Mejora disponible">↑</span>':'')+'</button>';
 }).join('')+'<div class="v12-hero" aria-label="Tu personaje" style="'+v12rect(V12_TILES.hero)+'"><img alt="" src="art/v12/scene_hero.webp"></div></div>'+v18Stage();
 const b=BLD.find(x=>x.id===S.sel)||BLD[0],l=S.lv[b.id],mx=l>=b.max,cost=mx?{}:b.cost(l+1),lock=mx?'':villageGate(l+1);
 Object.keys(cost).forEach(k=>{if(!cost[k])delete cost[k]});
 const icoPath=b.id==='hoguera'?'art/v12/flame.webp':'art/'+b.s+'.webp';
 const h=b.id==='hoguera';
 const arrow=(lab,a,b)=>lab+'&nbsp; '+a+(mx?'':'<span class="v12-sep">➜</span><strong>'+b+'</strong>');
 const effect=h?arrow('Vida máxima',40+8*l,40+8*(l+1)):b.id==='muro'?arrow('Bloqueo inicial',3*l,3*(l+1)):(mx?b.fx(l):((l?'<span>'+b.fx(l)+'</span>':'')+'<span>'+(l?'Siguiente · ':'')+b.fx(l+1)+'</span>'));
 const note=mx?'Nivel máximo · efecto permanente':lock?lock:uxMissing(cost)?'Te falta: '+uxMissing(cost):'¡Mejora disponible!';
 $('binfo').innerHTML='<div class="v12-panel-title '+(b.n.length>11?'long':'')+'"><img class="v12-symbol" alt="" src="'+icoPath+'"><h3>'+b.n+'</h3><div class="v12-level">Nivel '+l+'</div><div class="pips" style="--pips:'+b.max+'">'+Array.from({length:b.max},(_,i)=>'<i class="'+(i<l?'on':'')+'"></i>').join('')+'</div></div><div class="v12-effect '+(h||b.id==='muro'?'':'long')+'">'+effect+'</div><div class="v12-cost"><div class="v12-prices '+(Object.keys(cost).length>=3?'many':'')+'">'+(mx?'Completado':resLine(cost,k=>S.res[k]<cost[k]?'no':''))+'</div><button class="btn cy" id="upg" '+(!mx&&canPay(cost)&&!lock?'':'disabled')+'>'+(mx?'Máximo':l?'Mejorar':'Construir')+'</button></div><div class="v12-note">'+(lock?'<span class="v12-lock" aria-hidden="true">🔒</span>':'')+note+'</div>';
 $('terrs').innerHTML=TERR.map((t,i)=>'<button data-t="'+i+'" class="'+(S.terr===i?'on':'')+'" '+(i<S.un?'':'disabled')+' aria-label="'+t.n+(i<S.un?'':' · Bloqueado')+'" aria-pressed="'+(S.terr===i)+'"><span class="v12-worldlabel">'+t.n+'</span>'+(dots.has('terr:'+i)?'<span class="v18-dot" aria-label="Nuevo"></span>':'')+'</button>').join('')+(S.ascMax&&S.terr===2?'<button id="asc" class="on red">Luna de sangre '+S.asc+(dots.has('asc')?'<span class="v18-dot" aria-label="Nuevo"></span>':'')+'</button>':'');
 $('vstats').innerHTML='<span>Vida <b>'+maxHp()+'</b></span><span>Energía <b>'+(S.lv.totem>=3&&S.un>=3?'3–4':'3')+'</b></span><span>Mano <b>'+(S.lv.totem>=2?5:4)+'</b></span><span>Carne seca <b>'+S.jerky+'</b></span><span>Cacerías ganadas <b>'+S.wins+'</b></span>';
 v18VillagePanel(dots);
}

$('scene').addEventListener('click',e=>{const m=e.target.closest('[data-mentor]');if(m){v18PickMentor(m.dataset.mentor);return}const b=e.target.closest('[data-b]');if(b&&!vPrep){S.sel=b.dataset.b;v18Undot('b:'+b.dataset.b);sfx.card();save();drawVillage()}});
$('binfo').addEventListener('click',e=>{if(e.target.id!=='upg')return;const b=BLD.find(x=>x.id===S.sel),l=S.lv[b.id],cost=b.cost(l+1);if(l>=b.max||villageGate(l+1)||!canPay(cost)||v18Building)return;const previously=newCardsUnlocked(),before={...S.res};
  Object.entries(cost).forEach(([k,v])=>S.res[k]-=v);S.lv[b.id]++;sfx.buy();save();drawVillage();
  v18BuildFX(b,l,cost,before,()=>{const revealed=newCardsUnlocked().filter(k=>!previously.includes(k));uxToast('¡'+b.n+' · Nv. '+S.lv[b.id]+'! '+b.fx(S.lv[b.id]));if(revealed.length)v18CheckUnlocks()})});
$('terrs').addEventListener('click',e=>{if(e.target.closest('#asc')){S.asc=(S.asc+1)%(S.ascMax+1);v18Undot('asc');save();sfx.card();return drawVillage()}const b=e.target.closest('[data-t]');if(b&&!b.disabled){S.terr=+b.dataset.t;v18Undot('terr:'+b.dataset.t);save();sfx.card();drawVillage()}});
$('go').onclick=()=>vPrep?startRun(vPick):mentorPicker();$('eqb').onclick=()=>equipScreen();$('trb').onclick=()=>treeScreen();if($('matb'))$('matb').onclick=()=>{v18Undot('mat');matScreen()};
$('settings').onclick=()=>{const o=ov('<div class="pan box"><h2>Ajustes</h2><button class="btn cy" id="uxGuide">Cómo funciona la aldea</button><button class="btn" id="fs">Pantalla completa</button><button class="btn" id="mute">Sonido: '+(muted?'no':'sí')+'</button><button class="btn" id="rst">Empezar de cero</button><button class="btn" id="home">Volver al inicio</button><button class="btn" id="ovx">Cerrar</button></div>','v13-ald-ui v13-settings');o.onclick=e=>{const id=e.target.id;if(id==='uxGuide'){closeOv();uxVillageIntro(true);return}if(id==='fs'){try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}catch(e){}}if(id==='mute'){muted=!muted;S.mute=muted;save();music(!muted,0);e.target.textContent='Sonido: '+(muted?'no':'sí')}if(id==='rst')resetAll();if(id==='home'){closeOv();show('title');drawTitleRes();land($('tland'),TERR[0],'vill')}if(id==='ovx')closeOv()}}
// ==== V18 aldea y mentores ====
// Dos estados de la aldea en el mismo sitio: construir (panel del edificio) y preparar la salida
// (la escena presenta a los tres mentores, abajo su regla, sus dos cartas y el territorio).
let vPrep=false,vPick=null,v18Building=false;
const V18_MDECK={rastreadora:['piedra','esquiva'],forjador:['embestida','hacha'],chaman:['antorcha','incendio']};
const v18GS=()=>window.gsap&&!reduced()?window.gsap:null;
function v18Stage(){
 if(!vPrep)return '';
 return '<div class="v18-stage" role="radiogroup" aria-label="Elige quién caza contigo"><h2 class="v18-stageT">¿Quién caza contigo?</h2>'+Object.entries(MENTORS).map(([k,m],i)=>'<button class="v18-mentor'+(k===vPick?' on':'')+'" data-mentor="'+k+'" role="radio" aria-checked="'+(k===vPick)+'" aria-label="'+m.n+'. '+m.d+'" style="--i:'+i+'"><span class="v18-mglow" aria-hidden="true"></span><img alt="" draggable="false" src="art/mentor_'+k+'.webp"><b>'+m.n+'</b></button>').join('')+'</div>';
}
function v18VillagePanel(dots){
 const vp=$('vpanel'),vil=$('village');
 let pick=$('v18pick');
 if(!pick){pick=document.createElement('div');pick.id='v18pick';pick.setAttribute('aria-live','polite');vp.insertBefore(pick,$('terrs'));
  const back=document.createElement('button');back.id='v18back';back.type='button';back.textContent='Volver a la aldea';vp.append(back);back.onclick=v18PrepOut}
 vil.classList.toggle('v18-prep',vPrep);
 $('go').setAttribute('aria-label',vPrep?'Salir de cacería con '+(MENTORS[vPick]?.n||'tu mentor'):'Salir de cacería');
 const m=vPrep&&MENTORS[vPick];
 pick.innerHTML=m?'<div class="v18-pickInfo"><div class="v18-pickName">'+ico(m.ic,1.3)+'<b>'+m.n+'</b></div><p>'+m.d+'</p><small>Empiezas con</small></div><div class="v18-pickCards">'+V18_MDECK[vPick].map(id=>cardHTML(mkCard(id))).join('')+'</div>':'';
 // Puntos de "nuevo": el Tapete, y Salir de cacería si hay un territorio nuevo por mirar.
 const mark=(el,on)=>{if(!el)return;let d=el.querySelector(':scope>.v18-dot');if(on&&!d){d=document.createElement('span');d.className='v18-dot';d.setAttribute('aria-label','Nuevo');el.append(d)}if(!on&&d)d.remove()};
 mark($('matb'),dots.has('mat'));mark($('go'),!vPrep&&[...dots].some(k=>k.startsWith('terr:')||k==='asc'));
 if(!vPrep)setTimeout(v18CheckUnlocks,0);
}
function v18PickMentor(k){
 if(!MENTORS[k]||!vPrep)return;
 if(k===vPick){const b=$('scene').querySelector('[data-mentor="'+k+'"] img');b&&v18Bump(b);return}
 vPick=k;sfx.card();
 $('scene').querySelectorAll('[data-mentor]').forEach(x=>{const on=x.dataset.mentor===k;x.classList.toggle('on',on);x.setAttribute('aria-checked',String(on))});
 v18VillagePanel(v18Dots());
 const g=v18GS(),img=$('scene').querySelector('[data-mentor="'+k+'"] img');
 if(g&&img)g.fromTo(img,{y:6,scale:.92},{y:0,scale:1,duration:.42,ease:'back.out(2.4)',clearProps:'transform'});
 if(g)g.fromTo('#v18pick>*',{opacity:0,y:8},{opacity:1,y:0,duration:.28,stagger:.06,ease:'power2.out',clearProps:'transform,opacity'});
}
function v18Bump(el){const g=v18GS();if(g)g.fromTo(el,{scale:1},{scale:1.08,duration:.12,yoyo:true,repeat:1,ease:'power2.out',clearProps:'transform'})}
// Entrar a preparar: la escena se apaga, los mentores suben uno detrás de otro; el panel cambia en escalera.
function v18PrepIn(){
 const g=v18GS();if(!g)return;
 g.fromTo('#scene .v18-stage',{opacity:0},{opacity:1,duration:.25,ease:'power1.out'});
 g.fromTo('#scene .v18-mentor',{y:40,opacity:0},{y:0,opacity:1,duration:.5,stagger:.09,ease:'back.out(1.6)',delay:.05,clearProps:'transform,opacity'});
 g.fromTo('#scene .v18-stageT',{y:-12,opacity:0},{y:0,opacity:1,duration:.35,ease:'power2.out',delay:.1,clearProps:'transform,opacity'});
 g.fromTo(['#v18pick','#terrs','#vpanel .go','#v18back'],{y:18,opacity:0},{y:0,opacity:1,duration:.34,stagger:.06,ease:'power2.out',clearProps:'transform,opacity'});
}
function v18PrepOut(){
 if(!vPrep)return;vPrep=false;sfx.card();drawVillage();
 const g=v18GS();if(g)g.fromTo(['#binfo','#vpanel .go','#vpanel .vnav'],{y:14,opacity:0},{y:0,opacity:1,duration:.3,stagger:.05,ease:'power2.out',clearProps:'transform,opacity'});
}

// Vida de los edificios construidos: humo, chispas o destellos, más con más nivel.
const V18_LIFE={hoguera:['fire',50,44],choza:['smoke',47,30],totem:['glint',50,22],taller:['smoke',62,24],muro:['glint',50,36],despensa:['glint',48,40]};
function v18Life(id,l,max){
 if(!l)return '';const [k,x,y]=V18_LIFE[id],n=Math.min(6,2+Math.ceil(l/max*4));
 return '<span class="v18-life '+k+'" aria-hidden="true" style="--x:'+x+'%;--y:'+y+'%">'+Array.from({length:n},(_,i)=>'<i style="--d:'+(-i*(k==='glint'?.7:.45)).toFixed(2)+'s;--o:'+((i*37)%21-10)+'"></i>').join('')+'</span>';
}

// Construir o mejorar: los recursos salen de la barra, vuelan en arco al edificio y la barra baja
// mientras llegan; al final el edificio sube con un destello. Sin GSAP: un pulso corto.
function v18BuildFX(b,old,cost,before,done){
 const el=$('scene').querySelector('[data-b="'+b.id+'"]'),g=v18GS();
 if(!el||!g){anim(el,'pop2');return done()}
 v18Building=true;
 // Tope: si la pestaña se duerme a media animación, la aldea no se queda bloqueada.
 let over=false;const fin=()=>{if(over)return;over=true;clearTimeout(guard);v18Building=false;done()},guard=setTimeout(()=>{document.querySelectorAll('.v18-fly').forEach(f=>f.remove());el.classList.remove('v18-off');el.classList.add('v18-on');fin()},4000);
 const tag=el.querySelector('.v12-tag'),tagHTML=tag.innerHTML,tagCls=tag.className;
 if(!old){el.classList.remove('v18-on','v18-max');el.classList.add('v18-off');tag.className='v12-tag v18-build';tag.innerHTML='<img alt="" src="art/i_axe.webp">'}else tag.textContent='Nv '+old;
 const life=el.querySelector('.v18-life');if(life)life.style.opacity='0';
 const er=el.getBoundingClientRect(),tx=er.left+er.width/2,ty=er.top+er.height*.55;
 const shown={...before},spans={};
 Object.keys(cost).forEach(k=>{const sp=$('vres').querySelector('[data-r="'+k+'"]');if(sp){spans[k]=sp;sp.lastChild.textContent=before[k]}});
 const tl=g.timeline({onComplete:land});let t=0,total=0;
 Object.entries(cost).forEach(([k,v])=>{
  const sp=spans[k];if(!sp||!v)return;
  const src=sp.querySelector('img'),r=src.getBoundingClientRect(),n=Math.min(5,Math.max(2,Math.ceil(v/5)));
  for(let i=0;i<n;i++){
   const f=document.createElement('img');f.src=src.src;f.className='v18-fly';f.alt='';
   f.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';document.body.append(f);
   const dx=tx-r.left-r.width/2+(i-(n-1)/2)*6,dy=ty-r.top-r.height/2,share=i===n-1?v-Math.floor(v/n)*(n-1):Math.floor(v/n);
   tl.to(f,{x:dx,duration:.62,ease:'power1.inOut'},t)
     .to(f,{y:dy,duration:.62,ease:'back.in(2.2)'},t)
     .to(f,{rotation:(i%2?1:-1)*(160+i*40),scale:.62,duration:.62,ease:'none'},t)
     .add(()=>{f.remove();shown[k]-=share;sp.lastChild.textContent=Math.max(S.res[k],shown[k]);g.fromTo(el,{scale:1},{scale:1.035,duration:.07,yoyo:true,repeat:1,clearProps:'transform'})},t+.62);
   t+=.07;total++;
  }
  g.fromTo(sp,{scale:1},{scale:1.14,duration:.1,yoyo:true,repeat:1,clearProps:'transform'});
 });
 if(!total){tl.kill();return land()}
 function land(){
  Object.keys(spans).forEach(k=>spans[k].lastChild.textContent=S.res[k]);
  const fl=document.createElement('span');fl.className='v18-flash';el.append(fl);
  const ring=document.createElement('span');ring.className='v18-ring';el.append(ring);
  el.classList.remove('v18-off');el.classList.add('v18-on');if(S.lv[b.id]>=b.max)el.classList.add('v18-max');
  tag.className=tagCls;tag.innerHTML=tagHTML;if(life)life.style.opacity='';
  sfx.win?.();
  const sparks=Array.from({length:12},(_,i)=>{const s=document.createElement('i');s.className='v18-spark';el.append(s);return s});
  g.timeline({onComplete:()=>{fl.remove();ring.remove();sparks.forEach(s=>s.remove());fin()}})
   .fromTo(fl,{opacity:0},{opacity:1,duration:.09,ease:'power2.out'})
   .to(fl,{opacity:0,duration:.45,ease:'power2.in'})
   .fromTo(el,{y:0,scale:1},{y:-7,scale:1.09,duration:.16,ease:'power2.out'},0)
   .to(el,{y:0,scale:1,duration:.5,ease:'elastic.out(1,.45)',clearProps:'transform'},.16)
   .fromTo(ring,{scale:.3,opacity:.95},{scale:1.5,opacity:0,duration:.6,ease:'power2.out'},0)
   .fromTo(tag,{scale:1.7},{scale:1,duration:.45,ease:'back.out(3)',clearProps:'transform'},.1)
   .add(sparks.map((s,i)=>{const a=i/12*Math.PI*2,d=28+(i%3)*14;return g.fromTo(s,{x:0,y:0,opacity:1,scale:1},{x:Math.cos(a)*d,y:Math.sin(a)*d*.7-10,opacity:0,scale:.4,duration:.55+(i%3)*.08,ease:'power3.out'})}),0);
 }
}

// Desbloqueos: lo nuevo sale en una pantalla "¡Nuevo!" al volver a la aldea, y queda un punto
// encima de donde se usa (territorio, Tapete, Luna de sangre, edificios) hasta que lo miras.
function v18OpenLevel(){let n=1;while(n<8&&!villageGate(n+1))n++;return n}
function v18UnlockKeys(){const k=[];for(let i=1;i<S.un;i++)k.push('terr:'+i);MATS.forEach(m=>{if(m.un>1&&S.un>=m.un)k.push('mat:'+m.id)});newCardsUnlocked().forEach(c=>k.push('card:'+c));if(S.ascMax)k.push('asc:'+S.ascMax);const lv=v18OpenLevel();if(lv>=2)k.push('lvl:'+lv);return k}
function v18Dots(){return new Set(Array.isArray(S.v18dots)?S.v18dots:[])}
function v18Undot(k){if(!Array.isArray(S.v18dots)||!S.v18dots.includes(k))return false;S.v18dots=S.v18dots.filter(x=>x!==k);save();const d=k==='mat'?$('matb')?.querySelector('.v18-dot'):null;if(d)d.remove();return true}
function v18CheckUnlocks(){
 if(!Array.isArray(S.v18seen)){S.v18seen=v18UnlockKeys();save();return false}
 if(vPrep||v18Building||S.initiationPending||$('ov').classList.contains('on')||!$('village').classList.contains('on'))return false;
 const now=v18UnlockKeys(),nw=now.filter(k=>!S.v18seen.includes(k));if(!nw.length)return false;
 S.v18seen=[...new Set([...S.v18seen,...now])];
 const dots=v18Dots();
 nw.forEach(k=>{const [t,v]=k.split(':');
  if(t==='terr')dots.add(k);if(t==='mat')dots.add('mat');if(t==='asc')dots.add('asc');
  if(t==='lvl')BLD.forEach(b=>{if(S.lv[b.id]===+v-1&&+v<=b.max)dots.add('b:'+b.id)})});
 S.v18dots=[...dots];save();v18NewScreen(nw);return true;
}
// En el mapa, el mentor va detrás de tu ficha.
if(window.MutationObserver)new MutationObserver(()=>{const h=$('geoHero');if(!h||!run||!mentor()||h.querySelector('.v18mapMate'))return;h.insertAdjacentHTML('afterbegin','<img class="v18mapMate" alt="" src="art/mentor_'+run.mentor+'.webp">')}).observe($('mapw'),{childList:true});
const V18_WORLD=['art/v12/world_b.webp','art/bg_tundra_horizontal_nuevo.webp','art/bg_volcan_horizontal_nuevo.webp'];
function v18NewScreen(keys){
 const by=t=>keys.filter(k=>k.startsWith(t+':')).map(k=>k.split(':')[1]);
 const item=(kind,pic,b)=>'<div class="v18ni"><div class="v18niPic">'+pic+'</div><span>'+kind+'</span><b>'+b+'</b></div>';
 let html=by('terr').map(i=>item('Territorio','<img alt="" src="'+V18_WORLD[i]+'">',TERR[i].n)).join('')
  +by('mat').map(id=>{const m=MATS.find(x=>x.id===id);return item('Tapete','<img alt="" src="'+SRC('mat_'+id)+'">',m.n)}).join('')
  +by('asc').map(n=>item('Dificultad',ico('reloj',3),'Luna de sangre '+n)).join('')
  +by('lvl').map(n=>item('Edificios',ico('mejora',3),'Hasta nivel '+n)).join('');
 const cards=by('card');
 const o=ov('<div class="v18new"><span class="v18newRays" aria-hidden="true"></span><h2>¡Nuevo!</h2>'+(html?'<div class="v18niList">'+html+'</div>':'')+(cards.length?'<div class="v18newCards"><span>'+(cards.length>1?'Cartas nuevas en el botín':'Carta nueva en el botín')+'</span><div>'+cards.slice(0,3).map(id=>cardHTML(mkCard(id))).join('')+'</div>'+(cards.length>3?'<small>y '+(cards.length-3)+' más</small>':'')+'</div>':'')+'<button class="primaryAction" id="v18newOk">¡Genial!</button></div>','v18newView');
 sfx.win?.();
 const g=v18GS();
 if(g){g.fromTo(o.querySelector('h2'),{scale:2.2,opacity:0,rotation:-8},{scale:1,opacity:1,rotation:0,duration:.55,ease:'back.out(2.2)'});
  g.fromTo(o.querySelectorAll('.v18ni,.v18newCards .card'),{y:30,opacity:0,scale:.8},{y:0,opacity:1,scale:1,duration:.45,stagger:.12,delay:.25,ease:'back.out(1.8)',clearProps:'transform,opacity'});
  g.fromTo(o.querySelector('#v18newOk'),{opacity:0},{opacity:1,duration:.3,delay:.5})}
 o.onclick=e=>{if(e.target.closest('#v18newOk')){closeOv();drawVillage()}};
}
/* ---------- equipment ---------- */
function equip(id){const sl=ITEMS[id].sl;S.eq[sl]=S.eq[sl]===id&&sl!=='arma'?null:id;if(run){const m=maxHp();run.hp=Math.max(1,Math.min(m,run.hp+m-run.max));run.max=m}save()}
function equipScreen(open,after){
  const px=Math.max(3,Math.min(7,Math.floor(Math.min(innerWidth*.36,innerHeight*.36)/44)));
  const canForge=S.lv.taller>=1,pool=Object.keys(ITEMS).filter(k=>ITEMS[k].t>=0&&ITEMS[k].t<S.lv.taller&&ITEMS[k].t<S.un&&!S.items.includes(k));
  const lv=k=>S.ilv[k]||1;
  const k=ITEMS[open]?open:S.eq.arma,it=ITEMS[k],owned=S.items.includes(k);
  const names=['Común','Raro','Épico','Ultrarraro'],cost=upCost(lv(k));
  const tile=id=>`<button data-s="${id}" title="${ITEMS[id].n}" aria-label="${ITEMS[id].n}" class="it r${ITEMS[id].t} ${S.items.includes(id)?'':'no'} ${has(id)?'on':''} ${id===k?'sel':''}" style="background-image:url(${SRC('o_'+id)})">${S.items.includes(id)?`<i>${lv(id)}</i>`:''}</button>`;
  const rows=SLOTS.map(([sl,label])=>`<div class="sl">${S.eq[sl]?tile(S.eq[sl]):'<div class="it"></div>'}${label}</div>`).join('');
  const o=ov(`<h2>Equipo y provisiones</h2><div class="loot">${resLine(Object.fromEntries(RES.map(([k])=>[k,S.res[k]||'0'])))}</div>
  <div class="inv"><div class="pan v13-doll"><div class="doll">${heroHTML(1.55)}${rows}</div>
  <div class="sts"><div>Vida máxima <b>${maxHp()}</b></div><div>Bloqueo inicial <b>${S.lv.muro*3+(iv('craneo')?3+2*iv('craneo'):0)}</b></div></div></div>
  <div class="pan bagp"><h3>Inventario · ${S.items.length}/13</h3><div class="bag">${Object.keys(ITEMS).sort((a,b)=>ITEMS[a].t-ITEMS[b].t).map(tile).join('')}</div>
  <div class="leg">${names.map((n,i)=>`<span style="--c:${['#8b8494','#3a9ae0','#a850e0','#f08a20'][i]}">${n}</span>`).join('')}</div></div>
  <div class="pan detp det"><h3>${it.n}</h3><div class="pic ${owned?'':'locked'}" style="background-image:url(${SRC('o_'+k)})"></div>
  <b>${names[it.t+1]} · ${owned?'Nivel '+lv(k):'Bloqueado'}</b><p>${it.d(lv(k))}</p>
  ${owned?`<button class="btn cy" data-i="${k}" ${has(k)&&it.sl==='arma'?'disabled':''}>${has(k)?it.sl==='arma'?'En uso':'Quitar':'Equipar'}</button>
  ${it.t>=0&&lv(k)<3&&canForge?`<p class="up">${it.d(lv(k)+1)}</p><div class="cost">${resLine(cost)}</div><button class="btn" data-u="${k}" ${canPay(cost)?'':'disabled'}>Mejorar</button>`:''}`:`Taller nivel ${it.t+1} o botín`}</div>
  <div class="craft"><div class="pan"><div><b>Taller</b>${!canForge?'Construye el taller':pool.length?'Objeto nuevo':'Sin objetos nuevos'}</div>${canForge&&pool.length?`<div class="cost">${resLine(FORGE)}</div><button class="btn cy" id="forge" ${canPay(FORGE)?'':'disabled'}>Forjar</button>`:''}</div>
  <div class="pan"><div><b>Carne seca · ${S.jerky}/${jmax()}</b>Cura 12 sin gastar energía</div><div class="cost">${resLine({c:JERKY})}</div><button id="jerk" class="btn cy" ${S.res.c>=JERKY&&S.jerky<jmax()?'':'disabled'}>Preparar</button></div></div></div><button class="btn" id="ovx">Listo</button>`,'v13-ald-ui v13-equipment');
  o.onclick=e=>{
    const s=e.target.closest('[data-s]'),i=e.target.closest('[data-i]'),u=e.target.closest('[data-u]');
    if(u){const k=u.dataset.u,c=upCost(S.ilv[k]||1);if(!canPay(c))return;Object.entries(c).forEach(([q,v])=>S.res[q]-=v);S.ilv[k]=(S.ilv[k]||1)+1;if(run){const m=maxHp();run.hp+=m-run.max;run.max=m}save();sfx.win();return equipScreen(k,after)}
    if(e.target.id==='jerk'){if(S.res.c<JERKY||S.jerky>=jmax())return;S.res.c-=JERKY;S.jerky++;save();sfx.buy();return equipScreen(open,after)}
    if(i){equip(i.dataset.i);sfx.buy();return equipScreen(i.dataset.i,after)}
    if(s){sfx.card();return equipScreen(s.dataset.s,after)}
    if(e.target.id==='forge'){if(!canPay(FORGE))return;Object.entries(FORGE).forEach(([k,v])=>S.res[k]-=v);const k=pick(pool);S.items.push(k);if(!S.eq[ITEMS[k].sl]||S.eq[ITEMS[k].sl]==='garrote')equip(k);save();sfx.win();return itemPop(k,()=>equipScreen(null,after),'Forjaste')}
    if(e.target.id==='ovx'){closeOv();after?after():drawVillage()}
  };
}
function itemPop(k,then,verb='¡Nuevo objeto!'){
  const it=ITEMS[k],on=has(k),px=Math.max(3,Math.min(6,Math.floor(Math.min(innerWidth*.36,innerHeight*.3)/44)));
  const o=ov(`<div class="gearPrize"><div class="gearPrizeArt"><span class="rewardEyebrow">OBJETO DE TRIBU</span><div class="gearIcon">${ico(it.ic,5)}</div><div class="gearHero">${heroHTML(px)}</div></div><div class="gearPrizeBody"><div class="rewardEyebrow ${on?'v13p-equipped-title':''}">${on?'EQUIPO ACTUALIZADO':verb}</div><h2>${it.n}</h2><div class="chapterOutcome"><span>EFECTO</span><b>${it.d(S.ilv[k]||1)}</b></div><div class="gearActions">${on?'':'<button class="primaryAction" id="eqn">Equipar ahora</button>'}<button class="secondaryAction" id="kp">${on?'Seguir':'Guardar en inventario'}</button></div></div></div>`,'win gearView');
  o.onclick=e=>{if(e.target.id==='eqn'){equip(k);sfx.buy();itemPop(k,then,verb)}else if(e.target.id==='kp'){closeOv();then()}};
}
function dropItem(maxT){const pool=Object.keys(ITEMS).filter(k=>ITEMS[k].t>=0&&ITEMS[k].t<=maxT&&!S.items.includes(k));if(!pool.length)return null;const k=pick(pool);S.items.push(k);save();return k}

/* ---------- run & map ---------- */
let run=null;const STEPS=7;
const modern=()=>Number(run?.balance)>=2;
const expanded=()=>Number(run?.balance)>=3;
const rebalanced=()=>Number(run?.balance)>=4;
const quickBalance=()=>Number(run?.balance)>=5;
const tribal=()=>Number(run?.balance)>=6;
// V18: cada mentor cambia una regla de la pelea (antes daban +1 a la primera carta).
const MENTORS={
 rastreadora:{n:'Rastreadora',ic:'eye',d:'La primera carta guardada que juegas cada turno cuesta 1 menos.',deck:'Pedrada + Esquivar'},
 forjador:{n:'Forjador',ic:'escudo',d:'Tu Bloqueo no se pierde al empezar el turno.',deck:'Hacha + Embestida'},
 chaman:{n:'Chamán',ic:'flame',d:'La Quema del rival no baja al final del turno.',deck:'Antorcha + Incendio'}
};
// V18: cada jefe tiene una ley que te limita a ti y deja dos salidas.
const BOSS_RULES={
 jefe:{n:'Ley del clan',ic:'furia',d:'Si juegas 3 cartas o más en un turno, el jefe gana 2 de Furia. Juega menos cartas y más fuertes, o frénalo con Débil y Bloqueo.',short:'3+ cartas por turno: +2 Furia'},
 mamut:{n:'Lana gruesa',ic:'pelt',d:'Tus golpes de menos de 6 le hacen 0. Junta Furia y Racha para golpes grandes, o usa Quema y Espinas, que sí entran.',short:'Golpes de menos de 6: 0'},
 mamutL:{n:'Sangre de lava',ic:'quema',d:'Cada Quema que le pones te quema a ti la mitad. Pégale con golpes directos o cúrate a tiempo.',short:'Tu Quema también te quema'}
};
const mentor=()=>tribal()&&MENTORS[run.mentor]||null;
const mentorIs=k=>tribal()&&run?.mentor===k;
const bossRule=()=>tribal()&&BOSS_RULES[TERR[run.t].boss[0]]||null;
const bossActive=()=>F?.type==='boss'&&bossRule();
const bossLaw=k=>F?.type==='boss'&&tribal()&&foe()?.id===k;
// Para el mapa y la fogata: la ley del jefe del territorio t (0 bosque, 1 tundra, 2 volcán).
function bossLawText(t=run?.t){const r=BOSS_RULES[TERR[t]?.boss[0]];return r?r.n+': '+r.short:''}
// Mamut lanudo: un golpe de menos de 6 no entra.
const lawHit=d=>bossLaw('mamut')&&d>0&&d<6?0:d;
// Mamut de lava: la Quema que pones te quema la mitad.
function lawBurn(n){if(!bossLaw('mamutL')||n<=0)return;const b=Math.ceil(n/2);F.pburn+=b;pop($('pl'),'Sangre de lava · Quema '+b,'#ff9a2a')}
// V18: el mentor se elige en la propia aldea (la escena presenta a los tres), sin pantalla aparte.
function mentorPicker(){
 if(!$('village').classList.contains('on')){show('village')}
 const was=vPrep;vPrep=true;vPick=MENTORS[vPick]?vPick:MENTORS[S.lastMentor]?S.lastMentor:'rastreadora';
 drawVillage();if(!was)v18PrepIn();sfx.card();
}
function v15CombatBadge(){
 const b=$('v15rule'),m=mentor(),r=bossActive();
 b.hidden=!m;if(!m)return;
 b.innerHTML=ico(m.ic,1.15)+'<span>'+m.n+'</span>'+(r?'<span class="v15BossChip">'+ico(r.ic,1.1)+r.n+'</span>':'');
 b.setAttribute('aria-label',m.n+'. '+m.d+(r?' · '+r.n+'. '+r.d:''));
 b.title=b.getAttribute('aria-label');
}
function v15RuleDialog(){
 if(!F||busy||!tribal())return;clearTimeout(F._auto);hidePreview();
 const m=mentor(),r=bossActive(),o=ov('<div class="v15mentorPick"><h2>'+m.n+'</h2><p>'+m.d+'</p>'+(r?'<h2>'+r.n+'</h2><p>'+r.d+'</p>':'')+'<p>Conservas cartas sin jugar. Mano objetivo: '+(S.lv.totem>=2?5:4)+'. Mano → Descartar para enviar una carta al descarte por turno.</p><button class="btn" id="v15ruleClose">Continuar</button></div>','v15mentorView');
 o.onclick=e=>{if(e.target.closest('#v15ruleClose')){closeOv();checkAuto()}};
}

function newCardsUnlocked(){
  const a=[];
  if(S.lv.taller>=1)a.push('brasa','guardia');
  if(S.un>=2)a.push('ascendente','martillo_esquirlas');
  if(S.un>=2&&S.lv.taller>=2)a.push('avivar','rugido_cazador','pua');
  if(S.un>=2&&S.lv.taller>=3)a.push('lanza_ignea','torbellino');
  if(S.un>=3&&S.lv.taller>=3)a.push('fortaleza');
  return a;
}
function villageGate(level){
 if(level<=1)return '';
 if(level===2)return S.runs>=3||S.wins>=1?'':'Completa 3 cacerías o derrota al jefe';
 if(level===3)return S.un>=2?'':'Derrota al jefe del Bosque Verde';
 if(level===4)return S.wins>=3&&S.un>=2?'':'Alcanza 3 cacerías completadas';
 if(level===5)return S.un>=3?'':'Descubre Volcán Rugiente';
 const wins=level===6?7:level===7?10:14;
 return S.wins>=wins?'':'Alcanza '+wins+' victorias';
}
const allowedCard=k=>!CARDS[k].v5||(expanded()&&(!rebalanced()||(run.newCards||newCardsUnlocked()).includes(k)));
function worldLootMult(){return rebalanced()?[1,1.35,1.8][run.t]:TERR[run.t].lm}
function pantryMult(){return 1+(rebalanced()?.12:.25)*S.lv.despensa}
function energyLimit(){return S.un>=3?5:4}
function newEnergy(){
 const base=3+(S.lv.totem>=3&&S.un>=3&&F.turn%2?1:0);
 const first=F.turn===1&&(S.lv.totem>=1||TP('en1')||iv('sol'))?1:0;
 const sustained=TP('en3')&&F.turn===3?1:0;
 return Math.max(0,Math.min(energyLimit(),base+first+sustained+Math.min(1,F.extraE))-F.sap);
}

const lengthOfRun=()=>run?.map?.length||STEPS;
function openingDeck(quick=false,role=null){const ids=quick?['garrote','garrote','piedra','doble','lanza','cuero','cuero','contra','hierbas','antorcha']:[...START];if(TP('fu1'))ids[0]='grito';if(TP('su1'))ids[5]='contra';if(TP('en1'))ids[1]='antorcha';if(role==='rastreadora'){ids[0]='piedra';ids[5]='esquiva'}if(role==='forjador'){ids[0]='embestida';ids[2]='hacha'}if(role==='chaman'){ids[0]='antorcha';ids[2]='incendio'}return ids.map(id=>mkCard(id))}
function firstTalentOptions(){return ['fu1','su1','en1'].filter(id=>!TP(id))}
function grantFirstTalent(id){if(!S.initiationPending||!firstTalentOptions().includes(id))return false;S.tree??={};S.tree[id]=1;S.initiationPending=false;S.initiationDone=true;save();return true}
function initiation(then){const choices=TREE.filter(n=>firstTalentOptions().includes(n.id));if(!choices.length){S.initiationPending=false;S.initiationDone=true;save();return then()}const o=ov('<h2>La tribu aprende de tu caída</h2><p>Elige una mejora pasiva permanente. No tienes que pagar por esta primera lección.</p><div class="row initiationChoices">'+choices.map(n=>'<button class="btn cy" data-init="'+n.id+'">'+ico(n.ic,2)+'<b>'+n.n+'</b><span>'+n.d+'</span></button>').join('')+'</div>','win');o.onclick=e=>{const b=e.target.closest('[data-init]');if(b&&grantFirstTalent(b.dataset.init)){closeOv();then()}}}
function mkCard(id,up){return {id,up:!!up||(id==='garrote'&&S.lv.taller>=3)}}
// Solo se guardan decisiones terminadas. Un cierre durante una animación
// recupera la última acción estable, sin serializar nodos DOM ni temporizadores.
const snapshot=o=>JSON.parse(JSON.stringify(o,(k,v)=>k.startsWith('_')||k==='d'?undefined:v));
function checkpoint(stage,cards){
  if(!run)return;
  S.active={version:1,stage,run:snapshot(run),cards};
  if(stage==='fight'){
    S.active.fight=snapshot(F);
    S.active.elapsed=Date.now()-F.t0;
  }
  save();
}
function validCheckpoint(a){
  try{
    const r=a.run;
    if(a.version!==1||!TERR[r.t]||r.step<0||r.step>=r.map.length||!Number.isInteger(r.seed))return false;
    if(!r.deck.every(c=>Object.hasOwn(CARDS,c.id)))return false;
    if(Number(r.balance)>=6&&!Object.hasOwn(MENTORS,r.mentor))return false;
    if(!r.map[r.step]||!r.map.every(row=>row.every(n=>NODE[n.type]&&Array.isArray(n.next))))return false;
    if(a.stage==='fight')return a.fight.foes.every(f=>FOES[f.id])&&a.fight.hand.every(c=>CARDS[c.id])&&a.fight.foes[a.fight.cur]?.hp>0;
    return ['map','boss','gift','reward'].includes(a.stage);
  }catch{return false}
}
function continueRun(){
  const a=S.active;if(!validCheckpoint(a))return;
  run=snapshot(a.run);F=null;busy=false;
  closeOv();music(true,run.t+1);
  if(a.stage==='fight'){
    F=snapshot(a.fight);F.t0=Date.now()-a.elapsed;
    for(const f of F.foes)f.d=FOES[f.id];
    const hand=F.hand.splice(0);F.draw.push(...hand.slice().reverse());
    prepareFight();deal(hand.length);refresh();layHand();checkAuto();return;
  }
  if(a.stage==='boss')return endRun(true);
  show('map');drawMap();
  if(a.stage==='reward'||a.stage==='gift'){
    const gift=a.stage==='gift';
    cardChoice(gift?'<h2>El chamán te bendice</h2>':'<h2>Recompensa pendiente</h2>','win',
      gift?()=>{checkpoint('map');drawMap()}:nextStep,gift?2:0,a.cards);
  }
}
function pauseRun(){
  if(!run||F&&busy||$('ov').classList.contains('on'))return;
  if(F){clearTimeout(F._auto);clearInterval(window._tick);hidePreview()}
  const since=Date.now();checkpoint(F?'fight':'map');music(false);
  const o=ov('<div class="pan box"><h2>Cacería en pausa</h2><p>'+TERR[run.t].n+' · Paso '+(run.step+1)+' de '+lengthOfRun()+'</p><button class="btn cy" id="resume">Seguir</button><button class="btn" id="fieldGuide">Guía de cacería</button><button class="btn" id="leave">Guardar y salir</button><button id="sound" class="btn">Sonido '+(muted?'apagado':'activo')+'</button></div>');
  o.onclick=e=>{
    const id=e.target.id;
    if(id==='fieldGuide')return fieldGuide();
    if(id==='sound'){muted=!muted;S.mute=muted;save();e.target.textContent='Sonido '+(muted?'apagado':'activo')}
    if(id==='resume'){
      closeOv();music(true,run.t+1);
      if(F){F.t0+=Date.now()-since;window._tick=setInterval(tick,250);checkAuto()}
    }
    if(id==='leave'){
      closeOv();F=null;run=null;show('title');drawTitleRes();land($('tland'),TERR[0],'vill');
    }
  };
}
$('pauseFight').onclick=$('pauseMap').onclick=pauseRun;
function pendingRun(){
  const o=ov('<div class="pan box"><h2>Tu cacería sigue abierta</h2><p>Volver a la aldea ahora descarta el botín de esta salida.</p><button class="btn cy" id="resume">Continuar</button><button class="btn red" id="abandon">Abandonar y volver</button><button class="btn" id="ovx">Cancelar</button></div>');
  o.onclick=e=>{
    if(e.target.id==='resume')continueRun();
    if(e.target.id==='abandon'){delete S.active;save();closeOv();show('village');drawVillage()}
    if(e.target.id==='ovx')closeOv();
  };
}

function startRun(role){
  if(S.initiationPending)return initiation(()=>startRun(role));
  if(!MENTORS[role])return mentorPicker();
  vPrep=false;S.lastMentor=role;
  run={balance:6,mentor:role,newCards:newCardsUnlocked(),t:S.terr,asc:S.terr===2?S.asc:0,step:0,hp:maxHp(),max:maxHp(),deck:openingDeck(true,role),loot:{c:0,m:0,p:0,h:0},path:[]};
  genMap();S.runs++;sfx.buy();music(true,run.t+1);
  const go=()=>{checkpoint('map');show('map');drawMap()};
  if(S.lv.choza>=3)cardChoice('<h2>El chamán te bendice</h2>','win',go,2);else go();
}
// La semilla fija el recorrido, sin depender del azar de las animaciones.
function expedition(seed,t,events,extended=false){
  let state=seed>>>0;
  const random=n=>{
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return Math.floor(state*n/4294967296);
  };
  const order=a=>{
    const out=a.slice();
    for(let i=out.length-1;i>0;i--){const j=random(i+1);[out[i],out[j]]=[out[j],out[i]]}
    return out;
  };
  const fork=random(2)?2:3;
  const counts=extended?[2,2,2,2,3,2,2,2,1]:[2,2,2,2,3,2,1];counts[fork]=3;
  const map=counts.map((n,s)=>Array.from({length:n},(_,i)=>({
    next:!counts[s+1]?[]:counts[s+1]===1?[0]:counts[s+1]===3?(i===0?[0,1]:[1,2]):[0,1]
  })));
  const bag=order(t.norm),elites=order(t.el),caves=order(Array.from({length:events},(_,i)=>i));
  // En el primer cruce siempre hay elección entre caza y materiales.
  const category=ids=>FOES[ids[0]].k;
  const second=bag.length-2;
  if(category(bag.at(-1))===category(bag[second])){
    const other=bag.findIndex(ids=>category(ids)!==category(bag.at(-1)));
    if(other>=0)[bag[second],bag[other]]=[bag[other],bag[second]];
  }
  let lastEnemy;
  function encounter(type){
    if(type==='boss')return t.boss;
    if(type==='el'){if(!elites.length)elites.push(...order(t.el));return elites.pop()}
    if(type!=='fight')return null;
    if(!bag.length)bag.push(...order(t.norm));
    if(bag.at(-1)===lastEnemy&&bag.length>1)bag.unshift(bag.pop());
    return lastEnemy=bag.pop();
  }
  const recovery=random(2)?'camp':'cave';
  map.forEach((step,s)=>{
    let types;
    if(!s)types=['fight','fight'];
    else if(s===counts.length-1)types=['boss'];
    else if(s===counts.length-2)types=order(['camp',random(2)?'el':'fight']);
    else if(extended&&s===6)types=order(['treasure','el']);
    else if(extended&&s===5)types=order(['camp','fight']);
    else if(extended&&s===2)types=step.length===3?order(['el','fight','fight']):['fight','fight'];
    else if(s===1)types=order(['fight',random(3)?'cave':'treasure']);
    else if(step.length===3){
      const pair=order(['el',s===4?'treasure':recovery]);
      types=[pair[0],'fight',pair[1]];
    }else types=order(['fight',random(2)?'cave':'fight']);
    step.forEach((node,i)=>{
      const type=types[i];
      Object.assign(node,{type,foes:encounter(type),ev:type==='cave'?(caves.length?caves.pop():random(events)):0});
    });
  });
  return map;
}
function genMap(){
  run.seed=Math.floor(Math.random()*4294967296);
  run.map=expedition(run.seed,TERR[run.t],EVENTS.length,modern());
}
// El historial del mapa conserva el trofeo al reanudar, sin cambiar el guardado.
function huntedElite(){
  return run.map.some((row,s)=>s<run.step&&row[run.path[s]]?.type==='el');
}
const CACHE=8;
const ashGuard=()=>run.asc&&!huntedElite()?6*run.asc:0;
function eliteHint(){
  if(huntedElite())return 'Huesos y posible equipo';
  return '+'+CACHE+' madera y +'+CACHE+' piedra, huesos y posible equipo'+(run.asc?' · Quita la coraza del jefe':'');
}
function moonHint(){
  if(!run.asc)return '';
  if(huntedElite())return 'Luna '+run.asc+' · Rompiste la coraza del jefe';
  return 'Luna '+run.asc+' · Coraza del jefe · '+ashGuard()+' de bloqueo inicial'+(run.asc>=3?' y gana 1 energía extra por turno':'')+'. '+(run.step<lengthOfRun()-1?'Vence a un élite para evitarlo.':'');
}
function bossHint(){
  const d=FOES[TERR[run.t].boss[0]],hp=foeMaxHP(d,true);
  return hp+' de vida · A '+Math.floor(hp*d.p2.at)+' o menos gana 1 de energía por turno. '+ENV[d.p2.env].d+'.'+(bossRule()?' '+bossRule().n+': '+bossRule().d:'');
}
function nextBuild(projected){
  const choices=BLD.filter(b=>b.max>S.lv[b.id]&&!villageGate(S.lv[b.id]+1)).map(b=>{
    const cost=b.cost(S.lv[b.id]+1),missing={},words={m:'madera',p:'piedra',c:'carne',h:'huesos'};
    for(const [k,n] of Object.entries(cost)){
      const lacks=n-S.res[k]-(projected?run.loot[k]:0);
      if(lacks>0)missing[k]=lacks;
    }
    const left=Object.values(missing).reduce((x,y)=>x+y,0);
    const status=left?'Falta reunir '+Object.entries(missing).map(([k,v])=>v+' de '+words[k]).join(' y '):projected?'Coste cubierto si ganas':'Mejora disponible';
    return {b,left,status};
  });
  return (projected&&choices.find(x=>x.b.id===S.sel))||choices.sort((x,y)=>x.left-y.left)[0];
}
function trailGoal(projected){
  const goal=nextBuild(projected);
  if(!goal)return '';
  return '<p class="trailGoal"><b>'+goal.b.n+' · Nv. '+(S.lv[goal.b.id]+1)+'</b><br>'+goal.status+'</p>';
}
function reachable(s,i){
  return !s||run.map[s-1][run.path[s-1]]?.next.includes(i);
}

const NODE={fight:['club','Pelea'],el:['elite','Élite'],camp:['flame','Fogata'],treasure:['chest','Tesoro'],cave:['cave','Cueva'],boss:['jefe','Jefe']};
function foeNames(f){const c={};f.forEach(id=>c[FOES[id].n]=(c[FOES[id].n]||0)+1);return Object.entries(c).map(([n,k])=>k>1?`${k} ${n}`:n).join(' y ')}
const GEOGRAPHY=[
 ['Entrada del bosque','Ribera verde','Ladera de musgo','Paso de rocas','Colina de los cazadores','Claro de los pinos','Cumbre del río','Refugio alto','Cerro del jefe'],
 ['Borde del hielo','Lago congelado','Valle de nieve','Ladera helada','Pico blanco','Paso de abetos','Grieta de cristal','Refugio glaciar','Cumbre del mamut'],
 ['Entrada de ceniza','Roca negra','Ladera del cráter','Paso de basalto','Terraza de lava','Cueva de brasas','Grieta volcánica','Refugio de piedra','Cumbre ardiente']
];
const WORLDART=['bosque','tundra','volcan'];
function placeName(s){const idx=Math.round(s*8/Math.max(1,lengthOfRun()-1));return GEOGRAPHY[run.t][idx]}
function nodePos(s,i,n){
  // Portrait map: clearings are staggered along the valley rather than a rigid ladder.
  if(!isLand()){
    const tracks=[[31,68],[27,66],[35,71],[26,65],[27,69],[35,68],[26,65],[32,73],[50,50]];
    const bend=[-2,3,-3,4,-4,2,-2,3,0][s]||0, lane=n===1?50:n===2?(tracks[s]||[30,70])[i]:[23+bend,48+bend*.5,76+bend][i];
    const y=86.8-s*72.8/Math.max(1,lengthOfRun()-1)+(n===1?0:(i===0?1.15:i===n-1?-1.45:-.15));
    return [lane,y];
  }
  const bend=[0,-4,3,-2,3,-4,2,0,0][s]||0;
  const lane=n===1?50:n===2?(i?70:30)+bend:19+i*31+bend*.35;
  const y=90-s*80/Math.max(1,lengthOfRun()-1)+(i===0&&n>1?1.2:i===n-1&&n>1?-1:0);
  return [lane,y];
}
function trail(x,y,a,b,state){
  if(!isLand()){
    const dx=a-x,dy=b-y;
    const sign=Math.sin(x*1.27+y*.75+a*.9+b*1.5)>=0?1:-1;
    const sway=sign*Math.min(10.5,Math.abs(dy)*1.12+1.3);
    const safe=v=>Math.max(17,Math.min(82,v));
    const d=`M${x},${y} C${safe(x+dx*.12+sway)},${y+dy*.36},${safe(a-dx*.13-sway*.72)},${y+dy*.66},${a},${b}`;
    return `<path d="${d}" class="roadEdge ${state}"/><path d="${d}" class="roadFill ${state}"/><path d="${d}" class="roadLight ${state}"/>`;
  }
  const mx=(x+a)/2,my=(y+b)/2,dx=(a-x)*.28;
  const d=`M${x},${y} C${x+dx},${my+1},${a-dx},${my-1},${a},${b}`;
  return `<path d="${d}" class="roadEdge ${state}"/><path d="${d}" class="roadFill ${state}"/><path d="${d}" class="roadLight ${state}"/>`;
}
// Every highlighted path and all available future links use identical shared junction geometry.
function v13MapLink(st,i,j,state){
  const from=run.map[st],to=run.map[st+1],p0=nodePos(st,i,from.length),p1=nodePos(st+1,j,to.length);
  if(!isLand()&&from.every(n=>n.next.length===to.length)&&from.length>1&&to.length>1){
    const y0=nodePos(st,0,1)[1],y1=nodePos(st+1,0,1)[1],dx=[-9,7,-5,8,-7,5,-6,3][st%8];
    const a=[50+dx,y0+(y1-y0)*.43],b=[50+dx*.55,y0+(y1-y0)*.60];
    return trail(...p0,...a,state)+trail(...a,...b,state)+trail(...b,...p1,state);
  }
  return trail(...p0,...p1,state);
}
const v13MapDefs=`<defs>
<pattern id="v13Soil" patternUnits="userSpaceOnUse" width="2.5" height="1.2">
 <rect width="2.5" height="1.2" fill="var(--trailA)"/>
 <g fill="var(--trailB)" opacity=".72"><rect x="0" y=".18" width=".52" height=".12"/><rect x="1.10" y=".42" width=".40" height=".18"/><rect x=".18" y=".95" width=".37" height=".10"/><rect x="2" y=".72" width=".34" height=".14"/></g>
 <g fill="var(--trailC)" opacity=".45"><rect x=".60" y=".50" width=".31" height=".1"/><rect x="1.63" y=".99" width=".34" height=".11"/><rect x="2.22" y=".09" width=".20" height=".11"/></g>
</pattern>
<filter id="v13Rough" filterUnits="userSpaceOnUse" x="-5" y="-5" width="110" height="110" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".56 1.25" numOctaves="2" seed="23" result="noise"/>
 <feDisplacementMap in="SourceGraphic" in2="noise" scale=".85" xChannelSelector="R" yChannelSelector="G"/>
</filter>
</defs>`;
const previewChip=(ic,txt,cls='')=>`<span class="rewardIcon ${cls}">${ico(ic,1.2)}<b>${txt}</b></span>`;
function routePreview(n,s){
 const m=worldLootMult()*pantryMult()*(1+.2*(run.asc||0));
 const range=(lo,hi,bonus=0)=>{const a=Math.round(lo*m)+bonus,b=Math.round(hi*m)+bonus;return a===b?String(a):a+'–'+b};
 if(n.type==='camp')return previewChip('heart','+'+Math.min(run.max-run.hp,Math.round(run.max*.3)))+previewChip('mejora','Mejora');
 if(n.type==='cave'){
  const ev=[
   ()=>previewChip('mejora','Mejora')+previewChip('bone','+3'),
   ()=>previewChip('heart','Riesgo')+previewChip('meat','+5'),
   ()=>previewChip('mazo','Rara','rarePreview')+previewChip('heart','−6'),
   ()=>previewChip('log','+6')+previewChip('stone','+6')+previewChip('heart','−5'),
   ()=>previewChip('chest','Equipo*')+previewChip('heart','+10'),
   ()=>previewChip('mazo','Rara','rarePreview')+previewChip('skull','Mald.')+previewChip('stone','+4')
  ][n.ev];return ev?ev():previewChip('chest','Decisión');
 }
 if(n.type==='treasure'){
  const tm=worldLootMult(),a=Math.round(3*tm),b=Math.round(6*tm);
  return previewChip('meat',a+'–'+b)+previewChip('log',a+'–'+b)+previewChip('stone',a+'–'+b)+previewChip('mazo','Carta')
 }
 if(n.type==='boss'&&tribal())return previewChip('meat',range(20,28))+previewChip('log',range(16,24))+previewChip('stone',range(16,24))+previewChip('bone','6')+previewChip('chest','Equipo*');
 let meat=0,mat=0,bones=0;
 n.foes?.forEach(id=>{const d=FOES[id],k=d.boss?3:d.el?2:1;if(d.k==='a'){meat+=k;if(d.el||d.boss)bones+=d.boss?3:2}else{mat+=k;if(d.el||d.boss)bones+=2}});
 const bonus=n.type==='el'&&!huntedElite()?CACHE:0;
 const meatRange=()=>{const f=TP('be1')?1.25:1;return Math.round(Math.round(3*meat*m)*f)+'–'+Math.round(Math.round(5*meat*m)*f)};
 return (meat?previewChip('meat',meatRange()):'')+(mat||bonus?previewChip('log',range(2*mat,4*mat,bonus))+previewChip('stone',range(2*mat,4*mat,bonus)):'')+(bones?previewChip('bone',range(bones,bones)):'')+(n.type==='boss'?previewChip('chest','Equipo*'):previewChip('mazo',modern()&&(n.type==='el'||s>=6)?'Rara':'Carta',modern()&&(n.type==='el'||s>=6)?'rarePreview':''))
}
function landmark(n){return n.foes?img(FOES[n.foes[0]].s,1,'landmarkSprite'):n.type==='camp'?img('b_fire',1,'landmarkSprite'):ico(NODE[n.type][0],2.7)}
let geoZoom=false,mapTravel=false;
function fitWorld(){
 const w=$('geoViewport'),world=$('geoWorld');if(!w||!world)return;
 const W=w.clientWidth,H=w.clientHeight;if(!W||!H)return;
 const portrait=!isLand();
 const ratio=portrait?512/1024:508/1024;
 const width=geoZoom?Math.min(W,H*ratio):Math.max(W,H*ratio);
 const height=width/ratio;
 world.style.width=width+'px';world.style.height=height+'px';
 world.style.left=(width<W?(W-width)/2:0)+'px';world.style.top=(height<H?(H-height)/2:0)+'px';
 // V18: el mapa empieza con tu posición a dos tercios de la vista y lo que viene encima.
 const heroPct=run.step?Math.min(97,nodePos(run.step-1,run.path[run.step-1],run.map[run.step-1].length)[1]+3.2):97;
 const nextPct=nodePos(run.step,0,1)[1];
 const focal=(heroPct+nextPct)/200*height-H*(portrait?.56:.55);
 mapLimits(W,H,width,height);
 MP.x=MP.maxX/2;MP.y=geoZoom?0:Math.max(0,Math.min(MP.maxY,focal));
 mapApply();
 w.classList.toggle('zoomedOut',geoZoom);
 $('miniToggle')?.setAttribute('aria-expanded',String(geoZoom));
 const miniLabel=$('miniToggle')?.querySelector('b');if(miniLabel)miniLabel.textContent=geoZoom?'ACERCAR':'MAPA ⤢';
 const hint=w.querySelector('.geoTitle>span');if(hint)hint.textContent=geoZoom?(portrait?'Mapa completo · acercar':'Vista completa · toca el mapa para acercar'):run.map[run.step].filter((n,i)=>reachable(run.step,i)).length+' destinos'+(MP.maxY>2?' · arrastra para mirar':portrait?'':' · toca para viajar');
 if(portrait)document.querySelectorAll('#mapw .v13Dest').forEach(b=>{b.disabled=geoZoom;b.setAttribute('aria-disabled',String(geoZoom))});
}
// ==== V18 mapa ====
// Arrastre con dedo o ratón (con inercia y límites), rueda en PC, y sin viajar por accidente al soltar un arrastre.
const MP={x:0,y:0,maxX:0,maxY:0,W:0,H:0,w:0,h:0,drag:null,eat:false,raf:0};
function mapLimits(W,H,w,h){Object.assign(MP,{W,H,w,h,maxX:Math.max(0,w-W),maxY:Math.max(0,h-H)})}
function mapApply(){
 const world=$('geoWorld');if(!world)return;
 MP.x=Math.max(0,Math.min(MP.maxX,MP.x));MP.y=Math.max(0,Math.min(MP.maxY,MP.y));
 world.style.transform='translate3d('+(-Math.round(MP.x))+'px,'+(-Math.round(MP.y))+'px,0)';
 const box=$('miniViewBox');if(box&&MP.h){box.style.top=(MP.y/MP.h*100)+'%';box.style.height=Math.min(100,MP.H/MP.h*100)+'%'}
 $('geoViewport')?.classList.toggle('v18canPan',!geoZoom&&(MP.maxY>2||MP.maxX>2));
}
function mapStop(){cancelAnimationFrame(MP.raf);MP.raf=0}
function mapGlide(vx,vy){
 mapStop();if(reduced())return;let last=performance.now();
 const step=t=>{const dt=Math.min(40,t-last);last=t;MP.x+=vx*dt;MP.y+=vy*dt;
  if(MP.x<=0||MP.x>=MP.maxX)vx=0;if(MP.y<=0||MP.y>=MP.maxY)vy=0;
  const k=Math.pow(.93,dt/16);vx*=k;vy*=k;mapApply();
  if(Math.abs(vx)+Math.abs(vy)>.015)MP.raf=requestAnimationFrame(step);else MP.raf=0};
 MP.raf=requestAnimationFrame(step);
}
$('mapw').addEventListener('pointerdown',e=>{
 MP.eat=false;const vp=e.target.closest('#geoViewport');
 if(!vp||geoZoom||mapTravel||e.button>0||e.target.closest('#miniToggle'))return;
 mapStop();$('geoWorld')?.classList.remove('v18ease');
 MP.drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,px:MP.x,py:MP.y,moved:false,th:e.pointerType==='mouse'?6:10,s:[[performance.now(),e.clientX,e.clientY]],vp};
});
addEventListener('pointermove',e=>{
 const d=MP.drag;if(!d||e.pointerId!==d.id)return;
 const dx=e.clientX-d.x0,dy=e.clientY-d.y0;
 if(!d.moved){if(Math.hypot(dx,dy)<d.th)return;d.moved=true;d.x0=e.clientX;d.y0=e.clientY;d.vp.classList.add('v18dragging');try{d.vp.setPointerCapture(e.pointerId)}catch(x){}return}
 MP.x=d.px-dx;MP.y=d.py-dy;mapApply();
 d.s.push([performance.now(),e.clientX,e.clientY]);if(d.s.length>6)d.s.shift();
 if(e.cancelable)e.preventDefault();
},{passive:false});
function mapRelease(e){
 const d=MP.drag;if(!d||e.pointerId!==d.id)return;MP.drag=null;
 d.vp.classList.remove('v18dragging');if(!d.moved)return;
 MP.eat=true;setTimeout(()=>{MP.eat=false},350);
 const now=performance.now(),s=d.s.filter(p=>now-p[0]<110);
 if(e.type==='pointerup'&&s.length>1){const a=s[0],b=s[s.length-1],dt=Math.max(16,b[0]-a[0]);mapGlide(-(b[1]-a[1])/dt,-(b[2]-a[2])/dt)}
}
addEventListener('pointerup',mapRelease);addEventListener('pointercancel',mapRelease);
// El clic que sigue a un arrastre no viaja.
$('mapw').addEventListener('click',e=>{if(MP.eat&&e.target.closest('#geoViewport')){MP.eat=false;e.stopPropagation();e.preventDefault()}},true);
$('mapw').addEventListener('wheel',e=>{
 if(!e.target.closest('#geoViewport')||geoZoom||MP.maxY<=0&&MP.maxX<=0)return;
 const k=e.deltaMode===1?32:e.deltaMode===2?MP.H:1,dy=(e.shiftKey?0:e.deltaY)*k,dx=(e.shiftKey?e.deltaY:e.deltaX)*k;
 const y=MP.y,x=MP.x;mapStop();$('geoWorld')?.classList.add('v18ease');MP.y+=dy;MP.x+=dx;mapApply();
 if(MP.y!==y||MP.x!==x)e.preventDefault();
},{passive:false});
$('mapw').onkeydown=e=>{const b=e.target.closest('[data-n]');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();b.click()}};
function drawMap(){
  document.body.classList.toggle('land',isLand());
  const portrait=!isLand();
  $('map').classList.add('v13-map');
  $('pathsGuide').classList.toggle('v13Luna',!!run.asc);
  const t=TERR[run.t];land($('mland'),t,'map');
  $('pathsGuide').textContent=run.asc?'Luna '+run.asc:'Rutas';
  $('pathsGuide').setAttribute('aria-label',run.asc?'Rutas · '+moonHint():'Rutas y objetivo de la aldea');
  $('mterr').innerHTML='<span class="uxStageTitle">'+t.n+' · Etapa '+(run.step+1)+'/'+run.map.length+'</span><div class="uxMapProgress" role="progressbar" aria-valuemin="0" aria-valuemax="'+run.map.length+'" aria-valuenow="'+run.step+'" aria-label="Etapas completadas">'+run.map.map((row,i)=>'<i class="'+(i<run.step?'done':i===run.step?'now':'')+'"></i>').join('')+'</div>';
  $('mhp').innerHTML=`${ico('heart',2)}<div class="bar"><i style="width:${run.hp/run.max*100}%"></i></div>${portrait?`<span class="v13hpText">${run.hp}/${run.max}</span>`:`${run.hp}/${run.max}`}`;
  let lines='',futureLines='',nodes='',miniNodes='',destinationCards='';
  const pathFor=(st,i,n)=>{
   if(st===0){if(!run.step&&reachable(st,i))lines+=trail(50,97,...nodePos(st,i,run.map[st].length),'nx');else if(run.path[0]===i)lines+=trail(50,97,...nodePos(st,i,run.map[st].length),'go')}
   if(st<lengthOfRun()-1&&run.path[st]===i&&st<run.step)run.map[st+1].forEach((_,j)=>{
     if(!n.next.includes(j))return;
     if(st===run.step-1)lines+=v13MapLink(st,i,j,'nx');
     else if(run.path[st+1]===j)lines+=v13MapLink(st,i,j,'go');
   });
  };
  run.map.forEach((row,s)=>row.forEach((n,i)=>{
    const [x,y]=nodePos(s,i,row.length);
    pathFor(s,i,n);
    const cls=s<run.step?(run.path[s]===i?'done':'past'):s===run.step?(reachable(s,i)?'available':'past'):'fut';
    const [ic,label]=NODE[n.type],name=n.foes?foeNames(n.foes):n.type==='cave'?EVENTS[n.ev].t:label;
    const hp=n.foes?n.foes.reduce((num,id)=>num+foeMaxHP(FOES[id],n.type==='boss'),0):0;
    const style=`left:${x}%;top:${y}%`;const rule=n.type==='boss'&&bossRule();const ruleChip=rule?'<span class="v15MapRule">'+ico(rule.ic,1)+rule.short+'</span>':'';
    if(cls==='available'){
      nodes+=`<button class="node now destination geoNode ${n.type} ${row.length===3?'three':''}" style="${style}" data-n="${i}" aria-label="${name} · ${routeInfo(n)||label}"><span class="disc geoDisc">${landmark(n)}</span><span class="geoSign"><b>${name}</b>${hp?'<small>♥ '+hp+' · '+(n.type==='boss'?'Jefe':n.type==='el'?'Élite':'Combate')+'</small>':''}<span class="geoRewards">${routePreview(n,s)}</span>${ruleChip}</span></button>`;
      if(portrait)destinationCards+=`<button type="button" class="v13Dest ${n.type}" data-n="${i}" aria-label="${name} · ${routeInfo(n)||label}"><span class="v13DestArt" aria-hidden="true">${landmark(n)}</span><span class="v13DestInfo"><b>${name}</b>${hp?`<small>${ico('heart',1)} ${hp}${n.type==='el'?' · Élite':n.type==='boss'?' · Jefe':''}</small>`:''}<span class="geoRewards">${routePreview(n,s)}</span>${ruleChip}</span></button>`;
    }else nodes+=`<div class="geoNode ${cls} ${n.type}${portrait&&cls==='done'&&s===run.step-1?' v13-last':''}" style="${style}"><span class="geoDisc">${landmark(n)}</span>${cls==='done'?'<span class="geoCheck">✓</span>':''}${cls==='fut'&&s<run.step+3?'<span class="geoFuture">'+label+'</span>':''}</div>`;
    miniNodes+=`<i class="miniStop ${cls} ${n.type}" style="${style}" title="${name}">${ico(ic,.68)}</i>`;
  }));
  for(let s=run.step;s<lengthOfRun()-1;s++){
    const from=run.map[s],to=run.map[s+1];
    if(portrait){from.forEach((n,i)=>n.next.forEach(j=>futureLines+=v13MapLink(s,i,j,'future')))}
    else if(from.every(n=>n.next.length===to.length)){
      const p0=nodePos(s,0,1),p1=nodePos(s+1,0,1),mid=[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2];
      from.forEach((n,i)=>futureLines+=trail(...nodePos(s,i,from.length),...mid,'future'));
      to.forEach((n,i)=>futureLines+=trail(...mid,...nodePos(s+1,i,to.length),'future'));
    }else from.forEach((n,i)=>n.next.forEach(j=>futureLines+=trail(...nodePos(s,i,from.length),...nodePos(s+1,j,to.length),'future')));
  }
  const orderPaths=(v)=>{const ps=[...new Set(v.match(/<path[^>]+\/>/g)||[])];return ['roadEdge','roadFill','roadLight'].map(k=>ps.filter(p=>p.includes(k)).join('')).join('')};
  const roads=orderPaths(futureLines)+orderPaths(lines);
  const [heroX,heroY]=run.step?nodePos(run.step-1,run.path[run.step-1],run.map[run.step-1].length):[50,97];
  const hx=heroX,hy=run.step?Math.min(97,heroY+(portrait?3.2:2.2)):heroY;
  const art=portrait?'art/v13map/terrain_'+WORLDART[run.t]+'.webp':'art/overworld_'+WORLDART[run.t]+'.webp';
  const routeCount=run.map[run.step].filter((n,i)=>reachable(run.step,i)).length;
  $('mapw').classList.remove('routeV7');$('mapw').classList.add('geoMap');
  $('mapw').innerHTML=`<div id="geoViewport" class="geoViewport biome${run.t}" style="--mapArt:url('${art}')"><div id="geoWorld" class="geoWorld"><svg class="geoRoads" viewBox="0 0 100 100" preserveAspectRatio="none">${portrait?v13MapDefs:''}${roads}</svg>${nodes}<div id="geoHero" class="geoHero" style="left:${hx}%;top:${hy}%">${frontHTML(1.1)}<span>TÚ</span></div></div><div class="geoTitle"><small>ETAPA ${run.step+1} DE ${lengthOfRun()}</small><b>${placeName(run.step)}</b><span>${routeCount} destinos · toca para viajar</span></div><button id="miniToggle" type="button" aria-label="Ampliar o reducir mapa" aria-expanded="false" class="miniMap"><div class="miniTerrain"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${roads}</svg>${miniNodes}<i class="miniPlayer" style="left:${hx}%;top:${hy}%"></i><span id="miniViewBox"></span></div><b>MAPA ⤢</b></button><span class="geoHint">Botín estimado sin bonificación de caza · *equipo si hay disponible</span></div>${portrait?`<div class="v13Choices" aria-label="Botín estimado sin bonificación de caza · equipo si hay disponible"><div class="v13ChoiceTitle">ELIGE TU CAMINO</div><div class="v13DestGrid ${routeCount===3?'three':routeCount===1?'single':''}" style="--v13n:${routeCount}">${destinationCards}</div></div>`:''}`;
  mapTravel=false;geoZoom=false;fitWorld();requestAnimationFrame(fitWorld);
  $('mleg').innerHTML='<h3>Leyenda</h3>'+Object.values(NODE).map(([ic,n])=>`<div class="li">${ico(ic,1.5)}${n}</div>`).join('');$('mexp').innerHTML='<h3>Exploración</h3>'+TERR.map((v,i)=>`<div class="li ${i===run.t?'':'off'}">${v.n}</div>`).join('')+`<p>Mazo ${run.deck.length} · Ruta ${run.seed.toString(36).toUpperCase()}</p><div class="cost">${resLine(run.loot)}</div>`;
  $('mleg').insertAdjacentHTML('beforeend','<p>Elige un destino disponible. La fogata cura o mejora cartas.</p>');
  $('mhaul').innerHTML='<span class="pouchTitle">BOLSA</span>'+RES.map(([k,ic,n])=>'<span class="pouchResource" title="'+n+'">'+ico(ic,1.6)+'<b>'+run.loot[k]+'</b></span>').join('')+'<span class="pouchResource pouchDeck">'+ico('mazo',1.6)+'<b>'+run.deck.length+'</b></span>';
}
$('mapw').addEventListener('click',e=>{
 if(e.target.closest('#miniToggle')||geoZoom&&e.target.closest('#geoViewport')){geoZoom=!geoZoom;mapStop();$('geoWorld')?.classList.add('v18ease');fitWorld();return}
 const b=e.target.closest('[data-n]');if(geoZoom||!b||mapTravel||!reachable(run.step,+b.dataset.n))return;
 mapTravel=true;sfx.card();const i=+b.dataset.n,n=run.map[run.step][i],hero=$('geoHero'),[x,y]=nodePos(run.step,i,run.map[run.step].length);
 if(hero){hero.style.left=x+'%';hero.style.top=y+'%';hero.classList.add('walking')}
 const step=run.step;
 setTimeout(()=>{if(!run||run.step!==step||!$('map').classList.contains('on')){mapTravel=false;return}run.path[step]=i;mapTravel=false;if(n.foes)startFight(n.foes,n.type);else if(n.type==='camp')camp();else if(n.type==='treasure')treasure();else cave(n.ev)},reduced()?20:330)
});
function nextStep(){run.step++;if(run.step>=lengthOfRun())return endRun(true);checkpoint('map');show('map');drawMap()}
$('mdeck').onclick=()=>showDeck('Tu mazo',null);
$('meq').onclick=()=>equipScreen(null,drawMap);

/* ---------- overlays ---------- */
let restoreFocus;
function ov(html,cls=''){
  const o=$('ov'),was=o.classList.contains('on');
  if(!was)restoreFocus=document.activeElement;
  o.className='ov on '+cls;delete o.dataset.chosen;o.innerHTML=html;o.onclick=null;o.scrollTop=0;
  o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.setAttribute('aria-label',o.querySelector('h2,.card b,h3')?.textContent||'Opciones');
  o.tabIndex=-1;o.focus({preventScroll:true});
  document.querySelectorAll('.scr').forEach(el=>el.inert=true);
  v18ovIn(o,!was);
  return o;
}
function closeOv(){
  v18ovOut($('ov'));$('ov').className='ov';$('ov').onclick=null;
  document.querySelectorAll('.scr').forEach(el=>el.inert=false);
  if(restoreFocus?.isConnected)restoreFocus.focus({preventScroll:true});
  restoreFocus=null;
}
function baseCost(c){const d=CARDS[c.id];return c.up&&d.uc!==undefined?d.uc:d.c}
// Rastreadora: la primera carta guardada (de un turno a otro) que juegas cada turno cuesta 1 menos. Es lo que enseña la carta.
function costNow(c){const b=baseCost(c);return F&&c._el&&c.kept&&!F.keptUsed&&mentorIs('rastreadora')?Math.max(0,b-1):b}
// Tambor: la próxima carta con coste sale gratis. La carta sigue enseñando su coste; el aviso va aparte.
function costOf(c){if(F&&F.free&&c._el&&costNow(c)>0)return 0;return costNow(c)}
function cardValues(c){const d=CARDS[c.id],v=(c.up?d.u:d.v).slice();if(modern()){if(['cuero','esquiva','contra','muralla'].includes(c.id))v[0]+=1;if(c.id==='contra')v[1]+=1;if(c.id==='cardo')v[0]+=1;if(c.id==='trampa')v[0]+=2}if(quickBalance()){const push={garrote:1,piedra:1,doble:1,antorcha:1,lanza:2,hacha:1,boleadora:1,mazazo:3,lanza_ignea:2,ascendente:1,martillo_esquirlas:1};v[0]+=(push[c.id]||0);if(['antorcha','lanza_ignea'].includes(c.id))v[1]++;if(c.id==='incendio')v[0]++}return v}
function attackBase(c,v,f=foe()){
 if(c.id==='embestida')return F.block+v[0];
 if(c.id==='frenesi')return v[0]*(F.played+1);
 if(c.id==='ascendente')return v[0]+(F.played>=2?v[1]:0);
 if(c.id==='torbellino')return v[0]+(F.played>=2?v[2]:0);
 if(c.id==='martillo_esquirlas')return v[0]+(f.block?v[1]:0);
 return v[0]
}
const attackHits=(c,v)=>['doble','lluvia','torbellino'].includes(c.id)?v[1]:1;
const guardValue=(c,v)=>v[0]+(c.id==='guardia'&&foe()&&foeForecast(foe()).dmg?v[1]:0);
const burnGain=(c,v)=>c.id==='avivar'?v[0]+Math.min(v[1],foe().burn):v[0];
const cardKind=c=>{const t=CARDS[c.id].t;return t==='pow'?'skl':t};
function cardHTML(c,live){
  if(live&&F?.blinded&&rebalanced())return '<div class="card cur mudCard" data-rarity="Oculta"><div class="mudArt"></div><span class="co">'+costNow(c)+'</span><small class="srTitle">Carta cubierta por lodo</small></div>';
  const d=CARDS[c.id],v=cardValues(c);
  let txt=d.d.replace(/\{(\d)\}/g,(m,i)=>v[i]);
  if(live&&d.t==='atk'&&!['embestida','frenesi'].includes(c.id)){const dm=dmgOut(attackBase(c,v),c.id),hits=attackHits(c,v),follow=dmgOut(attackBase(c,v),c.id,true);if(hits>1&&dm!==follow)txt='Daño <em>'+(dm+follow*(hits-1))+'</em> en '+hits+' golpes';else if(dm!==v[0])txt=txt.replace(/Daño \d+/,`Daño <em>${dm}</em>`)}
  if(live&&c.id==='embestida')txt=`Daño <em>${dmgOut(F.block+v[0],c.id)}</em>`;
  if(live&&c.id==='frenesi')txt=`Daño <em>${dmgOut(v[0]*(F.played+1),c.id)}</em> (${v[0]} por carta)`;
  if(live&&c.id==='guardia')txt='Bloqueo <em>'+guardValue(c,v)+'</em> · Según aviso rival';
  if(live&&c.id==='avivar')txt='Quema <em>'+burnGain(c,v)+'</em> · Potencia brasas';
  if(live===1&&['ascendente','torbellino','martillo_esquirlas'].includes(c.id))txt='Daño <em>'+dmgOut(attackBase(c,v),c.id)+'</em>'+(attackHits(c,v)>1?' ×'+attackHits(c,v):'')+' · '+(c.id==='martillo_esquirlas'?'Contra Bloqueo':'Combo');
  const size=txt.replace(/<[^>]+>/g,'').length>25?'long':'',tier=d.r===2?'rare':d.r===1?'uncommon':'',rarity=d.r===2?'Rara':d.r===1?'Poco común':'Común';
  const kept=live&&costNow(c)<baseCost(c)?'kept':'',combo=live&&tribal()&&F&&F.lastT&&cardKind(c)!=='cur'&&cardKind(c)!==F.lastT?'combo':'';
  return `<div class="card ${d.t} ${size} ${c.up?'up':''} ${tier} ${kept} ${combo}" data-rarity="${rarity}"><div class="art" style="background-image:url(${SRC('k_'+c.id)})"></div>${tier?'<span class="rarityGem" aria-label="'+rarity+'">'+(tier==='rare'?'✦':'◆')+'</span>':''}<div class="fr"></div><span class="co">${live?costNow(c):baseCost(c)}</span><b style="--nf:${Math.min(.13,1.42/(d.n.length+(c.up?1:0)))}">${d.n}${c.up?'+':''}</b><small><span>${txt}</span></small></div>`;
}
function cardGuide(c){
  const d=CARDS[c.id],type={atk:'Ataque',def:'Defensa',skl:'Habilidad',pow:'Poder',cur:'Maldición'}[d.t];
  const help={
    brasa:'Quema sin energía; se consume al usarla.',
    avivar:'Añade hasta el máximo indicado según la Quema existente.',
    lanza_ignea:'Daño directo y Quema que atraviesa bloqueo.',
    ascendente:'Juega primero dos cartas para potenciar este golpe.',
    rugido_cazador:'Una vez por pelea, gana Furia y roba otra carta.',
    torbellino:'Tras dos cartas mejora cada uno de los tres golpes.',
    guardia:'Bloqueo adicional si la primera carta anunciada causa daño.',
    pua:'Bloqueo y Espinas persistentes; se consume al jugarla.',
    fortaleza:'Conserva bloqueo restante para el siguiente turno; Espinas solo este turno.',
    martillo_esquirlas:'Hace más daño si el rival ya tiene bloqueo.',
    grito:'La Furia aumenta cada golpe durante esta pelea.',
    rugido:'La Furia favorece las cartas que golpean varias veces.',
    frenesi:'Juega cartas baratas antes para acumular golpes.',
    contra:'Las Espinas devuelven daño cuando te golpean.',
    cardo:'Las Espinas duran hasta que termina esta pelea.',
    embestida:'Primero acumula bloqueo y después ataca.',
    antorcha:'La Quema hace daño antes de la respuesta rival y baja en uno.',
    incendio:'La Quema ignora el bloqueo y disminuye en uno cada turno.',
    tambor:'Resérvalo para una carta cara. Las cartas gratis no consumen el efecto.',
    trampa:'Detiene un golpe. Un ataque múltiple puede atravesarla.',
    boleadora:'Débil reduce en un cuarto el daño del rival.',
    hierbas:'Cura el veneno. No elimina la Quema.',
    danza:quickBalance()?'El límite de mano es de ocho cartas.':'El límite de mano es de diez cartas.',
    pintura:'La Racha aumenta el daño durante el turno actual.',
    afilar:'Beneficia a todos los Garrotazos de esta pelea.',
    ojo:'Revela la próxima jugada sin gastar el ataque del rival.',
    muralla:'El bloqueo que sobreviva se conserva al empezar el próximo turno.',
    maldicion:'Jugarla la aparta por esta pelea. En la fogata puedes eliminarla del mazo.'
  };
  return '<b>'+type+' · '+costOf(c)+' de energía · '+(d.r===2?'Rara':d.r===1?'Poco común':'Común')+'</b><p>'+(help[c.id]|| (d.t==='atk'?'La Furia y la Racha aumentan el daño de tus golpes.':d.t==='def'?'El bloqueo normal se pierde al comenzar tu turno.':'El efecto se aplica al jugarla.'))+'</p>';
}
function inspectDeck(cards,i,onPick,title,back){
  const c=cards[i],upgrade=title.startsWith('Afilar'),preview=upgrade?{...c,up:true}:c;
  const label=back?'Añadir al mazo':upgrade?'Afilar':'Quemar';
  const note=back?'En tu mazo · '+run.deck.filter(x=>x.id===c.id).length+' × '+CARDS[c.id].n:
    upgrade?'Antes de afilar · '+costOf(c)+' de energía · '+CARDS[c.id].d.replace(/\{(\d)\}/g,(_,j)=>CARDS[c.id].v[j]):
    onPick?'Se elimina de esta cacería.':'';
  const o=ov('<div class="inspect static">'+cardHTML(preview)+'<div class="pan">'+cardGuide(preview)+(note?'<p class="compare">'+note+'</p>':'')+
   '<div class="row"><button class="btn" id="prev" aria-label="Anterior">←</button><b>'+(i+1)+' / '+cards.length+'</b><button class="btn" id="next" aria-label="Siguiente">→</button></div>'+
   (onPick?'<button class="btn cy" id="applyCard">'+label+'</button>':'')+
   '<button class="btn" id="backDeck">'+(back?'Ver opciones':'Volver al mazo')+'</button></div></div>','detail'+(back?' v14p-reward-detail':''));
  o.onclick=e=>{
    const id=e.target.id;
    if(id==='applyCard'&&onPick){closeOv();onPick(i)}
    if(id==='backDeck')return back?back():showDeck(title,onPick,cards);
    if(id==='prev'||id==='next')inspectDeck(cards,(i+cards.length+(id==='prev'?-1:1))%cards.length,onPick,title,back);
  };
}
function fieldGuide(){
  const content=$('ov').innerHTML,back=$('ov').onclick;
  const o=ov('<div class="pan guide"><h2>Guía de cacería</h2>'+
    [['energia','Energía',rebalanced()?'Tienes 3 de base. Las mejoras de primer turno no se acumulan; máximo '+energyLimit()+' de energía. El coste está arriba de cada carta.':'Alternas '+(S.lv.totem>=3?4:3)+' y '+((S.lv.totem>=3?4:3)-(TP('en3')?0:1))+' de base. El primer turno puede dar más. El coste está arriba en cada carta.'],
    ['flame',TERR[run.t].n,ENV[TERR[run.t].env].d+'. '+['Aprovecha el robo extra para hacer una racha.','Gasta el bloqueo antes de la ventisca.','Busca una fogata y guarda curación para el jefe.'][run.t]],
    ['mazo','Mano','Toca o desliza para leer las cartas sin gastar energía. Arrastra hacia arriba y suelta en el campo para jugar; devuelve la carta para cancelar. Con teclado, J juega la carta enfocada.'],
    ['eye','Rival','Sobre el rival ves todo su próximo turno: daño total en rojo, Bloqueo en azul y cuántas cartas trae. El color de cada reverso dice el tipo.'],
    ['racha','Racha',tribal()?'Cambia de tipo de carta (ataque, defensa, habilidad) y la Racha sube 1. Suma daño a tus golpes del turno, máximo 3. La Furia dura toda la pelea.':'Cada carta suma daño a los siguientes ataques del turno. El máximo de racha en las nuevas cacerías es 3. La Furia dura toda la pelea.'],
    ['escudo','Bloqueo','Absorbe daño hasta tu siguiente turno. Las Espinas devuelven daño.'],
    ['quema','Quema y veneno','Hacen daño cada turno y bajan en uno. Hierbas limpia el veneno.'],
    ['cansado','Cansancio','Rebarajar el descarte cuesta vida. El coste aumenta con cada barajada.'],
    ['flame','Fogata','Descansa, mejora una carta o quítala del mazo. Saltar un premio también puede ser útil.']]
    .map(([ic,n,t])=>'<div>'+ico(ic,1.8)+'<p><b>'+n+'</b> · '+t+'</p></div>').join('')+
    '<button class="btn cy" id="backGuide">Volver</button></div>');
  o.onclick=e=>{if(e.target.id==='backGuide'){ov(content).onclick=back}};
}

function showDeck(title,onPick,list){
  const cards=list||run.deck;
  const o=ov(`<h2>${title}</h2><p>${onPick?'Elige y confirma la carta':cards.length+' cartas · Toca para examinar'}</p><div class="grid static">${cards.map((c,i)=>`<button data-i="${i}">${cardHTML(c)}</button>`).join('')}</div><button class="btn" id="ovx">${onPick?'Cancelar':'Cerrar'}</button>`);
  o.onclick=e=>{if(e.target.id==='ovx'){closeOv();if(F)checkAuto();onPick&&onPick(-1);return}const b=e.target.closest('[data-i]');if(b)inspectDeck(cards,+b.dataset.i,onPick,title)};
}
function earnedLine(l){return RES.filter(([k])=>l[k]>0).map(([k,ic,n])=>'<span class="earnedChip">'+ico(ic,2.2)+'<b>+'+l[k]+'</b><small>'+n+'</small></span>').join('')||'<span>Sin botín</span>'}
const TITLE_ART={victoria:'¡Victoria!',derrota:'¡Derrota!',jefe:'¡Jefe vencido!',tesoro:'¡Tesoro!',caceria:'¡Cacería completada!',ofrenda:'Ofrenda'};
function themedTitle(key,tag='h2'){
  const label=TITLE_ART[key];return `<${tag} class="themedTitle title-${key}"><img src="art/title_${key}.webp" alt="" role="presentation" draggable="false"><span class="srTitle">${label}</span></${tag}>`;
}
// V19: si la escena está en V19ART usa su arte de relleno (o el montaje fondo + figura) y deja anotado el archivo que se espera.
function taleArt(key,alt=''){
 const a=typeof V19ART!=='undefined'&&V19ART[key];
 if(!a)return '<img class="storyArt" src="'+SRC('story_'+key)+'" alt="'+alt+'">';
 if(a.now)return '<img class="storyArt'+(a.cls?' '+a.cls:'')+'" src="'+SRC(a.now)+'" alt="'+alt+'" data-v19art="'+a.file+'">';
 return '<img class="storyArt v19bg" src="'+SRC(a.bg)+'" alt="'+alt+'" data-v19art="'+a.file+'"><img class="v19spr" src="'+SRC(a.spr)+'" alt="" aria-hidden="true">';
}
function storyScene(kicker,title,key,copy,content,alt=''){
  return `<article class="sceneChapter"><div class="chapterArt">${taleArt(key,alt)}<div class="chapterBadge">${kicker}</div></div><div class="chapterBody">${key==='win'?themedTitle('caceria'):key==='lose'?themedTitle('derrota'):'<h2>'+title+'</h2>'}<p class="chapterCopy">${copy}</p>${content}</div></article>`;
}
function actionTile(id,ic,title,detail,disabled=false,risk=false){
  return `<button id="${id}" class="actionTile ${risk?'risk':''}" ${disabled?'disabled':''}><span class="actionIcon">${ico(ic,1.8)}</span><span><b>${title}</b><small>${detail}</small></span><span class="destArrow">›</span></button>`;
}
const SCENE_SPOTS={
 e0:[[73,29],[82,67]],e1:[[26,35],[76,45]],e2:[[74,46],[24,78]],e3:[[76,31],[21,72]],e4:[[65,38],[48,67]],e5:[[52,33],[52,75]],camp:[[33,42],[19,67],[82,69],[66,50]],
 e6:[[48,40],[78,60]],e7:[[30,40],[72,30]],e8:[[52,42],[20,70]],e9:[[72,30],[80,70]],e10:[[50,45],[78,72]],e11:[[50,35],[22,72]]
};
function sceneHotspot(id,ic,title,detail,pos,disabled=false,risk=false){
 const attr=v=>String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
 return `<button id="${id}" class="sceneHotspot ${risk?'risk':''}" style="--spotX:${pos[0]}%;--spotY:${pos[1]}%" ${disabled?'disabled':''} aria-label="${attr(title+' · '+detail)}" aria-pressed="false" data-title="${attr(title)}" data-detail="${attr(detail)}" data-v13p-icon="${ic}"><span aria-hidden="true" class="objectGlint"></span></button>`;
}
// Examinar un objeto no ejecuta la decisión. Una segunda pulsación confirma.
function selectSceneAction(o,e,targets){
 const v13proxy=e.target.closest('.v13p-scene-actions button');
 const chosen=v13proxy?o.querySelector('#'+v13proxy.id.replace('v13p-','')):e.target.closest(targets);
 if(e.target.closest('#sceneConfirm'))return o.dataset.chosen||null;
 if(!chosen||chosen.disabled)return null;
 if(o.dataset.chosen===chosen.id)return chosen.id;
 // V19: la fila de texto ya dice qué ganas y qué arriesgas, así que tocarla decide (2 toques: decidir y Continuar). El destello de la imagen sigue pidiendo confirmar.
 if(v13proxy)return chosen.id;
 o.dataset.chosen=chosen.id;
 o.querySelectorAll('.sceneHotspot').forEach(b=>{b.classList.toggle('focused',b===chosen);b.setAttribute('aria-pressed',String(b===chosen))});
 o.querySelectorAll('.v13p-scene-actions button').forEach(b=>b.setAttribute('aria-pressed',String(b.id==='v13p-'+chosen.id)));
 const preview=o.querySelector('.sceneChoice');
 if(preview){
  preview.replaceChildren();
  const name=document.createElement('strong');name.textContent=chosen.dataset.title+'. ';
  const detail=document.createElement('span');detail.textContent=chosen.dataset.detail;
  const confirm=document.createElement('button');confirm.id='sceneConfirm';confirm.className='sceneWordAction';confirm.textContent='Hacerlo ›';
  preview.append(name,detail,confirm);
 }
 o.querySelector('.dialogueTitle>span').textContent='Toca de nuevo el objeto o confirma';
 sfx.card();return null;
}
function immersiveScene(kicker,title,key,copy,spots='',after='',alt=''){
 const glows={camp:[79,75],sharp:[83,53],burn:[81,65],e0:[43,48],e0a:[54,45],e0b:[53,54],e5:[55,65],e5a:[55,65],e5b:[55,65],e1:[49,35],e1a:[48,36]};
 const [gx,gy]=glows[key]||[56,63];
 const v13opts=spots?Array.from(new DOMParser().parseFromString(spots,'text/html').querySelectorAll('.sceneHotspot')).map(b=>actionTile('v13p-'+b.id,b.dataset.v13pIcon,b.dataset.title,b.dataset.detail,b.disabled,b.classList.contains('risk'))).join(''):'';

 return `<article class="immersiveFrame ${spots?'hasSpots':'sceneResolved'}" data-scene="${key}"><div class="sceneVisual" style="--glowX:${gx}%;--glowY:${gy}%">${taleArt(key,alt)}<div class="sceneLight"></div><div class="sceneVignette"></div>${spots}</div><div class="sceneDialogue"><small class="sceneKicker">${kicker}</small><div class="dialogueTitle"><h2>${title}</h2>${spots?'<span>Toca los destellos para examinar</span>':''}</div><p class="sceneNarration">${copy}</p>${spots?'<div class="v13p-scene-actions">'+v13opts+'</div><div class="sceneChoice" aria-live="polite"></div>':''}${after}</div></article>`;
}
// ==== V19 historia ====
// Facciones, arte de relleno (V19ART), introducción de facción, objetivos de tramo, encuentros por mundo,
// "el próximo rival" (run.v19n), la línea de la tribu al volver y el brillo del Fuego Común.
const V19FAC=[
 {n:'Clan Colmillo',ley:'la fuerza de la manada',c:'#ff7a5c'},
 {n:'Pueblo del Mamut',ley:'la paciencia',c:'#9fd8ff'},
 {n:'Culto de la Brasa',ley:'el sacrificio',c:'#ffab3d'}
];
// Arte. now = archivo que se usa hoy (art/<now>.webp). file = imagen pedida a Marvic (508×508, en art/).
// Cuando llegue la imagen, pon now:'<file sin .webp>' y borra bg/spr/cls. bg+spr = montaje de relleno (fondo del mundo + figura).
const V19ART={
 // Historia (4 viñetas)
 hist1:{now:'story_e0',file:'v19/historia_1_bestias.webp'},
 hist2:{now:'story_lose',file:'v19/historia_2_tribus_perdidas.webp'},
 hist3:{now:null,file:'v19/historia_3_tres_pueblos.webp'},
 hist4:{now:'story_win',file:'v19/historia_4_fuego_comun.webp'},
 // Facciones (primera vez en su mundo)
 fac0:{bg:'bg_bosque_vertical_nuevo',spr:'jefe',file:'v19/faccion_clan_colmillo.webp'},
 fac1:{bg:'bg_tundra_vertical_nuevo',spr:'mamut',file:'v19/faccion_pueblo_mamut.webp'},
 fac2:{bg:'bg_volcan_vertical_nuevo',spr:'guerreroF',file:'v19/faccion_culto_brasa.webp'},
 // Encuentros por mundo
 e6:{now:'event_reserve_spear',file:'v19/evento_explorador_clan.webp'},e6a:{now:'story_e2a',file:'v19/evento_explorador_clan_fuego.webp'},e6f:{bg:'bg_bosque_vertical_nuevo',spr:'lobo',file:'v19/evento_explorador_clan_trampa.webp'},e6b:{now:'event_reserve_spear',file:'v19/evento_explorador_clan.webp'},
 e7:{now:'story_e0',cls:'v19dusk',file:'v19/evento_guarida_manada.webp'},e7a:{now:'story_treasure',cls:'v19dusk',file:'v19/evento_guarida_collar.webp'},e7f:{bg:'bg_bosque_vertical_nuevo',spr:'lobo',file:'v19/evento_guarida_loba.webp'},e7b:{now:'story_e0b',cls:'v19dusk',file:'v19/evento_guarida_manos.webp'},
 e8:{bg:'bg_tundra_vertical_nuevo',spr:'mamut',file:'v19/evento_anciano_mamut.webp'},e8a:{bg:'bg_tundra_vertical_nuevo',spr:'mamut',file:'v19/evento_anciano_mamut.webp'},e8b:{now:'story_e3a',file:'v19/evento_anciano_paso.webp'},
 e9:{now:'story_e0',cls:'v19ice',file:'v19/evento_los_que_se_apagaron.webp'},e9a:{now:'story_treasure',cls:'v19ice',file:'v19/evento_apagados_hallazgo.webp'},e9b:{now:'story_camp',cls:'v19ice',file:'v19/evento_apagados_fuego.webp'},
 e10:{now:'event_reserve_rune',cls:'v19ember',file:'v19/evento_sacerdote_brasa.webp'},e10a:{now:'story_e5a',cls:'v19ember',file:'v19/evento_sacerdote_pacto.webp'},e10b:{now:'event_reserve_rune',cls:'v19ember',file:'v19/evento_sacerdote_brasa.webp'},
 e11:{now:'story_e5',cls:'v19ember',file:'v19/evento_los_que_tomaron.webp'},e11a:{now:'story_e0b',cls:'v19ember',file:'v19/evento_tomaron_pinturas.webp'},e11b:{now:'story_e5b',cls:'v19ember',file:'v19/evento_tomaron_tizon.webp'},
 // Objetivos de tramo: fondo del mundo + el rival real de la pelea que viene (spr se pone al abrir)
 o0:{bg:'bg_bosque_vertical_nuevo',spr:'lobo',file:'v19/objetivo_ofrenda.webp'},
 o1:{bg:'bg_tundra_vertical_nuevo',spr:'loboB',file:'v19/objetivo_paso.webp'},
 o2:{bg:'bg_volcan_vertical_nuevo',spr:'guerreroF',file:'v19/objetivo_ritual.webp'}
};
function v19S(){if(!S.v19||typeof S.v19!=='object')S.v19={};const v=S.v19;v.fac??={};v.tr??={};v.said??={};return v}
// Lo que le pasa al próximo rival (sobrevive al guardado porque va en run).
function v19Next(m){run.v19n??={};for(const k in m)run.v19n[k]=(run.v19n[k]||0)+m[k]}
function v19NextText(m){const t=[];if(m.weak)t.push('Débil '+m.weak);if(m.fury)t.push('+'+m.fury+' Furia');if(m.burn)t.push('Quema '+m.burn);if(m.block)t.push('+'+m.block+' Bloqueo');return t.join(' · ')}
function v19ApplyNext(type){
 if(!F||!run)return;const n=run.v19n,bb=type==='boss'?run.v19boss:0;if(!n&&!bb)return;
 const all={};if(n){Object.assign(all,n);delete run.v19n}if(bb){all.block=(all.block||0)+bb;delete run.v19boss}
 F.foes.forEach(f=>{f.weak+=all.weak||0;f.fury+=all.fury||0;f.burn+=all.burn||0;f.block+=all.block||0});
 try{drawFoe()}catch(e){}
 setTimeout(()=>F&&uxToast((type==='boss'&&bb?'El ritual se cumplió · ':'Lo que hiciste en el camino · ')+v19NextText(all)),1500);
}
// ---- Objetivos de tramo: salen antes de una pelea normal, una vez por cacería ----
// a/b: [título, una línea con qué ganas y qué arriesgas, efecto]. goal = se decide en la pelea que sigue.
const V19OBJ=[
 {t:'La ofrenda de la manada',copy:f=>'Colgaron carne fresca de un hueso marcado con sangre. Es la ofrenda del Clan: si '+f+' llega a comérsela, pelea con más rabia.',
  a:['Destruir la ofrenda','3 de 4: llega con Débil 2 · 1 de 4: te descubren, −6 vida',r=>{if(Math.random()<.75){v19Next({weak:2});return {ok:true,m:'El rival llega con Débil 2.',s:'Tiras la carne por el barranco. Abajo se oyen gruñidos que se pelean por ella.'}}r.hp=Math.max(1,r.hp-6);return {ok:false,m:'−6 vida · La ofrenda queda.',s:'Un vigía del Clan te ve antes de que llegues. Te tira una piedra y grita para avisar.'}}],
  b:['Llevártela','+6 carne · El rival llega con +2 Furia',r=>{r.loot.c+=6;v19Next({fury:2});return {m:'+6 carne · El rival llega con +2 Furia.',s:'Te echas la carne al hombro. La manada huele que alguien le robó.'}}]},
 {t:'Que no cierren el paso',copy:f=>'El Pueblo del Mamut viene a cerrar con piedras el único paso hacia la piedra buena. '+f[0].toUpperCase()+f.slice(1)+' va delante.',
  a:['Defender el paso','Gana en 3 turnos o menos: +8 piedra y +3 hueso · Si tardas: −4 piedra',r=>{r.v19goal={w:1,turns:3};return {m:'Objetivo: gana esta pelea en 3 turnos o menos.',s:'Te plantas en medio del paso. Si te mueves rápido, no les da tiempo a cerrarlo.'}}],
  b:['Dejarlos cerrarlo','−5 vida por el rodeo · Respetan tu calma: el rival llega con Débil 1',r=>{r.hp=Math.max(1,r.hp-5);v19Next({weak:1});return {m:'−5 vida · El rival llega con Débil 1.',s:'Te apartas y los dejas trabajar. Uno de los viejos te mira largo rato, sin rabia. Te toca dar la vuelta larga por el hielo.'}}]},
 {t:'El ritual de la grieta',copy:f=>'Abajo, el Culto de la Brasa le da de comer a una grieta de lava. Cuando el canto termine, su jefe saldrá con piel de piedra. '+f[0].toUpperCase()+f.slice(1)+' cuida la entrada.',
  a:['Interrumpir el ritual','Gana en 3 turnos o menos: +5 hueso · Si tardas: el jefe empieza con +10 Bloqueo',r=>{r.v19goal={w:2,turns:3};return {m:'Objetivo: gana esta pelea en 3 turnos o menos.',s:'Bajas corriendo hacia el canto. Tienes poco tiempo antes de que termine.'}}],
  b:['Dejarlos cantar','+8 vida ahora · El jefe empieza con +10 Bloqueo',r=>{const got=Math.min(8,r.max-r.hp);r.hp+=got;r.v19boss=(r.v19boss||0)+10;return {m:(got?'+'+got+' vida':'Vida al máximo')+' · El jefe empieza con +10 Bloqueo.',s:'Te sientas en la piedra caliente y recuperas el aire. El canto sigue subiendo.'}}]}
];
function v19Goal(won){
 const g=run&&run.v19goal;if(!g||!F)return;delete run.v19goal;const ok=won&&F.turn<=g.turns;let msg;
 if(g.w===1){if(ok){run.loot.p+=8;run.loot.h+=3;msg='¡Paso defendido! +8 piedra y +3 hueso'}else{run.loot.p=Math.max(0,run.loot.p-4);msg='Cerraron el paso · −4 piedra del botín'}}
 if(g.w===2){if(ok){run.loot.h+=5;msg='¡Ritual roto! +5 hueso · El jefe no tendrá piel de piedra'}else{run.v19boss=(run.v19boss||0)+10;msg='El canto terminó · El jefe empezará con +10 Bloqueo'}}
 if(msg)setTimeout(()=>uxToast(msg),700);
}
function v19Objective(ids,type){
 const t=run.t,o=V19OBJ[t],fac=V19FAC[t],fn=foeNames(ids),who=(ids.length>1?'la cuadrilla de ':'el ')+fn;
 V19ART['o'+t].spr=FOES[ids[0]].s;
 const spots=sceneHotspot('e1',['flame','reloj','flame'][t],o.a[0],o.a[1],[28,52],false,true)+sceneHotspot('e2',['meat','stone','heart'][t],o.b[0],o.b[1],[74,40],false,true);
 const box=ov(immersiveScene('OBJETIVO DEL TRAMO · '+fac.n.toUpperCase(),o.t,'o'+t,o.copy(who),spots,'',o.t),'storyView immersiveStory v19obj');
 box.onclick=e=>{const ch=selectSceneAction(box,e,'#e1,#e2');if(!ch)return;const r=(ch==='e1'?o.a:o.b)[2](run);sfx.card();
  const b2=ov(immersiveScene('OBJETIVO DEL TRAMO',o.t,'o'+t,r.s,'','<div class="chapterOutcome'+(r.ok===false?' v19bad':r.ok===true?' v19good':'')+'"><span>'+(r.ok===true?'SALIÓ BIEN':r.ok===false?'SALIÓ MAL':'ANTES DE LA PELEA')+'</span><b>'+r.m+'</b></div><button class="big sceneContinue" id="ok">¡A pelear!</button>'),'storyView immersiveStory v19obj');
  b2.onclick=e2=>{if(!e2.target.closest('#ok'))return;closeOv();v19StartFight(ids,type);v19ApplyNext(type);if(run.v19goal)setTimeout(()=>F&&uxToast('Objetivo: gana en '+run.v19goal.turns+' turnos o menos'),1600)}};
}
const v19StartFight=startFight;
startFight=function(ids,type){
 const o=run&&run.v19o;
 if(o&&!o.done&&type==='fight'&&run.step>=o.at&&V19OBJ[run.t]&&!$('ov').classList.contains('on')){o.done=1;return v19Objective(ids,type)}
 v19StartFight(ids,type);v19ApplyNext(type);
};
const v19WinFight=winFight;
winFight=function(){v19Goal(true);return v19WinFight.apply(this,arguments)};
// Cada mundo pone primero sus propios encuentros en las cuevas del mapa. Mismo azar con la misma semilla.
const v19GenMap=genMap;
genMap=function(){
 v19GenMap.apply(this,arguments);if(!run?.map)return;
 let st=(run.seed^0x5bd1e995)>>>0;const rnd=n=>{st=(Math.imul(st,1664525)+1013904223)>>>0;return Math.floor(st*n/4294967296)};
 const mix=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const own=mix(EVENTS.map((e,i)=>e.w===run.t?i:-1).filter(i=>i>=0)),gen=mix(EVENTS.map((e,i)=>e.w==null?i:-1).filter(i=>i>=0));
 let k=0;run.map.forEach(row=>row.forEach(n=>{if(n.type!=='cave')return;const first=k++%2===0?own:gen,src=first.length?first:(first===own?gen:own);if(src.length)n.ev=src.shift()}));
 run.v19o={at:2+rnd(2),done:0};
};
// ---- Introducción de facción: la primera vez que sales a su mundo ----
const V19FAC_INTRO=[
 ['Eran gente de fuego, como tú. Colmillo Rojo los convenció de apagarlo y correr con los lobos. Ahora cazan en manada y el débil no come.','«Tu fuego te hace débil. La manada no comparte».'],
 ['Son viejos y se acuerdan de todo. Llevan amuletos y entierran a sus muertos bajo la nieve. No odian a los humanos: solo quieren que se vayan.','«Esperamos más de lo que dura tu fuego».'],
 ['No adoran al fuego: lo quieren solo para ellos. Queman lo que no pueden tener, y se queman a sí mismos para probar que lo merecen.','«Un fuego que se reparte se apaga».']
];
function v19FacIntro(t,then){
 const f=V19FAC[t],[copy,quote]=V19FAC_INTRO[t];
 const o=ov(immersiveScene('TERRITORIO DEL '+f.n.toUpperCase(),f.n,'fac'+t,copy,'','<p class="v19quote" style="--fc:'+f.c+'">'+quote+'</p><p class="v19law">Su ley: <b style="color:'+f.c+'">'+f.ley+'</b></p><button class="big sceneContinue" id="ok">Entrar al territorio</button>',f.n),'storyView immersiveStory v19fac');
 o.onclick=e=>{if(!e.target.closest('#ok'))return;v19S().fac[t]=1;save();closeOv();then()};
}
const v19StartRun=startRun;
startRun=function(role){
 if(MENTORS[role]&&!S.initiationPending&&V19FAC[S.terr]&&!v19S().fac[S.terr])return v19FacIntro(S.terr,()=>v19StartRun(role));
 return v19StartRun(role);
};
// ---- Al volver a la aldea: una línea de la tribu según lo que pasó (como en Hades) ----
// Cada caso tiene varias; nunca se repite la última de ese caso. [quién habla (null = otro mentor), texto]
const V19SAY={
 boss0:[['chaman','Colmillo Rojo era uno de nosotros. Que no se nos olvide por qué se fue.'],[null,'El fuego subió solo cuando entraste, como si supiera lo que hiciste.']],
 boss1:[['rastreadora','El viejo mamut no se fue por miedo. Se fue porque esperaste más que él.'],[null,'Dicen que el Pueblo del Mamut te va a recordar. Ellos no olvidan nada.']],
 boss2:[['forjador','Le quitaste al Culto lo que nos quería quitar. Ahora cuídalo, que el fuego no escoge dueño.'],[null,'Hueles a ceniza y a victoria. La hoguera ya no cabe en el círculo de piedras.']],
 bossAgain:[[null,'Otra vez el jefe en el suelo. Los niños quieren que lo cuentes despacio.'],[null,'Trajiste el fuego de vuelta más grande. Eso es lo único que importa.'],['chaman','Cada vez que vuelves así, el fuego dura una noche más.']],
 bossDeath:[[null,'Llegaste hasta el jefe. Eso ya es más lejos que ayer.'],['chaman','No te ganó él: te ganó su ley. Piénsala antes de volver.'],[null,'Te vimos venir cojeando desde lejos. Siéntate, que el fuego no se va para ningún lado.']],
 elite:[[null,'Volviste con trofeo de una bestia grande. Esta noche la gente duerme tranquila.'],['rastreadora','Tumbaste a uno de los fuertes. La manada va a hablar de ti.'],['forjador','Ese trofeo va en la entrada. Que lo vean los que pasen.']],
 bones:[['forjador','Tanto hueso... con esto no duermo esta noche.'],[null,'Hueso para herramientas y para acordarnos. Trajiste de los dos.'],['chaman','Con esos huesos se pueden hacer muchas cosas. Algunas buenas.']],
 first1:[['rastreadora','¿Viste a los mamuts? Dicen que se acuerdan de todo. De nosotros también.']],
 first2:[['chaman','Allá arriba nadie comparte nada, ¿verdad? Se te nota en la cara.']],
 first0:[[null,'Volviste. La primera vez es la que más cuesta.']],
 early:[[null,'Volviste temprano. Mejor eso que no volver.'],['rastreadora','El bosque no se acaba hoy. Come algo y sal otra vez.'],[null,'Tropezar al principio también enseña. ¿Qué te tumbó?']],
 mid:[[null,'Lo que trajiste alcanza para mañana. Mañana sales otra vez.'],['rastreadora','Cada vez llegas más lejos. Las bestias también lo notan.'],['forjador','Siéntate. Mientras comes, te arreglo eso.']]
};
const V19WHO={rastreadora:'Rastreadora',forjador:'Forjador',chaman:'Chamán'};
function v19ReturnCase(c){
 const v=v19S();v.tr[c.t]=(v.tr[c.t]||0)+1;
 if(c.won){const again=v.tr['b'+c.t]>0;v.tr['b'+c.t]=(v.tr['b'+c.t]||0)+1;return again?'bossAgain':'boss'+c.t}
 if(c.atBoss)return 'bossDeath';
 if(c.elite)return 'elite';
 if(c.bones>=8)return 'bones';
 if(v.tr[c.t]===1)return 'first'+c.t;
 return c.step<=2?'early':'mid';
}
function v19Say(c){
 const key=v19ReturnCase(c),list=V19SAY[key],v=v19S();
 let i=R(list.length);if(list.length>1&&i===v.said[key])i=(i+1)%list.length;v.said[key]=i;save();
 const [who0,text]=list[i],others=Object.keys(V19WHO).filter(k=>k!==c.mentor),who=who0||pick(others);
 $('v19say')?.remove();
 const el=document.createElement('div');el.id='v19say';el.setAttribute('role','status');
 el.innerHTML='<img alt="" src="'+SRC('mentor_'+who)+'"><p><b>'+V19WHO[who]+'</b><span>'+text+'</span></p>';
 document.body.append(el);requestAnimationFrame(()=>el.classList.add('on'));
 const bye=()=>{el.classList.remove('on');el.classList.add('out');setTimeout(()=>el.remove(),500)};
 const tm=setTimeout(bye,reduced()?6000:5600+text.length*25);
 el.onclick=()=>{clearTimeout(tm);bye()};
 document.addEventListener('pointerdown',function off(e){if(!el.isConnected)return document.removeEventListener('pointerdown',off,true);if(!el.contains(e.target)){clearTimeout(tm);bye();document.removeEventListener('pointerdown',off,true)}},true);
}
// El Fuego Común: brilla más por cada jefe vencido (S.wins) y se aviva cada vez que vuelves.
function v19Fire(flare){
 document.documentElement.dataset.v19fire=String(Math.min(3,S.wins||0));
 if(!flare)return;const h=$('scene')?.querySelector('[data-b="hoguera"]');if(!h)return;
 h.classList.remove('v19flare','v19flareBig');void h.offsetWidth;h.classList.add(flare==='big'?'v19flareBig':'v19flare');setTimeout(()=>h.classList.remove('v19flare','v19flareBig'),2600);
}
function v19Home(c){v19Fire(c.won?'big':'small');setTimeout(()=>v19Say(c),c.won?900:500)}
// Gancho de pruebas propio (no toca window.__tribu).
// La aldea marca el brillo del fuego cada vez que se dibuja (solo pone un atributo; no cambia drawVillage).
const v19DrawVillage=drawVillage;
drawVillage=function(){const r=v19DrawVillage.apply(this,arguments);try{v19Fire()}catch(e){}return r};
window.__tribuV19={camp:()=>camp(),cave:i=>cave(i),objective:(ids,type)=>v19Objective(ids,type),facIntro:t=>v19FacIntro(t,()=>closeOv()),say:c=>v19Say(c),fire:f=>v19Fire(f),story:()=>v18Story()};
function campResult(key,msg){nextStep();const o=ov(immersiveScene('FOGATA · DECISIÓN','Antes del amanecer',key,msg,'','<button id="campDone" class="big sceneContinue">Continuar</button>'),'storyView immersiveStory');o.onclick=e=>{if(e.target.closest('#campDone'))closeOv()}}
function camp(){
 const heal=Math.min(run.max-run.hp,Math.round(run.max*.3)),pos=SCENE_SPOTS.camp;
 const boss=run.step===lengthOfRun()-2?'<div class="chapterNotice"><b>El jefe está cerca.</b> '+bossHint()+(run.asc?'<br>'+moonHint():'')+'</div>':'';
 const can=run.deck.some(c=>!c.up&&c.id!=='maldicion');
 // V19: echar una carta al fuego. Mitad y mitad: sale afilada y afila otra, o se quema. Lo que dice la línea es lo que pasa.
 const spots=sceneHotspot('c1','heart','Descansar',heal?'+'+heal+' vida · Sin riesgo':'Vida al máximo',pos[0],!heal)+sceneHotspot('c2','club','Afilar','Mejora una carta · Sin riesgo',pos[1],!can)+sceneHotspot('c3','flame','Quemar','Quita una carta de tu mazo',pos[2])+sceneHotspot('c4','quema','Echar al fuego','Mitad y mitad: afilas 2 cartas o la pierdes',pos[3],!can,true);
 const o=ov(immersiveScene('REFUGIO · ETAPA '+(run.step+1),'Un fuego en la noche','camp','Las brasas durarán hasta el amanecer. Solo hay tiempo para una cosa.',spots,`<div class="chapterVitals">${ico('heart',1.5)} <b>${run.hp}/${run.max}</b> Vida actual</div>${boss}`,'Cazador frente a las brasas'),'storyView immersiveStory');
  o.onclick=e=>{
    const chosen=selectSceneAction(o,e,'#c1,#c2,#c3,#c4');if(!chosen)return;
    if(chosen==='c1'&&heal){run.hp=Math.min(run.max,run.hp+heal);sfx.heal();closeOv();campResult('camp','El fuego te devuelve '+heal+' de vida. Estás listo para seguir.')}
    if(chosen==='c2'){const up=run.deck.filter(c=>!c.up&&c.id!=='maldicion');if(!up.length){closeOv();return nextStep()}showDeck('Afilar una carta',k=>{if(k<0)return camp();up[k].up=true;sfx.buy();campResult('sharp',CARDS[up[k].id].n+' queda afilada para el resto de esta cacería.')},up)}
    if(chosen==='c3'){showDeck('Quemar una carta',k=>{if(k<0)return camp();const removed=run.deck.splice(k,1)[0];sfx.hit();campResult('burn','Dejas atrás '+CARDS[removed.id].n+'. Tu mazo es más corto y preciso.')})}
    if(chosen==='c4'){const up=run.deck.filter(c=>!c.up&&c.id!=='maldicion');if(!up.length){closeOv();return nextStep()}
     showDeck('Echar al fuego · mitad y mitad',k=>{if(k<0)return camp();const c=up[k],n=CARDS[c.id].n;
      if(Math.random()<.5){c.up=true;const rest=run.deck.filter(x=>!x.up&&x.id!=='maldicion'),o2=rest.length?pick(rest):null;if(o2)o2.up=true;sfx.buy();
       campResult('sharp','<b class="v19good">Salió bien.</b> '+n+' sale del fuego más dura'+(o2?', y el calor también afiló '+CARDS[o2.id].n:'')+'.')}
      else{run.deck.splice(run.deck.indexOf(c),1);sfx.hit();campResult('burn','<b class="v19bad">Salió mal.</b> El fuego se come '+n+' entera. Lo que se le da al fuego no siempre vuelve.')}
     },up)}
  };
}
function lootPool(minR=0){const r=rebalanced()?Math.max(Math.min(2,S.lv.taller),run.step>=6?2:run.step>=2?1:0):S.lv.taller;return Object.keys(CARDS).filter(k=>{const cr=CARDS[k].r||0;return allowedCard(k)&&cr<=Math.max(r,minR)&&cr>=minR&&cr<9})}
function cardChoice(title,extra,then,minR=0,pending){
  const n=S.lv.choza>=1?4:3,pool=lootPool(minR),opts=[];
  if(modern()&&!pending&&minR===0){
    const elite=run.map[run.step]?.[run.path[run.step]]?.type==='el';
    const rare=elite||run.step>=6;
    const rarity=rare?2:run.step>=2?1:0;
    const unseen=Object.keys(CARDS).filter(k=>allowedCard(k)&&(CARDS[k].r||0)===rarity&&!run.deck.some(c=>c.id===k));
    const choices=unseen.length?unseen:Object.keys(CARDS).filter(k=>allowedCard(k)&&(CARDS[k].r||0)===rarity);
    if(choices.length)opts.push(pick(choices));
    // Un segundo premio de otra familia facilita construir una estrategia.
    const families=[['antorcha','incendio','boleadora','brasa','avivar','lanza_ignea'],['grito','doble','colmillo','frenesi','danza','tambor','afilar','rugido','pintura','ascendente','rugido_cazador','torbellino','martillo_esquirlas'],['contra','esquiva','trampa','cardo','muralla','embestida','hacha','asado','guardia','pua','fortaleza']];
    const alternatives=families.filter(f=>!f.includes(opts[0])).flat().filter(k=>allowedCard(k)&&(CARDS[k].r||0)<=Math.max(0,rarity-1,S.lv.taller)&&!run.deck.some(c=>c.id===k)&&!opts.includes(k));
    if(alternatives.length)opts.push(pick(alternatives));
  }
  while(!pending&&opts.length<Math.min(n,pool.length)){const k=pick(pool);if(!opts.includes(k))opts.push(k)}
  const cs=pending||opts.map(k=>mkCard(k));
  checkpoint(minR===2?'gift':'reward',cs);
  const back=()=>cardChoice(title,extra,then,minR,cs);
  const take=k=>{run.deck.push(cs[k]);sfx.buy();const card=CARDS[cs[k].id];v18rewardFly(k);then();uxToast(card.n+' entra a tu mazo'+(card.r===2?' · Rara ✦':''))};
  const detail=k=>inspectDeck(cs,k,take,"Premio",back);
  const o=ov(`<section class="rewardSummary">${title}</section><section class="rewardPick altarPick"><div class="rewardLabel">${themedTitle('ofrenda','span')}<b>Elige una carta</b><small><span class="v13p-old-hint">Toca para examinar · Mazo actual: ${run.deck.length}</span><span class="v13p-new-hint">Elige 1 de ${cs.length}</span></small></div><div class="grid static rewardCards">${cs.map((c,i)=>`<button data-i="${i}" aria-pressed="false">${cardHTML(c)}<span class="rewardRarity ${CARDS[c.id].r===2?'rare':CARDS[c.id].r===1?'uncommon':''}">${CARDS[c.id].r===2?'✦ Rara':CARDS[c.id].r===1?'◆ Poco común':'Común'}</span></button>`).join('')}</div><div class="v13p-caption" aria-live="polite"><b>Selecciona una carta</b><small>Elige lo que necesita tu mazo</small></div><div class="offerActions"><button id="applyCard" class="v13p-confirm" disabled aria-label="Añadir al mazo">Añadir al mazo</button><button id="v13pDetail" class="secondaryAction v13p-examine" disabled>Ver carta</button>${cs.length>=2?'<button class="secondaryAction" id="compareLoot">Comparar cartas</button>':''}<button class="secondaryAction skip" id="ovx">Saltar premio ›</button></div><div class="v13p-count">Mazo: ${run.deck.length} cartas</div></section>`,extra+' rewardView altarReward');
  v18reveal(o);
  let v13pChosen=-1,v13pCommitted=false;
  o.onclick=e=>{
    if(e.target.closest('#ovx')){closeOv();return then()}
    if(e.target.closest('#compareLoot'))return compareOffers(cs,0,1,back,detail);
    if(e.target.closest('#v13pDetail')&&v13pChosen>=0)return detail(v13pChosen);
    if(e.target.closest('#applyCard')&&v13pChosen>=0&&!v13pCommitted){v13pCommitted=true;o.querySelector('#applyCard').disabled=true;closeOv();return take(v13pChosen)}
    const b=e.target.closest('[data-i]');if(!b)return;
    if(!matchMedia('(orientation:portrait)').matches)return detail(+b.dataset.i);
    v13pChosen=+b.dataset.i;const c=cs[v13pChosen],d=CARDS[c.id];
    o.querySelectorAll('.rewardCards>button').forEach(x=>{const yes=x===b;x.classList.toggle('v13p-chosen',yes);x.setAttribute('aria-pressed',String(yes))});
    const kind={atk:'Ataque',def:'Defensa',skl:'Técnica',pow:'Poder',cur:'Maldición'}[d.t]||'Carta';
    const rarity=d.r===2?'Rara':d.r===1?'Poco común':'Común';
    o.querySelector('.v13p-caption b').textContent=d.n+' · '+kind;
    o.querySelector('.v13p-caption small').textContent=rarity+' · En tu mazo: '+run.deck.filter(x=>x.id===c.id).length;
    o.querySelector('#applyCard').disabled=false;o.querySelector('#v13pDetail').disabled=false;
  };
}
function addLoot(l){RES.forEach(([k])=>run.loot[k]+=l[k]||0)}
function treasure(){
  const m=worldLootMult(),l={c:Math.round((3+R(4))*m),m:Math.round((3+R(4))*m),p:Math.round((3+R(4))*m)};addLoot(l);
  const it=Math.random()<.2?dropItem(run.t):null;
  const next=()=>cardChoice(`<div class="rewardEyebrow">HALLAZGO · ETAPA ${run.step+1}</div>${themedTitle('tesoro')}<div class="lootLabel">BOTÍN RECOGIDO</div><div class="loot earned">${earnedLine(l)}</div>`,'win',nextStep);
  if(it)checkpoint('reward');it?itemPop(it,next):next();
}
// V19: cada evento dice en una línea qué ganas y qué arriesgas. Una función puede devolver texto o
// {m:resultado, s:narración, k:arte, ok:true|false} cuando el azar decide (ok pinta "Salió bien / Salió mal").
// w = mundo (0 Bosque · Clan Colmillo, 1 Tundra · Pueblo del Mamut, 2 Volcán · Culto de la Brasa). Sin w sale en cualquier mundo.
const EVENTS=[
 {t:'Pinturas en la cueva',d:'Las paredes muestran cazadores alrededor de un fuego.',a:['Estudiarlas: mejora una carta al azar',r=>{const c=r.deck.filter(c=>!c.up&&c.id!=='maldicion');if(!c.length)return 'No tienes cartas pendientes de afilar.';const chosen=pick(c);chosen.up=true;return CARDS[chosen.id].n+' quedó afilada.'}],b:['Raspar el pigmento: +3 hueso',r=>{r.loot.h+=3;return '+3 hueso.'}]},
 {t:'Hongos brillantes',d:'Huelen raro pero se ven sabrosos.',a:['Comerlos',r=>{if(Math.random()<.5){r.max+=6;r.hp+=6;return {ok:true,m:'+6 vida máxima en esta cacería.',s:'Un calor raro te sube por el pecho. Te sientes más grande que esta mañana.'}}r.hp=Math.max(1,r.hp-8);return {ok:false,m:'−8 vida.',s:'El estómago se te vira al revés. Pasas un buen rato doblado entre las raíces.'}}],b:['Guardarlos: +5 carne',r=>{r.loot.c+=5;return '+5 carne.'}]},
 {t:'Cazador herido',d:'Un hombre sin tribu pide ayuda.',a:['Ayudarlo: -6 vida, te enseña una carta rara',r=>{r.hp=Math.max(1,r.hp-6);const k=pick(Object.keys(CARDS).filter(k=>allowedCard(k)&&CARDS[k].r===2));r.deck.push(mkCard(k));return `−6 vida. Aprendiste ${CARDS[k].n}.`}],b:['Seguir de largo',()=>'Sigues tu camino.']},
 {t:'Río helado',d:'Al otro lado hay madera y piedra buena.',a:['Cruzar nadando',r=>{if(Math.random()<2/3){r.hp=Math.max(1,r.hp-5);r.loot.m+=6;r.loot.p+=6;return {ok:true,m:'−5 vida · +6 madera y +6 piedra.'}}r.hp=Math.max(1,r.hp-9);r.loot.m+=3;r.loot.p+=3;return {ok:false,m:'−9 vida · +3 madera y +3 piedra.',s:'La corriente te arrastra río abajo. Sales a la orilla con la mitad de lo que buscabas.'}}],b:['Rodear',()=>'Rodeas sin problema.']},
 {t:'Nido abandonado',d:'Algo brilla entre las ramas.',a:['Trepar a buscarlo: -4 vida',r=>{r.hp=Math.max(1,r.hp-4);const k=dropItem(Math.min(2,r.t+1));r.gotItem=k;return k?{ok:true,m:`−4 vida · Encontraste ${ITEMS[k].n}.`}:{ok:false,m:'−4 vida · Solo había plumas viejas.'}}],b:['Tomar los huevos: cura 10',r=>{const got=Math.min(10,r.max-r.hp);r.hp+=got;return got?'Recuperas '+got+' de vida.':'Ya tienes toda tu vida.'}]},
 {t:'Altar maldito',d:'Un tótem negro susurra.',a:['Rezar: +1 carta rara, pero una Maldición entra a tu mazo',r=>{const k=pick(Object.keys(CARDS).filter(k=>allowedCard(k)&&CARDS[k].r===2));r.deck.push(mkCard(k),mkCard('maldicion'));return `Recibes ${CARDS[k].n} y una Maldición.`}],b:['Romperlo: +4 piedra',r=>{r.loot.p+=4;return '+4 piedra.'}]},
 // ---- Bosque · Clan Colmillo ----
 {w:0,t:'Explorador del Clan',d:'Un hombre con piel de lobo baja la lanza.',
  a:['Invitarlo al fuego',r=>{if(Math.random()<2/3){v19Next({weak:2});return {ok:true,m:'El próximo rival empieza Débil 2 turnos.',s:'Se sienta lejos de las brasas, como si quemaran. Antes de irse te dice por dónde viene la manada.'}}r.hp=Math.max(1,r.hp-7);return {ok:false,m:'−7 vida.',s:'Silba. Dos lobos salen de los helechos y te muerden antes de que él los llame. Se va sin mirarte.'}}],
  b:['Quitarle la lanza',r=>{r.loot.h+=4;v19Next({fury:1});return '+4 hueso · El próximo rival empieza con +1 Furia.'}]},
 {w:0,t:'Guarida de la manada',d:'Huele a lobo y a humo viejo.',
  a:['Entrar entre los huesos',r=>{if(Math.random()<.5){r.loot.h+=7;return {ok:true,m:'+7 hueso.',s:'Entre los huesos roídos hay un collar con una brasa tallada. Alguien del Clan lo guardó, aunque ya no use fuego.'}}r.hp=Math.max(1,r.hp-9);return {ok:false,m:'−9 vida.',s:'La loba no dormía. Sales arrastrándote, con sus dientes marcados en la pierna.'}}],
  b:['Mirar las manos pintadas',r=>{const c=r.deck.filter(c=>!c.up&&c.id!=='maldicion');if(!c.length)return 'Ya no tienes cartas por afilar.';const x=pick(c);x.up=true;return CARDS[x.id].n+' quedó afilada.'}]},
 // ---- Tundra · Pueblo del Mamut ----
 {w:1,t:'El anciano del Pueblo',d:'Un mamut viejo te cierra el paso. No embiste.',
  a:['Bajar la cabeza y esperar',r=>{if(Math.random()<2/3){r.max+=8;r.hp+=8;return {ok:true,m:'+8 vida máxima en esta cacería.',s:'Esperas hasta que la nieve te cubre los hombros. El viejo te cuelga un amuleto: «Tú sí sabes esperar. Las otras tribus no supieron».'}}r.hp=Math.max(1,r.hp-6);return {ok:false,m:'−6 vida.',s:'El frío te entra en los huesos antes de que él se mueva. Cuando por fin se aparta, ya no sientes los dedos.'}}],
  b:['Pasar a la fuerza',r=>{if(Math.random()<.5){r.loot.p+=6;return {ok:true,m:'+6 piedra.',s:'Te le cuelas por el lado ciego. Detrás de él hay piedra buena que nadie ha tocado.'}}r.hp=Math.max(1,r.hp-10);return {ok:false,m:'−10 vida.',s:'No es tan lento como parece. Te tira contra la nieve y te deja ir, como quien espanta una mosca.'}}]},
 {w:1,t:'Los que se apagaron',d:'Huesos humanos sentados alrededor de un fuego muerto.',
  a:['Buscar entre sus cosas',r=>{if(Math.random()<2/3){const k=dropItem(Math.min(2,r.t+1));r.gotItem=k;if(k)return {ok:true,m:'Encontraste '+ITEMS[k].n+'.',s:'Entre las pieles congeladas hay algo que todavía sirve. Ellos ya no lo van a usar.'};r.loot.h+=5;return {ok:true,m:'+5 hueso.',s:'No queda nada que sirva, pero sus huesos son buenos para herramientas.'}}r.hp=Math.max(1,r.hp-7);return {ok:false,m:'−7 vida.',s:'El hielo del suelo cede y caes a una grieta. Sales con la piel abierta.'}}],
  b:['Encender su fuego otra vez',r=>{const got=Math.min(12,r.max-r.hp);r.hp+=got;return {m:got?'Curas '+got+' de vida.':'Ya tienes toda tu vida.',s:'Las llamas alumbran la pared: pintaron su fuego dentro de un círculo cerrado, sin nadie afuera. Lo guardaron tanto que se quedaron solos.'}}]},
 // ---- Volcán · Culto de la Brasa ----
 {w:2,t:'El sacerdote de la Brasa',d:'Te ofrece una brasa en un cuenco de hueso.',
  a:['Aceptar el pacto',r=>{const cut=Math.max(0,Math.min(8,r.max-10));r.max-=cut;r.hp=Math.min(r.hp,r.max);const pool=['lanza_ignea','incendio','avivar','antorcha'].filter(k=>CARDS[k]&&allowedCard(k));const k=pick(pool.length?pool:['antorcha']);r.deck.push(mkCard(k,true));return {m:'−'+cut+' vida máxima · '+CARDS[k].n+' afilada entra a tu mazo.',s:'La brasa no te quema la mano: te quema más adentro. Cuando la sueltas, ya es parte de ti.'}}],
  b:['Volcarle el cuenco',r=>{if(Math.random()<.5){r.loot.h+=6;return {ok:true,m:'+6 hueso.',s:'La brasa se apaga en la ceniza. El sacerdote grita como si le hubieras quitado un hijo. Recoges los huesos de su altar.'}}r.hp=Math.max(1,r.hp-8);return {ok:false,m:'−8 vida.',s:'La brasa salta y se te pega en el brazo. Él ni se mueve: «¿Ves? El fuego escoge».'}}]},
 {w:2,t:'Los que tomaron el fuego',d:'Pinturas quemadas a medias en una cueva de ceniza.',
  a:['Raspar la ceniza',r=>{if(Math.random()<.5){const c=r.deck.filter(c=>!c.up&&c.id!=='maldicion');const ups=[];for(let n=0;n<2&&c.length;n++){const x=c.splice(R(c.length),1)[0];x.up=true;ups.push(CARDS[x.id].n)}return {ok:true,m:ups.length?ups.join(' y ')+' quedan afiladas.':'Ya no tienes cartas por afilar.',s:'Debajo está el final de la historia: muchas tribus, muchos fuegos. Luego una sola tribu con todos los fuegos juntos. El Culto nació de esa tribu.'}}r.hp=Math.max(1,r.hp-9);return {ok:false,m:'−9 vida.',s:'Rascas demasiado. El techo suelta piedra y ceniza caliente encima de ti.'}}],
  b:['Llevarte un tizón',r=>{r.loot.m+=5;v19Next({burn:3});return '+5 madera · El próximo rival empieza con 3 de Quema.'}]}
];
const EVENT_STORIES=[
 ['A la luz de tu antorcha, la pared se llena de cazadores alrededor de un fuego. En la última pintura el fuego ya no está, y la gente tampoco.','Descifrar las pinturas','Mejora una carta al azar · Sin riesgo','Recoger el pigmento','+3 hueso · Sin riesgo','Repites con la mano los movimientos de esos cazadores. Tu cuerpo los aprende antes que tu cabeza.','Raspas con cuidado la pared y guardas los fragmentos en tu bolsa.'],
 ['Bajo las raíces crece un anillo de hongos que alumbran solos. Te despiertan el hambre, pero nunca habías visto algo así.','Probar los hongos','Mitad y mitad: +6 vida máxima o −8 vida','Guardarlos','+5 carne · Sin riesgo','Pruebas uno y esperas a sentir su efecto.','Decides no arriesgarte. Los empacas para el camino.'],
 ['Un hombre con pieles de lobo sangra junto a la entrada. Ya no es de ninguna tribu. Te ofrece un secreto a cambio de ayuda.','Ayudar al cazador','−6 vida · Aprendes una carta rara','Seguir de largo','Sin coste ni premio','Le cierras la herida con tus propias manos. Antes de irse te enseña lo que sabe.','Das media vuelta. Sus ojos te siguen hasta que desapareces entre las sombras.'],
 ['El agua golpea contra el hielo. En la otra orilla hay madera seca y piedras que nadie ha tocado.','Cruzar a nado','2 de 3: −5 vida y +6 madera y piedra · 1 de 3: −9 vida y la mitad','Buscar otra ruta','Sin coste ni premio','La corriente intenta arrastrarte. Llegas a la orilla con el botín.','Caminas aguas arriba hasta hallar un paso seguro.'],
 ['Un nido se mece en lo alto. Algo brilla entre las ramas, y unos huevos quedan al alcance de la mano.','Escalar el árbol','−4 vida · Un objeto nuevo, si queda alguno','Recoger los huevos','Curas hasta 10 vida · Sin riesgo','Te agarras de las ramas hasta alcanzar el nido.','Recoges los huevos y recuperas fuerzas.'],
 ['Lo levantó una tribu que ya no existe. El ídolo todavía habla: ofrece poder, pero cobra.','Aceptar el pacto','Carta rara, pero entra una Maldición','Romper el altar','+4 piedra · Sin riesgo','La voz se calla. Sientes un poder nuevo, y algo que ahora camina contigo.','Golpeas el ídolo. El eco se apaga y recoges las piedras.'],
 ['El explorador te apunta y no tira. Lleva piel de lobo, pero habla como gente: «Colmillo Rojo dice que el fuego nos ablandó. Yo todavía me acuerdo del calor».','Invitarlo al fuego','2 de 3: el próximo rival llega Débil · 1 de 3: era trampa, −7 vida','Quitarle la lanza','+4 hueso · El próximo rival llega con +1 Furia','','Se la arrancas y sale corriendo. Al rato oyes aullidos: ya saben que estás aquí.'],
 ['Huesos roídos, lobeznos dormidos y, en la pared, manos humanas pintadas con ceniza. Antes de ser Clan, esta gente tuvo fuego.','Entrar entre los huesos','Mitad y mitad: +7 hueso o la madre despierta, −9 vida','Mirar las manos pintadas','Mejora una carta al azar · Sin riesgo','','Pones tu mano sobre una de las pintadas. Es del mismo tamaño que la tuya.'],
 ['Lleva amuletos de piedra en los colmillos y no te mira con odio, solo con cansancio: «Esta nieve guarda a nuestros muertos. Si vas a cruzar, aprende a esperar».','Bajar la cabeza y esperar','2 de 3: +8 vida máxima · 1 de 3: el frío te muerde, −6 vida','Pasar a la fuerza','Mitad y mitad: +6 piedra o −10 vida','',''],
 ['Una cueva de hielo. Adentro, huesos humanos sentados en círculo alrededor de un fuego que se apagó hace mucho. Nadie los mató.','Buscar entre sus cosas','2 de 3: un objeto o hueso · 1 de 3: el hielo cede, −7 vida','Encender su fuego otra vez','Curas hasta 12 vida · Sin riesgo','',''],
 ['Tiene la piel marcada de quemaduras viejas. Te extiende el cuenco: «Un fuego que se reparte se gasta. Dame un poco de ti y este no se apaga nunca».','Aceptar el pacto','−8 vida máxima · Una carta de fuego afilada','Volcarle el cuenco','Mitad y mitad: +6 hueso o −8 vida','',''],
 ['Las paredes están negras de humo. Debajo de la ceniza se adivinan pinturas: muchas tribus, muchos fuegos. El resto está tapado.','Raspar la ceniza','Mitad y mitad: afilas 2 cartas o −9 vida','Llevarte un tizón','+5 madera · El próximo rival llega con 3 de Quema','','Envuelves un tizón en cuero. Calienta como algo vivo.']
];
// Arte de cada evento: [hotspot A, hotspot B] iconos.
const EVENT_ICONS=[['eye','bone'],['heart','meat'],['heart','mazo'],['log','escudo'],['chest','heart'],['mazo','stone'],['flame','spear'],['bone','paint'],['reloj','stone'],['chest','flame'],['flame','skull'],['paint','log']];
function cave(i){
  const ev=EVENTS[i], story=EVENT_STORIES[i];
  const icons=EVENT_ICONS[i]||['chest','chest'];
  const pos=SCENE_SPOTS['e'+i]||[[34,48],[70,62]];
  const fac=ev.w!=null?V19FAC[ev.w]:null;
  const actions=sceneHotspot('e1',icons[0],story[1],story[2],pos[0],false,i!==0)+sceneHotspot('e2',icons[1],story[3],story[4],pos[1],false,/[−-]\d|Mitad|de 3|Furia|Maldición/.test(story[4]));
  const o=ov(immersiveScene((fac?fac.n.toUpperCase()+' · ':'ENCUENTRO · ')+'ETAPA '+(run.step+1),ev.t,'e'+i,story[0],actions,'',ev.t),'storyView immersiveStory');
  o.onclick=e=>{const chosen=selectSceneAction(o,e,'#e1,#e2');const f=chosen==='e1'?ev.a[1]:chosen==='e2'?ev.b[1]:null;if(!f)return;run.gotItem=null;const res=f(run),r=typeof res==='string'?{m:res}:res;sfx.card();
    checkpoint('reward');
    const side=chosen==='e1'?'a':'b',narr=r.s||story[chosen==='e1'?5:6]||'';
    const head=r.ok===true?'SALIÓ BIEN':r.ok===false?'SALIÓ MAL':'RESULTADO';
    const key=r.k||(r.ok===false&&typeof V19ART!=='undefined'&&V19ART['e'+i+'f']?'e'+i+'f':'e'+i+side);
    const o2=ov(immersiveScene('CONSECUENCIA',ev.t,key,narr.trim(),'','<div class="chapterOutcome'+(r.ok===false?' v19bad':r.ok===true?' v19good':'')+'"><span>'+head+'</span><b>'+r.m+'</b></div><button class="big sceneContinue" id="ok">Seguir</button>'),'storyView immersiveStory');
    o2.onclick=e2=>{if(!e2.target.closest('#ok'))return;closeOv();const nx=()=>cardChoice('<h2>Sigues avanzando</h2>','',nextStep);run.gotItem?itemPop(run.gotItem,nx):nx()}};
}
function endRun(won,fall){
  delete S.active;
  const cardsBefore=newCardsUnlocked();closeOv();music(true,0);
  const l={};RES.forEach(([k])=>l[k]=won?run.loot[k]:Math.floor(run.loot[k]/2));
  let unlocked=false;
  if(won){l.h+=3+run.t*2;S.wins++;if(S.un<TERR.length&&run.t===S.un-1){S.un++;unlocked=true}if(run.t===2&&run.asc>=S.ascMax&&S.ascMax<5){S.ascMax++;unlocked='asc'}}
  if(modern()&&!won&&!S.initiationDone&&!S.initiationPending&&!Object.keys(S.tree||{}).some(k=>S.tree[k]))S.initiationPending=true;
  RES.forEach(([k])=>S.res[k]+=l[k]);save();won?sfx.win():sfx.lose();
  const victories=run.map.filter((row,s)=>s<run.step&&row[run.path[s]]?.foes).length+(won?1:0);
  const unlock=unlocked==='asc'?'<div class="chapterOutcome"><span>NUEVA DIFICULTAD</span><b>Luna de sangre · Nv. '+S.ascMax+'</b></div>':unlocked?'<div class="chapterOutcome v13p-unlock" data-v13-biome="'+(run.t+1)+'"><span>TERRITORIO DESBLOQUEADO</span><b>'+TERR[run.t+1].n+'</b></div>':'';
  const hint=S.initiationPending?'<div class="chapterNotice"><b>Primera lección</b> · Elige una mejora pasiva gratuita al regresar.</div>':'';
  const opened=newCardsUnlocked().filter(k=>!cardsBefore.includes(k));
  const cardsNotice=opened.length?'<div class="chapterNotice"><b>Cartas desbloqueadas</b> · '+opened.map(k=>CARDS[k].n).join(', ')+'</div>':'';
  const recap=`<div class="runStats"><span><b>${victories}</b> Victorias</span><span><b>${won?run.map.length:run.step}</b> Etapas</span><span><b>${run.deck.length}</b> Cartas</span></div>${unlock}${hint}${cardsNotice}<div class="lootLabel">BOTÍN QUE LLEVAS A LA ALDEA</div><div class="loot earned">${earnedLine(l)}</div>${fall?'<div class="chapterNotice">'+fall.n+' · Turno '+fall.turn+' · Vida rival restante '+fall.hp+'</div>':''}${trailGoal(false)}<button class="primaryAction" id="home">Volver a la aldea <span>›</span></button>`;
  // V19: el regreso cuenta lo que pasó y la tribu lo comenta al llegar (v19Home).
  const back={won,t:run.t,mentor:run.mentor,step:run.step,atBoss:!won&&!!fall&&run.step>=lengthOfRun()-1,elite:huntedElite(),bones:l.h};
  const wonCopy=['Colmillo Rojo cae y la manada se dispersa. El Fuego Común va a arder más alto esta noche.','El viejo mamut se retira hacia la nieve. Te dejó pasar, y eso en su pueblo es respeto. El Fuego Común crece.','El Culto pierde su brasa. Vuelves con el fuego que querían para ellos solos, y lo vas a repartir.'][run.t]||'Derrotaste al jefe. Tu tribu te espera.';
  const loseCopy=back.atBoss?'Llegaste hasta el jefe y su ley te ganó. Conservas tus objetos y la mitad del botín.':'No lograste volver ileso. Conservas tus objetos y la mitad del botín.';
  const o=ov(storyScene(won?'CACERÍA COMPLETADA':'FIN DE LA CACERÍA',won?'¡La tribu celebra!':'Caíste en la cacería',won?'win':'lose',won?wonCopy:loseCopy,recap),(won?'win':'lose')+' chapterView runSummary');
  o.onclick=e=>{if(e.target.closest('#home')){closeOv();run=null;show('village');drawVillage();if(S.initiationPending)initiation(()=>{drawVillage();v19Home(back)});else v19Home(back)}};
}

/* ---------- fight ---------- */
let F=null,busy=false,L={};
const foe=()=>F&&F.foes[F.cur];
function dmgOut(base,id,follow=false){if(!F)return base;return Math.max(0,Math.floor((base+F.fury+(modern()?Math.min(3,F.racha):F.racha)+(id==='garrote'?F.sharp:0)+iv('hueso')+(iv('hacha')?1+iv('hacha'):0)+(iv('lanza')&&!follow&&!F.hitT?2+2*iv('lanza'):0))*(F.weak?0.75:1)))}
const foeDmg=(f,v)=>Math.floor((Math.round(v*(f.d.boss?1:TERR[run.t].dm*(1+.05*run.step)*(modern()?1.02:1)*(tribal()&&run.t===2?.9:1))*AM())+f.fury)*(f.weak?.75:1)*(f.charge?2:1));
const forecastDmg=(f,c)=>foeDmg(!F.enemyTurn&&F.env==='tambores'?{...f,fury:f.fury+1}:f,c.a)*(c.x||1);
function foeMaxHP(d,boss=false){
 if(!quickBalance())return Math.round(d.hp*(boss?1:TERR[run.t].hm*DM()*(modern()?(d.el?1.08:1.26):1))*AM());
 // V18: el Volcán baja de 1.38 a 1.26 de vida y su daño normal un 10%.
 const biome=[1.02,1.22,tribal()?1.26:1.38][run.t];
 const normalFactor=d.hp>=22||d.k==='t'?1.12:1.02;
 // V18: los rivales normales del Bosque tienen +35% de vida.
 const toughness=boss?.94:biome*(1+.04*run.step)*(d.el?1.13:normalFactor)*(tribal()&&run.t===0&&!d.el?1.35:1);
 const hp=Math.max(1,Math.round(d.hp*toughness*AM()));
 // V18: en el Bosque ningún rival normal baja de 26 de vida (Lanza + Garrotazo ya no lo matan en el turno 1).
 return tribal()&&run.t===0&&!boss&&!d.el?Math.max(26,hp):hp;
}
function enemyBlock(c){return quickBalance()?Math.max(1,Math.round((c.b||0)*.82)):c.b||0}
function mkFoe(id,i,boss){const d=FOES[id],t=TERR[run.t],hp=foeMaxHP(d,boss);return {id,d,hp,max:hp,en:0,emax:foeE(d)+(boss&&run.asc>=3&&ashGuard()?1:0),block:boss?ashGuard():0,keep:0,fury:0,weak:0,burn:0,charge:0,deck:shuffle([...d.d]),disc:[],next:null,seen:0,i,phase:1}}
function foeE(d){return (d.boss?2:d.el?3:2)+(!d.boss&&run.step>=4?1:0)+(run.t>=2?1:0)}
// V18: el rival roba en orden a una cola (f.queue). Al empezar tu turno su plan es la cadena que podrá pagar
// con la energía de su próximo turno (máximo 3 cartas). La intención enseña el total de esa cadena.
function foeQ(f){if(!Array.isArray(f.queue))f.queue=f.next?[f.next]:[];return f.queue}
function foeTake(f){if(!f.deck.length){f.deck=shuffle(f.disc);f.disc=[]}return f.deck.pop()}
function foeDraw(f){const q=foeQ(f);if(!q.length){const c=foeTake(f);if(c)q.push(c)}f.next=q[0]||null;f.seen=TP('be3')?1:0}
function foeTurnEnergy(f){return F&&F.enemyTurn?f.en:Math.min(f.emax+2,f.en+f.emax)}
function foePlan(f){
 const q=foeQ(f),out=[],max=3-(F&&F.enemyTurn?f.plays||0:0);let en=foeTurnEnergy(f);
 for(let i=0;out.length<max;i++){
  if(i>=q.length){const c=foeTake(f);if(!c)break;q.push(c)}
  const c=EC[q[i]];if(!c||ecCost(c)>en)break;en-=ecCost(c);out.push(q[i]);
 }
 f.next=q[0]||null;return out;
}
// Simula la cadena: Furia, Carga y Débil cambian entre carta y carta igual que en foePlay. Nunca se queda corto.
function foeForecast(f){
 const plan=foePlan(f),s={...f,fury:f.fury+(!F.enemyTurn&&F.env==='tambores'?1:0)};let dmg=0,blk=0,hits=0;
 for(const id of plan){const c=EC[id];
  if(c.a){const dm=foeDmg(s,c.a);dmg+=dm*(c.x||1);hits+=c.x||1;s.charge=0}
  if(c.b)blk+=enemyBlock(c);if(c.fu)s.fury+=c.fu;if(c.chg)s.charge=1;if(s.weak)s.weak--;
 }
 return {plan,dmg,blk,hits,n:plan.length,types:plan.map(id=>EC[id].t),fx:plan.some(id=>{const c=EC[id];return c.psn||c.brn||c.wk||c.sap||c.thief||c.curse||c===EC.fruta})};
}
function startFight(ids,type){
  busy=true;const t=TERR[run.t],boss=type==='boss';
  F={type,turn:0,block:S.lv.muro*3+(iv('craneo')?3+2*iv('craneo'):0),fury:iv('cuernos')+(TP('fu1')?1:0)+(TP('fu3')?1:0),weak:0,racha:0,energy:0,extraE:0,hitT:0,thorns:iv('oso')+(TP('fu2')?1:0),thornsT:0,keep:0,psn:0,pburn:0,sap:0,thief:0,trap:0,sharp:0,free:0,played:0,tired:0,
    draw:shuffle(run.deck.map(c=>({...c}))),hand:[],disc:[],exh:[],t0:Date.now(),cur:0,env:boss?null:t.env,
    foes:ids.map((id,i)=>mkFoe(id,i,boss))};
  F.foes.forEach(foeDraw);
  prepareFight();
  banner(boss?'¡JEFE!':type==='el'?'¡Élite!':'¡A pelear!',foeNames(ids)+(boss&&bossRule()?' · '+bossRule().n+': '+bossRule().short:''),boss?'red':'');
  setTimeout(startTurn,400);
}
function prepareFight(){
  const t=TERR[run.t];$('v15rule').hidden=!tribal();
  $('fterr').textContent=`${t.n} · paso ${run.step+1}/${lengthOfRun()}`;
  $('elast').textContent='';hidePreview();$('skill').disabled=true;$('hand').innerHTML='';$('ecard').className='ecard';
  show('fight');$('fight').dataset.v13Zone=t.amb||'bosque';$('bot').dataset.mat=activeMat();if(F.type==='boss')music(true,3);layout();land($('fland'),t,'fight');ambient($('amb'),t.amb);
  drawFoe(true);drawPl();drawEnv();
  clearInterval(window._tick);window._tick=setInterval(tick,250);tick();
}
// V18 · Caza rápida: el botín sube ×1.25 si ganas en pocos turnos. El reloj cuenta turnos, que es lo que cuenta.
const fastLimit=type=>type==='boss'?3:type==='el'?3:2;
function tick(){if(!F)return;const el=$('timer');
  if(tribal()){const n=fastLimit(F.type),t=Math.max(1,F.turn),ok=t<=n;el.innerHTML=ico('reloj',1.1)+'<span>'+(ok?t+'/'+n:t)+'</span>';el.classList.add('v18turns');el.classList.toggle('late',!ok);el.title=ok?'Caza rápida: gana en '+n+' turnos o menos y el botín sube ×1.25':'Ya no hay bono de caza rápida en esta pelea';el.setAttribute('aria-label',el.title);return}
  const s=(Date.now()-F.t0)/1000;el.textContent=`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;el.classList.toggle('late',modern()?F.turn>3:s>30);el.title=modern()?'Bonificación si ganas en 3 turnos o menos':'Bonificación si ganas en 30 segundos o menos'}
function drawEnv(){const e=F.env&&ENV[F.env];$('env').innerHTML=e?`<b>${e.n}</b> ${e.d}`:'';$('env').style.display=e?'':'none'}
function layout(){
  const W=innerWidth,H=innerHeight,lnd=W>H*1.05;document.body.classList.toggle('land',lnd);
  // V18 · En celular vertical la barra de mando y la mano miden lo justo (antes la zona de mano era el 40 % de la pantalla y usaba vh, que en Android con barra del navegador no cuadra con innerHeight).
  const cw=Math.round(lnd?Math.max(78,Math.min(152,H*.27,W*.13)):Math.max(100,Math.min(136,W*.335,H*.178)));
  const ctl=lnd?0:Math.round(Math.max(58,Math.min(70,H*.084))),hx=lnd?0:Math.round(cw*.28),hpad=lnd?0:Math.max(6,Math.round(H*.01));
  const handH=lnd?cw*1.5+(H<481?40:54):Math.round(cw*1.5+hx),hb=lnd?handH+8:ctl+4+handH+hpad;
  const ds=document.documentElement.style;ds.setProperty('--cw',cw+'px');ds.setProperty('--hb',hb+'px');
  if(!lnd){ds.setProperty('--v18ctl',ctl+'px');ds.setProperty('--v18handh',handH+'px');ds.setProperty('--v18hpad',hpad+'px')}
  const free=H-hb;let pp=Math.max(2,Math.min(9,Math.floor(Math.min(lnd?W*.22:W*.42,free*(lnd?.72:.48))/44)));
  if(lnd&&H<510){const arma=S?.eq?.arma;const ha=DS(arma&&ART['hero_'+arma]?'hero_'+arma:'hero');pp=Math.max(1.5,Math.min(pp,Math.floor((free-68)/ha[1]*2)/2));}
  L={W,H,lnd,cw,handH,hb,free,pp,hx};
  if(F){drawPl();drawFoe();layHand()}
}
// V18 · En celular los jefes se ven imponentes (hasta ~1,5× un rival normal) y las élites algo más grandes; el tope de alto deja sitio a la vida y la intención encima.
// Contra un jefe la cámara se aleja un poco: el suelo baja hacia la barra y el héroe se ve medio punto más pequeño.
const v18bossCam=()=>!L.lnd&&!!(F&&foe()?.d.boss);
const v18pp=()=>v18bossCam()&&L.pp>=3?L.pp-.5:L.pp;
const v18gap=()=>v18bossCam()?Math.max(12,L.free*.035):Math.max(28,L.free*.10);
function foeScale(f){const a=DS(f.d.s),big=!L.lnd&&(f.d.boss?2:f.d.el?1:0),room=L.free-v18gap()-(L.H<720?214:226),
 hw=DS(S.eq.arma&&ART['hero_'+S.eq.arma]?'hero_'+S.eq.arma:'hero')[0]*v18pp(),maxW=L.lnd?L.W*.24:Math.min(L.W*[.44,.5,.6][big],L.W-Math.max(12,L.W*.075)-hw-10),maxH=L.lnd?(L.H<510?Math.max(60,L.free-68):L.free*.68):big?Math.min(L.free*(big>1?.55:.44),room):L.free*.36;return Math.max(1.5,Math.min(9,Math.floor(Math.min(maxW/a[0],maxH/a[1])*2)/2))}
function ecText(c){const p=[];if(c.a)p.push(`Daño ${c.a}${c.x?' ×'+c.x:''}`);if(c.b)p.push(`Bloqueo ${enemyBlock(c)}${c.keep?' que se queda':''}`);if(c.psn)p.push(`Veneno ${c.psn}`);if(c.brn)p.push(`Quema ${c.brn}`);if(c.wk)p.push(`Débil ${c.wk}`);if(c.fu)p.push(`+${c.fu} Furia`);if(c.heal)p.push(`Cura ${c.heal}`);if(c.chg)p.push('Su próximo ataque hace el doble');if(c.sap)p.push('Te quita 1 energía');if(c.thief)p.push(rebalanced()?'Robas 1 carta menos y baraja tu pila':'Te roba 1 carta');if(rebalanced()&&run.t>=1&&c===EC.fruta)p.push('Cubre la mano de lodo durante un turno');if(c.curse)p.push('Mete una Maldición en tu mazo');if(c.drain)p.push('Se cura lo que te quita');return p.join('. ')}
const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function burst(at,icon,style){
  if(reduced()||!ART['i_'+icon]||!at)return;
  const r=at.getBoundingClientRect(),el=document.createElement('div');
  el.className='impact '+style;
  el.style.left=(r.left+r.width*.5)+'px';
  el.style.top=(r.top+r.height*.48)+'px';
  el.innerHTML=ico(icon,2);
  $('fx').appendChild(el);setTimeout(()=>el.remove(),520);
}
function damageBadge(target,damage,blocked){
 if(!rebalanced()||(!damage&&!blocked))return;
 const id=target.id==='pl'?'player':'foe';
 document.querySelector('.damageBadge[data-target="'+id+'"]')?.remove();
 const r=target.getBoundingClientRect(),e=document.createElement('div');
 e.className='damageBadge '+(damage?'hurtBadge':'blockBadge');e.dataset.target=id;
 e.style.left=Math.max(50,Math.min(innerWidth-50,r.left+r.width*.54))+'px';
 e.style.top=Math.max(70,r.top+r.height*.38)+'px';
 if(GS()&&v18badge(e,target,damage,blocked,r))return;
 e.innerHTML='<img alt="" src="art/fx_'+(damage?'hit_burst':'block_burst')+'.webp"><strong>'+(damage?'−'+damage:'0')+'</strong><span>'+(damage?'VIDA':'BLOQUEADO')+(blocked&&damage?' · '+blocked+' bloqueado':!damage?' · '+blocked:'')+'</span>';
 e.setAttribute('role','status');e.setAttribute('aria-label',(damage?damage+' de vida':'Sin daño')+(blocked?', '+blocked+' absorbido por el bloqueo':''));
 $('fx').appendChild(e);setTimeout(()=>e.remove(),1150);
}
function shuffleVisual(target,key='shuffle_burst'){
 if(!target)return;if(target.id==='pdraw'&&key==='shuffle_burst')v18shuffle();const r=target.getBoundingClientRect(),img=document.createElement('img');img.className='shuffleEffect';img.src='art/fx_'+key+'.webp';img.alt='';img.style.left=(r.left+r.width/2)+'px';img.style.top=(r.top+r.height/2)+'px';$('fx').appendChild(img);setTimeout(()=>img.remove(),660);
}
function combatState(){
  const f=foe();
  return [f.hp,f.block,run.hp,F.block,f.burn,f.weak,F.fury,F.psn,F.extraE,F.energy,F.hand.length,F.thorns+F.thornsT];
}
function reportAction(before,icon,name){
  const changes=combatState().map((v,i)=>v-before[i]);
  const [hit,guard,heal,block,burn,weak,fury,poison,energy,now,draw,thorns]=changes;
  const results=[];
  if(hit<0)results.push('−'+(-hit)+' vida');
  if(guard<0)results.push((-guard)+' bloqueado');
  if(block>0)results.push('+'+block+' bloqueo');
  if(heal<0)results.push('Cansancio −'+(-heal));
  if(heal>0)results.push('+'+heal+' vida');
  if(burn>0)results.push('Quema +'+burn);
  if(weak>0)results.push('Débil +'+weak);
  if(fury>0)results.push('Furia +'+fury);
  if(poison<0)results.push('Sin veneno');
  if(energy>0)results.push('+'+energy+' energía/turno');
  if(now>0)results.push('+'+now+' energía');
  if(draw>0)results.push('Roba '+draw);
  if(thorns>0)results.push('Espinas +'+thorns);
  if(hit<0||guard<0||burn||weak)burst($('foe'),icon,'strike');
  if((hit<0||guard<0)&&rebalanced())damageBadge($('foe'),Math.max(0,-hit),Math.max(0,-guard));
  if(block||heal||fury||thorns||energy||now>0)burst($('pl'),block?'escudo':heal?'heart':fury?'furia':thorns?'espinas':'energia','aura');
  if(energy||now>0){anim($('energy'),'gain');tone(490,.12,'triangle',.04,420)}
  const feedback=$('feedback');
  feedback.dataset.kind=block>0?'guard':heal>0?'heal':hit<0?'hit':'status';
  feedback.innerHTML=ico(icon,1.4)+'<span>'+(results.join(' · ')||name)+'</span>';
  anim(feedback,'reveal');
}
const moveArt={garr:'k_garrote',jgarr:'k_garrote',jdob:'k_doble',escudo:'k_cuero',jesc:'k_muralla',gritoE:'k_grito',maldE:'k_maldicion',curaE:'k_hierbas',vmord:'e_mord'};
function enemyArt(c){
  const id=Object.keys(EC).find(k=>EC[k]===c);
  return SRC(moveArt[id]||'e_'+id);
}

function ecHTML(c,f,big){const tc={atk:'atk',def:'def',skl:'skl'}[c.t];let txt=ecText(c);if(c.a&&f)txt=txt.replace(/Daño \d+/,'Daño '+foeDmg(f,c.a));return `<div class="card ${tc} foec ${big?'big':''}"><div class="art" style="background-image:url(${enemyArt(c)})"></div><div class="fr"></div><span class="co">${ecCost(c)}</span><b style="--nf:${Math.min(.13,1.5/c.n.length)}">${rebalanced()&&run.t>=1&&c===EC.fruta?'Lanzar lodo':c.n}</b><small><span>${txt}</span></small></div>`}
// V18 · Intención: todo lo que el rival va a jugar en su turno, sumado. Las cartas siguen boca abajo (solo el color del reverso).
function intentHTML(f){
  if(f.hp<=0)return '';
  const fc=foeForecast(f);
  const fx=[...new Set(fc.plan.flatMap(id=>{const c=EC[id];return [c.psn&&'veneno',c.brn&&'quema',c.wk&&'debil',c.fu&&'furia',c.chg&&'up',(c.sap||c.thief||c.curse||c===EC.fruta)&&'skull'].filter(Boolean)}))].slice(0,2);
  const sum='<div class="v18sum">'+(fc.dmg?'<span class="v18a">'+ico('claw',1)+'<b>'+fc.dmg+'</b></span>':'')+(fc.blk?'<span class="v18b">'+ico('escudo',1)+'<b>'+fc.blk+'</b></span>':'')+fx.map(k=>'<span class="v18fx">'+ico(k,1)+'</span>').join('')+(fc.n?'<span class="v18n">'+fc.n+(fc.n===1?' carta':' cartas')+'</span>':'<span class="v18z">Junta energía</span>')+'</div>';
  const face=f.seen&&fc.n?ecHTML(EC[fc.plan[0]],f):'';
  const backs=fc.plan.slice(face?1:0).map((id,i)=>'<div class="bk '+EC[id].t+'" style="--k:'+i+'"></div>').join('');
  return '<div class="tel back v18plan n'+fc.n+(face?' seen':'')+'" aria-label="'+intention()+'"><div class="v18stack">'+face+backs+'</div>'+sum+'</div>';
}
function drawFoe(enter){
  const f=foe();if(!f)return;
  if(f.d.boss)$('fterr').textContent=TERR[run.t].n+' · Fase '+f.phase+'/2';
  const sc=foeScale(f),a=DS(f.d.s),w=a[0]*sc,h=a[1]*sc;
  const el=$('foe'),gr=$('fground');el.classList.remove('die');
  const cx=L.lnd?L.W*.72:Math.min(L.W*.74,L.W-w/2-4),base=L.lnd?L.free-9:L.free-v18gap();
  el.style.left=(cx-w/2)+'px';el.style.top=(base-h)+'px';el.style.width=w+'px';
  gr.style.width=w*.94+'px';gr.style.height=Math.max(14,w*.18)+'px';gr.style.left=(cx-w*.47)+'px';gr.style.top=(base-Math.max(7,w*.09)-1)+'px';
  const tel=intentHTML(f);
  if(enter)v18resetFx();
  el.innerHTML=(f.hp>0?tel:'')+img(v18sprite(f),sc,'spr');v18applyFx();
  if(enter)anim(el,'enter');
  const rest=F.foes.slice(F.cur+1).filter(x=>x.hp>0);
  const fi=$('foeinfo');
  fi.innerHTML=`<div class="nm">${f.d.n}</div>${hpHTML(f,f.block,0)}<div class="fen">${Array.from({length:f.emax+2},(_,i)=>img('i_energiaR',1,i>=Math.min(f.emax+2,f.en+(F.enemyTurn?0:f.emax))?'off':'')).join('')}</div>${stHTML(f)}`;
  const queue=$('foeQueue');if(queue){queue.hidden=!rest.length;queue.innerHTML=rest.length?'Próximos '+rest.map(x=>img(x.d.s,.75,'queuedFoe')).join(''):''}alignHealth();
}
function hpHTML(o,blk,g){const hp=o===run?run.hp:o.hp,max=o===run?run.max:o.max;const pct=Math.max(0,hp/max*100);
  // V18: con GSAP la barra sigue un estado propio (trozo claro que se vacía, curación en verde) que sobrevive a los redibujos.
  const st=GS()&&F?v18hpState(o,pct):null,now=v18now(),main=st?v18hpMain(st,now):pct,lag=st?Math.max(main,v18hpLag(st,now)):(o._lag??pct);if(!st)o._lag=pct;
  return `<div class="hpb ${g?'g':''}"><em>${Math.max(0,hp)}/${max}</em><u><s style="width:${lag}%"></s>${st?`<span class="v18heal" style="width:${main<st.mt-.1?st.mt:0}%"></span>`:''}<i style="width:${main}%"></i></u>${blk?`<span class="blk">${blk}</span>`:''}</div>`}
function stHTML(o){const t=[];
  if(o.fury)t.push(`<span style="color:#ff8c1a">${ico('furia',1)}Furia ${o.fury}</span>`);if(o.weak)t.push(`<span style="color:#c45aff">${ico('debil',1)}Débil ${o.weak}</span>`);
  if(o.burn)t.push(`<span style="color:#ffd93d">${ico('quema',1)}Quema ${o.burn}</span>`);if(o.psn)t.push(`<span style="color:#7dff4a">${ico('veneno',1)}Veneno ${o.psn}</span>`);
  if(o.th)t.push(`<span style="color:#4ee07a">${ico('espinas',1)}Espinas ${o.th}</span>`);if(o.charge)t.push(`<span style="color:#ff3d4a">${ico('up',1)}¡Cargando!</span>`);
  if(o.trap)t.push(`<span style="color:#3ab0ff">${ico('trap',1)}Trampa</span>`);if(o.sharp)t.push(`<span style="color:#ffd93d">${ico('axe',1)}Afilado +${o.sharp}</span>`);
  return `<div class="st">${t.join('')}</div>`}
function drawPl(){
  const pp=v18pp(),a=DS(S.eq.arma&&ART['hero_'+S.eq.arma]?'hero_'+S.eq.arma:'hero'),w=a[0]*pp,h=a[1]*pp,el=$('pl'),gr=$('pground');
  const left=L.lnd?Math.max(12,L.W*.13):Math.max(12,L.W*.075),bottom=L.hb+(L.lnd?9:v18gap());
  el.style.left=left+'px';el.style.bottom=bottom+'px';
  gr.style.width=w*.92+'px';gr.style.height=w*.17+'px';gr.style.left=(left+w*.04)+'px';gr.style.bottom=(bottom-w*.085)+'px';
  el.innerHTML=heroHTML(pp,'spr');v18applyFx();
  const pi=$('plinfo');
  pi.innerHTML=`<div class="nm">Tú</div>${hpHTML(run,F?F.block:0,1)}${F?stHTML({fury:F.fury,weak:F.weak,burn:F.pburn,psn:F.psn,th:F.thorns+F.thornsT,trap:F.trap,sharp:F.sharp}):''}`;alignHealth();

  v18MentorFight();
}
// ==== V18 mentor en pelea ====
// El mentor elegido va detrás del héroe, más pequeño. Cuando su regla actúa, brilla y suelta su icono:
// Chamán (la Quema del rival no bajó), Forjador (conservó tu Bloqueo), Rastreadora (abarató una carta).
function v18MentorFight(){
 let el=$('v18mate');const m=mentor(),pl=$('pl');
 if(!m||!F||!pl){if(el)el.hidden=true;return}
 if(!el){el=document.createElement('div');el.id='v18mate';el.className='v18mate';el.setAttribute('aria-hidden','true');pl.parentNode.insertBefore(el,pl)}
 if(el.dataset.k!==run.mentor){el.dataset.k=run.mentor;el.innerHTML='<img alt="" src="art/mentor_'+run.mentor+'.webp"><span class="v18mateFx">'+ico(m.ic,1.4)+'</span>'}
 el.hidden=false;
 // Más pequeño y en el plano de atrás. En vertical el héroe está pegado al borde: el mentor se pone
 // detrás, en el hueco entre héroe y rival, sin pisar a ninguno (ni las barras de arriba).
 // En horizontal hay sitio a la espalda del héroe.
 const H=pl.offsetHeight||120,fo=$('foe'),heroR=pl.offsetLeft+pl.offsetWidth,gap=(fo?fo.offsetLeft:L.W)-heroR;
 let h=Math.round(H*(L.lnd?.6:.46)),x,y;
 const behind=()=>[Math.max(2,pl.offsetLeft-h*.62),pl.offsetTop+H-h-H*.04];
 if(L.lnd||gap<h*.62)[x,y]=behind();
 else{
  // La Racha (y lo que salga ahí) manda: si ocupa el hueco, el mentor baja al suelo del héroe o se va detrás.
  h=Math.round(Math.min(h,gap*1.25));const cx=heroR+gap/2-h/2-gap*.08,fr=$('fight').getBoundingClientRect();
  const busyR=[$('racha')].filter(e=>e&&e.classList.contains('on')&&e.offsetWidth).map(e=>{const r=e.getBoundingClientRect();return {l:r.left-fr.left-4,t:r.top-fr.top-4,r:r.right-fr.left+4,b:r.bottom-fr.top+4}});
  const free=(x,y)=>!busyR.some(q=>x<q.r&&x+h>q.l&&y<q.b&&y+h>q.t);
  const c=[[cx,pl.offsetTop+H*.7-h],[cx,pl.offsetTop+H*.99-h]].find(([x,y])=>free(x,y));
  [x,y]=c||behind();
 }
 el.style.width=el.style.height=h+'px';el.style.left=Math.round(x)+'px';el.style.top=Math.round(y)+'px';
 const st=F._v18m||(F._v18m={turn:F.turn,kept:F.keptUsed});
 if(F.turn!==st.turn){st.turn=F.turn;
  if(F.turn>1&&!F.enemyTurn){if(run.mentor==='forjador'&&F.block>0)v18MateReact();if(run.mentor==='chaman'&&foe()?.burn>0)v18MateReact()}}
 if(run.mentor==='rastreadora'&&F.keptUsed&&!st.kept)v18MateReact();
 st.kept=F.keptUsed;
}
function v18MateReact(tries=0){
 const el=$('v18mate');if(!el||el.hidden)return;
 // Nunca encima de un banner ("Tu turno"): espera a que se vaya.
 if($('banner')?.classList.contains('show')&&tries<16){clearTimeout(el._w);el._w=setTimeout(()=>v18MateReact(tries+1),150);return}
 el.classList.remove('react');void el.offsetWidth;el.classList.add('react');
 clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('react'),1100);
}
function alignHealth(){
 const h=$('pl').getBoundingClientRect(),f=$('foe').getBoundingClientRect();if(!h.height||!f.height)return;
 const ph=$('plinfo'),fh=$('foeinfo');
 // Never anchor life to an animated sprite bounding box (enter/lunge/scale).
 const stable=el=>({top:el.offsetTop,left:el.offsetLeft,width:el.offsetWidth,height:el.offsetHeight});
 // V18: también en horizontal se mide la caja quieta; con la animación de entrada la vida del rival quedaba bajo el reloj.
 const vh=stable($('pl')),vf=stable($('foe'));
 // V18: en celular la Racha va fija bajo tu vida; se le guarda su línea para que no pise al héroe ni salte al aparecer.
 const rl=!L.lnd&&tribal()?18:0,maxInfo=Math.max(ph.offsetHeight+rl,fh.offsetHeight,52);
 const y=L.lnd?(L.H<510?Math.max(28,Math.min(vh.top,vf.top)-65):Math.max(62,Math.min(vh.top,vf.top)-81)):Math.max(76,Math.min(vh.top,vf.top)-maxInfo-8);
 for(const [id,r] of [['plinfo',vh],['foeinfo',vf]]){const el=$(id),w=el.offsetWidth||Math.min(168,L.W*.43);el.style.bottom='auto';el.style.top=y+'px';el.style.left=Math.max(7,Math.min(L.W-w-7,r.left+r.width/2-w/2))+'px'}
 if(rl){const ds=$('fight').style;ds.setProperty('--v18ry',(y+ph.offsetHeight+2)+'px');ds.setProperty('--v18rx',(ph.offsetLeft+ph.offsetWidth/2)+'px')}
 // Purely visual positions: status rows are measured, life bars remain aligned.
 const tl=$('foe').querySelector('.tel'),env=$('env');
 if(L.lnd){if(tl){tl.style.top='';tl.style.left='';tl.style.removeProperty('--w')}env.style.top=''}
 else{
  if(tl){const w=Math.max(28,Math.min(tl.classList.contains('seen')?60:54,Math.floor((y-69)/1.5)));tl.style.setProperty('--w',w+'px');tl.style.top=(Math.max(61,y-w*1.5-13)-vf.top)+'px';tl.style.left=(!$('foeQueue').hidden&&y<175)?'30%':'50%'}
  env.style.top=Math.max(66,y-89)+'px';
 }
}
function playable(){return F.hand.filter(c=>costOf(c)<=F.energy)}
function skillReady(){return F&&!F.usedSkill&&S.sk[S.skEq]>0}
$('skill').onclick=async function(){
  if(busy||!skillReady())return;
  busy=true;clearTimeout(F._auto);F.usedSkill=true;
  const k=S.skEq,l=S.sk[k],f=foe(),before=combatState();
  vfxSpark(k==='fuego'||k==='armas'?$('foe'):$('pl'),{fuego:'fire',armas:'slash',defensa:'shield',caza:'reward'}[k]);
  if(!reduced())await wait(80);
  if(k==='fuego'){f.burn+=1+2*l;lawBurn(1+2*l)}
  if(k==='armas'){if(lawHit(3+3*l))hitFoe(f,3+3*l,true);else pop($('foe'),'Lana gruesa · 0','#cfe6ff')}
  if(k==='defensa')F.block+=2+4*l;
  if(k==='caza'){deal(l);if(l>1)F.energy=rebalanced()?Math.min(energyLimit(),F.energy+1):F.energy+1}
  reportAction(before,{fuego:'quema',armas:'axe',defensa:'escudo',caza:'mazo'}[k],skillText(k,l));sfx.card();refresh();await checkPhase(f);
  if(f.hp<=0){if(await foeDown())return winFight();refresh()}
  busy=false;checkpoint('fight');checkAuto();
};
function refresh(){
  const skill=$('skill');
  skill.style.display=S.sk[S.skEq]?'':'none';
  skill.disabled=!skillReady();
  skill.title=skillText(S.skEq,S.sk[S.skEq])||'';skill.innerHTML=skillReady()?'<i>1</i>':'';
  skill.setAttribute('aria-label',skill.title);
  skill.style.backgroundImage=S.skEq?'url('+SRC('h_'+S.skEq+'_v6')+')':'none';

  v15CombatBadge();const e=$('energy');e.innerHTML=`<span>${F.energy}</span>`;e.classList.toggle('zero',!F.energy);
  $('piles').innerHTML=`<button class="rb" id="pdraw" aria-label="Mazo">${ico('mazo',1.8)}<i>${F.draw.length}</i></button><span class="rb" id="pdisc" role="button" tabindex="0" aria-label="Descarte">${ico('descarte',1.8)}<i>${F.disc.length}</i></span>`;
  F.hand.forEach(c=>{if(c._el){const w=document.createElement('div');w.innerHTML=cardHTML(c,1);const inner=w.firstChild;c._el.innerHTML=inner.innerHTML;
    c._el.setAttribute('aria-label',(F.blinded&&rebalanced()?'Carta cubierta':CARDS[c.id].n)+', coste '+costOf(c)+', '+inner.querySelector('small').textContent+', '+outlook(c));
    c._el.setAttribute('aria-disabled',String(costOf(c)>F.energy));const sel=c._el.classList.contains('sel');c._el.className=inner.className+(costOf(c)>F.energy?' no':' ok')+(sel?' sel':'')}});
  $('endt').classList.toggle('ready',!playable().length&&!skillReady());
  const eb=$('eat');eb.innerHTML=`${ico("meat",1.8)}<i>${S.jerky}</i>`;eb.disabled=!S.jerky||run.hp>=run.max;
  const r=$('racha'),bonus=modern()?Math.min(3,F.racha):F.racha;r.classList.toggle('on',bonus>0||(tribal()&&F.played>0&&F.energy>0));r.innerHTML=(bonus>=3?`¡Racha +${bonus}!`:`Racha +${bonus}`)+(tribal()?'<small>'+(bonus>=3?'Máximo':'Otro tipo: +1')+'</small>':'');
  drawPl();drawFoe();advise();
}
// V18 · Abanico arqueado en PC y celular. Calcula el ancho que cabe para que ninguna carta (ni rotada ni elevada) se salga.
function handMetrics(n,W){
 const port=!L.lnd,mid=(n-1)/2;
 if(port){
  // V18 · Celular: abanico curvo de verdad. Las cartas van sobre un arco (radio ~3 cartas de ancho), giran hasta ±17°
  // y con 6-8 cartas encogen solo un poco (hasta 90 %) para que se vea el coste, el arte y el borde de color de cada una.
  const cw=mid>0?Math.round(Math.max(L.cw*.9,Math.min(L.cw,W/2/(.72+.62*mid)))):L.cw,ch=cw*1.5;
  const rotK=n<2?0:Math.min(5.5,34/(n-1)),edge=mid*rotK*Math.PI/180;
  const reach=cw/2*Math.cos(edge)+ch*.62*Math.sin(edge),pad=Math.max(5,cw*.05);
  const ideal=cw*.78,fit=mid>0?(W/2-pad-reach)/mid:0,sp=n>1?Math.max(8,Math.min(ideal,fit)):0;
  // Caída del arco: la carta i baja R(1-cos θ); la esquina de abajo de la última, al girar, baja algo más.
  const R=cw*3.2,drop=mid?R*(1-Math.cos(edge)):0,dip=mid?Math.max(0,cw/2*Math.sin(edge)+ch*.38*Math.cos(edge)-ch*.38):0;
  // Las cartas se anclan abajo de #hand: el arco sube lo que baja la última, así ninguna esquina se sale de la pantalla.
  // El abanico queda centrado en su franja: con pocas cartas no se pega a la barra ni deja un hueco abajo.
  const hx=L.hx||0,base=-(hx-4)+Math.max(0,(hx-7-drop-dip)/2);
  return {cw,sp,open:false,rotK,mid,drop,R,base,arc:true};
 }
 // En vertical la carta encoge un poco (hasta 88 %) para que con 4-5 cartas se lea más de cada una.
 const cw=port&&mid>0?Math.round(Math.max(L.cw*.88,Math.min(L.cw,W/2/(.7+.78*mid)))):L.cw,ch=cw*1.5;
 const arc=n<2?0:Math.min(port?16:L.H<510?14:16,(port?4:3.6)*(n-1)),rotK=n>1?arc/(n-1):0,edge=mid*rotK*Math.PI/180;
 // El pivote está al 62 % del alto: la esquina de arriba gira hacia afuera.
 const reach=cw/2*Math.cos(edge)+ch*.62*Math.sin(edge),pad=Math.max(6,cw*.09);
 const ideal=cw*(port?.8:L.H<510?.86:.92),fit=mid>0?(W/2-pad-reach)/mid:0;
 const sp=n>1?Math.max(8,Math.min(ideal,fit)):0;
 const drop=n<3?0:Math.min(cw*(port?.15:.12),3+2.4*n);
 return {cw,sp,open:false,rotK,mid,drop};
}
function layHand(){
  if(!F)return;const hand=$('hand'),W=hand.clientWidth||L.W,n=F.hand.length,{cw,sp,rotK,mid,drop,R,base,arc}=handMetrics(n,W);
  hand.style.setProperty('--cw',cw+'px');L.handCW=cw;
  F.hand.forEach((c,i)=>{const el=c._el;if(!el)return;const o=i-mid,x=W/2-cw/2+o*sp,y=arc?base+R*(1-Math.cos(o*rotK*Math.PI/180)):mid?drop*(o/mid)**2:0;el.style.zIndex=10+i;el._t=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(o*rotK).toFixed(2)}deg)`;el.style.transform=el._t+(el.classList.contains('sel')?' scale(1.13)':'')});
}
// ==== V18 pelea en celular ====
// Gancho de pruebas: repartir N cartas (Playwright / QA).
window.__tribuQA={deal:n=>{if(F){deal(n);refresh()}},fx:()=>V18P,act:k=>v18heroAct(k),hit:(n,b)=>v18foeHit(n,b),heroHit:(n,b)=>v18heroHit(n,b),fin:(l,s)=>{v18finisher(l,s)},shuffle:()=>v18shuffle(),blocked:(w,b,br)=>v18blocked(w,b,br),hurt:(who,n)=>{if(who==='pl')run.hp=Math.max(1,run.hp-n);else foe().hp=Math.max(0,foe().hp-n);drawPl();drawFoe()},heal:n=>{run.hp=Math.min(run.max,run.hp+n);drawPl()}};
// Estado de las animaciones de la pelea. Los luchadores y las barras se redibujan a menudo (refresh), así que cada
// animación vuelve a buscar su elemento en cada cuadro en vez de guardar uno que pronto deja de existir.
// Reloj de la pelea: el de GSAP (así la cámara lenta del golpe final también frena las barras y los destellos).
const v18now=()=>{const g=GS();return g?g.globalTimeline.time()*1000:performance.now()};
const V18P={hp:new WeakMap(),loop:0,foe:{x:0,r:0,sx:1,sy:1,y:0,o:1,white:0,frame:'',t:null},pl:{x:0,y:0,r:0,sx:1,sy:1,glow:'',t:null}};
// Ganchos para arte nuevo: si existen en ART, se usan como cuadro de golpe o de ataque (p. ej. 'lobo_golpe', 'lobo_ataque', 'hero_golpe').
// Los sprites alternos que ya hay (loboB, jabaliF, osoB...) son rivales distintos (otro color y otro bicho), no cuadros del mismo: no se mezclan.
const V18FRAME={hit:'_golpe',atk:'_ataque'};
function v18sprite(f){const k=V18P.foe.frame,n=k&&f.d.s+V18FRAME[k];return n&&ART[n]?n:f.d.s}
// Aplica el estado de animación a los sprites que estén en pantalla ahora mismo.
function v18applyFx(){
 const fs=$('foe')?.querySelector('.spr'),f=V18P.foe;
 if(fs){fs.style.translate=f.x||f.y?f.x.toFixed(1)+'px '+f.y.toFixed(1)+'px':'';fs.style.rotate=f.r?f.r.toFixed(2)+'deg':'';fs.style.scale=f.sx!==1||f.sy!==1?f.sx.toFixed(3)+' '+f.sy.toFixed(3):'';fs.style.opacity=f.o<1?String(f.o):'';fs.classList.toggle('v18white',f.white>v18now());
  fs.style.transformOrigin='50% 100%';if(f.gray)fs.style.filter='grayscale('+f.gray.toFixed(2)+') brightness('+(1-f.gray*.4).toFixed(2)+')';else if(fs.style.filter)fs.style.filter=''}
 const ph=$('pl'),p=V18P.pl;
 if(ph){ph.style.translate=p.x||p.y?p.x.toFixed(1)+'px '+p.y.toFixed(1)+'px':'';ph.style.rotate=p.r?p.r.toFixed(2)+'deg':'';ph.style.scale=p.sx!==1||p.sy!==1?p.sx.toFixed(3)+' '+p.sy.toFixed(3):'';ph.style.transformOrigin='50% 100%';ph.style.filter=p.glow||''}
}
function v18resetFx(){const g=GS();if(g){g.killTweensOf(V18P.foe);g.killTweensOf(V18P.pl)}Object.assign(V18P.foe,{x:0,r:0,sx:1,sy:1,y:0,o:1,white:0,frame:'',gray:0});Object.assign(V18P.pl,{x:0,y:0,r:0,sx:1,sy:1,glow:'',frame:''});v18applyFx()}
// --- Acciones del héroe al jugar una carta (con transformaciones del sprite que ya hay).
function v18heroAct(kind){
 const g=GS();if(!g||!$('pl'))return;const p=V18P.pl,u=v18applyFx,dist=Math.min(70,L.W*.13);g.killTweensOf(p);Object.assign(p,{x:0,y:0,r:0,sx:1,sy:1,glow:''});
 const tl=g.timeline({onUpdate:u,onComplete:()=>{Object.assign(p,{x:0,y:0,r:0,sx:1,sy:1,glow:'',frame:''});u()}});
 if(kind==='atk'){// Se lanza: se echa atrás, embiste justo cuando la carta llega y vuelve a su sitio.
  tl.to(p,{x:-9,r:-7,sx:.96,sy:1.03,duration:.11,ease:'power2.out'})
   .to(p,{x:dist,r:9,sx:1.06,sy:.96,duration:.11,ease:'power3.in',onStart:()=>{p.frame='atk'}})
   .to(p,{x:dist*.92,duration:.06})
   .to(p,{x:0,r:0,sx:1,sy:1,duration:.32,ease:'power2.out',onStart:()=>{p.frame=''}});
 }else if(kind==='throw'){// Lanza: carga el brazo hacia atrás y suelta con un latigazo.
  tl.to(p,{x:-12,r:-13,sx:.97,duration:.13,ease:'power2.out'})
   .to(p,{x:14,r:11,sx:1.04,sy:.97,duration:.09,ease:'power3.in'})
   .to(p,{x:0,r:0,sx:1,sy:1,duration:.34,ease:'back.out(2)'});
 }else if(kind==='guard'){// Se cubre: se agacha y aguanta con un brillo azul.
  tl.to(p,{sy:.9,sx:1.06,x:-4,duration:.12,ease:'power2.out',onStart:()=>{p.glow='drop-shadow(0 0 7px #3ab0ff) brightness(1.08)'}})
   .to(p,{duration:.26})
   .to(p,{sy:1,sx:1,x:0,duration:.3,ease:'back.out(2.2)',onComplete:()=>{p.glow=''}});
 }else if(kind==='heal'){// Se recupera: se estira con brillo verde y suben chispas.
  tl.to(p,{sy:1.06,sx:.97,y:-3,duration:.18,ease:'power2.out',onStart:()=>{p.glow='drop-shadow(0 0 8px #7dff4a) brightness(1.12)';v18leaves($('pl'))}})
   .to(p,{duration:.22})
   .to(p,{sy:1,sx:1,y:0,duration:.34,ease:'power2.inOut',onComplete:()=>{p.glow=''}});
 }else{// Técnica: un salto corto.
  tl.to(p,{y:-14,sy:1.05,sx:.96,duration:.14,ease:'power2.out'}).to(p,{y:0,sy:.95,sx:1.04,duration:.12,ease:'power2.in'}).to(p,{sy:1,sx:1,duration:.2,ease:'back.out(3)'});
 }
}
function v18cardAct(c){const d=CARDS[c.id];if(d.t==='atk')return ['antorcha','lanza','lanza_ignea','piedra','boleadora'].includes(c.id)?'throw':'atk';
 if(['asado','hierbas'].includes(c.id))return 'heal';if(d.t==='def')return 'guard';return 'cast'}
function v18leaves(host){const g=GS();if(!g||!host)return;const r=host.getBoundingClientRect();
 for(let i=0;i<12;i++){const e=document.createElement('i');e.className='v18leaf';e.style.left=(r.left+r.width*(.2+Math.random()*.6))+'px';e.style.top=(r.top+r.height*(.55+Math.random()*.4))+'px';$('fx').appendChild(e);
  g.to(e,{y:-(40+Math.random()*50),x:(Math.random()-.5)*20,opacity:0,scale:.4,duration:.7+Math.random()*.4,delay:i*.03,ease:'power1.out',onComplete:()=>e.remove()})}}
// --- El rival golpeado: retrocede, se aplasta, sale en blanco un instante y tiembla. Usa el cuadro «_golpe» si existe.
function v18foeHit(n,blocked){
 const g=GS();if(!g)return;const f=V18P.foe,k=blocked?.3:Math.min(1,.4+n/14),now=v18now();g.killTweensOf(f);
 const hold=Math.max(0,v18.stopUntil-performance.now())/1000;
 Object.assign(f,{x:10+16*k,sx:1+.1*k,sy:1-.13*k,r:4*k});if(!blocked){f.white=now+75+hold*1000;f.frame='hit'}v18applyFx();
 const t0=now,amp=blocked?1.5:3+4*k;
 g.to(f,{x:0,sx:1,sy:1,r:0,duration:.55,delay:hold,ease:'elastic.out(1,.45)',onUpdate:()=>{const t=(v18now()-t0)/1000;if(t<.22)f.x+=Math.sin(t*90)*amp*(1-t/.22);v18applyFx()},
  onComplete:()=>{f.frame='';v18applyFx()}});
 if(!blocked)setTimeout(()=>{if(f.frame==='hit'){f.frame='';if(F&&ART[(foe()?.d.s||'')+V18FRAME.hit])drawFoe()}},240);
}
// El héroe golpeado: retrocede (o se cubre si su Bloqueo aguantó el golpe).
function v18heroHit(n,blocked){
 const g=GS();if(!g)return;const p=V18P.pl,k=Math.min(1,.4+n/14);g.killTweensOf(p);
 if(blocked&&!n){Object.assign(p,{sy:.9,sx:1.06,x:-5,glow:'drop-shadow(0 0 7px #3ab0ff)'})}else Object.assign(p,{x:-(10+14*k),sx:1+.08*k,sy:1-.1*k,r:-4*k,glow:'brightness(1.6) saturate(.5)'});
 v18applyFx();g.delayedCall(.07,()=>{if(!blocked||n)p.glow=''});
 g.to(p,{x:0,sx:1,sy:1,r:0,duration:.5,ease:'elastic.out(1,.45)',onUpdate:v18applyFx,onComplete:()=>{p.glow='';v18applyFx()}});
}
// --- «Bloqueado»: lo que tu Bloqueo (o el del rival) paró, junto a su barra de vida. Si el Bloqueo se rompe, salta en astillas.
function v18blocked(who,b,broke){
 const g=GS(),info=$(who==='pl'?'plinfo':'foeinfo'),bar=info?.querySelector('.hpb');if(!g||!bar||!b)return;
 const r=bar.getBoundingClientRect(),blk=bar.querySelector('.blk')?.getBoundingClientRect()||{left:r.left,top:r.top,width:30,height:30};
 // Va a los pies del luchador (nunca a la cara ni sobre la barra); las astillas salen del escudo de la barra.
 const sp=$(who)?.querySelector('.spr')?.getBoundingClientRect()||r;
 const e=document.createElement('div');e.className='v18blocked';e.innerHTML=ico('escudo',1)+'<span>'+b+' bloqueado</span>';$('fx').appendChild(e);
 const w=e.offsetWidth,h=e.offsetHeight,pos=v18place(sp.left+sp.width/2,sp.bottom-h/2-2,w,h,6,4);e.style.left=(pos.x-w/2)+'px';e.style.top=(pos.y-h/2)+'px';
 g.timeline({onComplete:()=>e.remove()}).fromTo(e,{opacity:0,y:-6,scale:.7},{opacity:1,y:0,scale:1,duration:.14,ease:'back.out(3)'}).to(e,{duration:.55}).to(e,{opacity:0,y:-8,duration:.25});
 if(broke)v18shards(blk.left+blk.width/2,blk.top+blk.height/2);
}
function v18shards(x,y){const g=GS();if(!g)return;sfx.block?.();
 for(let i=0;i<14;i++){const e=document.createElement('i');e.className='v18shard';e.style.left=x+'px';e.style.top=y+'px';$('fx').appendChild(e);const a=Math.random()*6.28,d=26+Math.random()*46;
  g.timeline({onComplete:()=>e.remove()}).to(e,{x:Math.cos(a)*d,y:Math.sin(a)*d*.7-10,rotation:(Math.random()-.5)*540,duration:.32,ease:'power2.out'}).to(e,{y:'+=34',opacity:0,duration:.4,ease:'power1.in'})}}
// --- Barras de vida estilo juego de pelea. Daño: la barra baja al instante y un trozo claro se vacía después.
// Curación: aparece en verde claro hasta el valor nuevo y la barra sube detrás.
function v18hpState(o,pct){const now=v18now(),m=V18P.hp;let st=m.get(o);
 if(!st){st={p:pct,lf:pct,lt:pct,lt0:0,mf:pct,mt:pct,mt0:0};m.set(o,st);return st}
 if(Math.abs(pct-st.p)<.01)return st;
 if(pct<st.p){st.lf=v18hpLag(st,now);st.lt=pct;st.lt0=now+330;st.mf=st.mt=pct;st.hurt=now}
 else{st.mf=v18hpMain(st,now);st.mt=pct;st.mt0=now+120;st.lf=st.lt=pct;st.heal=now}
 st.p=pct;v18hpLoop();return st}
const v18ease=t=>t<0?0:t>1?1:1-Math.pow(1-t,3);
function v18hpLag(st,now){return v18lerp(st.lf,st.lt,v18ease((now-st.lt0)/460))}
function v18hpMain(st,now){return v18lerp(st.mf,st.mt,v18ease((now-st.mt0)/520))}
function v18hpLoop(){if(V18P.loop||!GS())return;const step=()=>{const now=v18now();let busy=false;
 for(const [sel,o] of [['#plinfo .hpb',run],['#foeinfo .hpb',F&&foe()]]){const bar=document.querySelector(sel),st=o&&V18P.hp.get(o);if(!bar||!st)continue;
  const lag=v18hpLag(st,now),main=v18hpMain(st,now),s=bar.querySelector('s'),i=bar.querySelector('i'),h=bar.querySelector('.v18heal');
  if(s)s.style.width=Math.max(main,lag)+'%';if(i)i.style.width=main+'%';if(h)h.style.width=(main<st.mt-.1?st.mt:0)+'%';
  bar.classList.toggle('v18hurt',now-(st.hurt||0)<260);bar.classList.toggle('v18glow',now-(st.heal||0)<640);
  if(now<st.lt0+470||now<st.mt0+530||now-(st.hurt||0)<270||now-(st.heal||0)<650)busy=true}
 V18P.loop=busy?requestAnimationFrame(step):0};V18P.loop=requestAnimationFrame(step)}
// --- Golpe final: destello, cámara lenta breve y el rival cae con peso y se desvanece.
async function v18finisher(last,slow=true){
 const g=GS(),el=$('foe'),spr=el?.querySelector('.spr');if(!g||!spr){return wait(310)}
 const r=spr.getBoundingClientRect(),f=V18P.foe;g.killTweensOf(f);
 let fl=$('v18kflash');if(!fl){fl=document.createElement('div');fl.id='v18kflash';document.body.appendChild(fl)}
 fl.style.setProperty('--kx',(r.left+r.width/2)+'px');fl.style.setProperty('--ky',(r.top+r.height*.45)+'px');
 g.fromTo(fl,{opacity:last?1:.7},{opacity:0,duration:last?.5:.3,ease:'power2.out'});
 sparks(el,'#ff3d4a',18);sparks(el,'#ffd93d',12);sfx.big();
 // Cámara lenta: todo lo de GSAP va a un cuarto de velocidad un instante (las reglas no esperan por esto).
 if(last&&slow){const tl=g.globalTimeline,k0=tl.timeScale()||1;tl.timeScale(k0*.22);setTimeout(()=>{tl.timeScale(k0*.55);setTimeout(()=>tl.timeScale(k0),140)},300)}
 f.white=v18now()+(last?180:90);f.frame='hit';
 const side=1;
 await v18cap(new Promise(res=>g.timeline({onUpdate:v18applyFx,onComplete:res})
  .to(f,{x:18,sx:1.12,sy:.86,r:6*side,duration:last?.05:.08,ease:'power2.out'})
  .to(f,{r:-4,x:10,sx:1,sy:1,duration:last?.05:.12,ease:'power1.out'})
  .to(f,{r:20*side,x:34,y:8,duration:.24,ease:'power2.in',onStart:()=>{f.gray=.2}})
  .add(()=>{v18dust(r);v18shake(9)})
  .to(f,{y:16,sy:.8,sx:1.08,gray:1,duration:.12,ease:'power2.out'})
  .to(f,{o:0,y:26,duration:.3,ease:'power1.in'})),last?1300:900);
 v18applyFx();
}
function v18dust(r){const g=GS();if(!g)return;const y=r.bottom-6;
 for(let i=0;i<10;i++){const e=document.createElement('i'),s=8+Math.random()*12;e.className='v18dust';Object.assign(e.style,{width:s+'px',height:s+'px',left:(r.left+r.width*(.15+Math.random()*.7))+'px',top:y+'px'});$('fx').appendChild(e);
  g.to(e,{x:(Math.random()-.5)*70,y:-(6+Math.random()*18),scale:2.2,opacity:0,duration:.55+Math.random()*.3,ease:'power2.out',onComplete:()=>e.remove()})}}
function drawOne(){
  if(!F.draw.length){if(!F.disc.length)return null;F.tired++;const loss=Math.min(F.tired,Math.max(0,run.hp-1));run.hp=Math.max(1,run.hp-loss);banner('Cansancio',`Se acabó tu mazo: barajas el descarte y pierdes ${loss} de vida`,'red');F.draw=shuffle(F.disc);F.disc=[]}
  return F.draw.pop();
}
function deal(n){
  let k=0,extra=0;const g=GS(),fresh=[];
  for(let i=0;i<n;i++){
    if(F.hand.length>=(quickBalance()?8:10))break;const tired=F.tired,c=drawOne();if(!c)break;F.hand.push(c);
    if(g&&F.tired>tired){shuffleVisual($('pdraw'));extra=.9}
    const w=document.createElement('div');w.innerHTML=cardHTML(c,1);const el=w.firstChild;c._el=el;el.tabIndex=0;el.setAttribute('role','button');el.remove=v18cardRemove;
    el.style.opacity='0';$('hand').appendChild(el);if(g){fresh.push({el,extra});continue}const hand=$('hand').getBoundingClientRect(),pile=$('pdraw')?.getBoundingClientRect()||{left:L.W*.12,top:L.H-L.handH,width:36,height:36};
    el.style.transform=`translate(${pile.left+pile.width/2-hand.left-L.cw/2}px,${pile.top-hand.bottom+L.cw*1.1}px) rotate(-21deg) scale(.42)`;
    const delay=k++*75;setTimeout(()=>{if(!el.isConnected)return;el.style.opacity='';layHand();sfx.deal()},35+delay);
  }
  v18deal(fresh);
}
// Climas que pegan cada 3 turnos: se avisan el turno anterior.
function weatherSoon(){return F&&['viento','ventisca','ceniza'].includes(F.env)&&(F.turn+1)%3===0?ENV[F.env]:null}
function envTick(who){
  const e=F.env;if(!e)return;const every3=F.turn%3===0;const p=$('pl'),fe=$('foe'),f=foe();
  if(who==='p'&&e==='viento'&&every3){deal(1);banner('Viento del bosque','Robas 1 carta más')}
  if(who==='p'&&e==='ventisca'&&every3){F.block=0;f.block=0;run.hp=Math.max(1,run.hp-2);hitFoe(f,2,1);pop(p,'-2','#9ae0ff');banner('Ventisca','Los dos pierden el bloqueo y reciben 2')}
  if(who==='p'&&e==='ceniza'&&every3){F.pburn+=3;f.burn+=3;banner('Lluvia de ceniza','Los dos reciben Quema 3','red')}
  if(who==='e'&&e==='tambores'){f.fury++;pop(fe,'+1 Furia','#ff8c1a')}
  if(who==='p'&&e==='avalancha'){run.hp=Math.max(1,run.hp-3);hitFoe(f,3,1);pop(p,'-3','#9ae0ff');sparks(p,'#e8f4ff',8)}
  if(who==='p'&&e==='erupcion'){F.pburn+=2;f.burn+=2;sparks(fe,'#ff8c1a',8)}
}
async function startTurn(){
  if(!F)return;
  F.enemyTurn=false;F.turn++;if(tribal()){F.volDiscard=false;F.keptUsed=0;F.hand.forEach(c=>c.kept=mentorIs('rastreadora')?1:0)}F.blinded=rebalanced()&&!!F.mudPending;F.mudPending=0;if(F.turn>1&&!F.keep)F.block=mentorIs('forjador')?F.block:0;F.keep=0;F.thornsT=0;F.played=0;F.free=0;
  if(iv('costillas'))F.block+=1+2*iv('costillas');
  const p=$('pl');
  if(F.psn){const d=Math.min(run.hp-1,Math.max(0,F.psn-iv('ambar')));run.hp=Math.max(1,run.hp-d);pop(p,'-'+d,'#7dff4a');sparks(p,'#7dff4a',10);sfx.poison();F.psn=Math.max(0,F.psn-1)}
  if(F.pburn){const d=Math.min(run.hp-1,F.pburn);run.hp-=d;pop(p,'-'+d,'#ffd93d');sparks(p,'#ff8c1a',10);F.pburn--}
  F.racha=iv('colmillos');F.lastT=null;F.hitT=0;
  F.energy=rebalanced()?newEnergy():Math.max(0,(S.lv.totem>=3?4:3)+F.extraE-(F.turn%2||TP('en3')?0:1)+(F.turn===1&&TP('en1')?1:0)+(F.turn===1?(S.lv.totem>=1?1:0)+(iv('sol')>=3?2:iv('sol')?1:0):0)-F.sap);F.sap=0;
  const n=quickBalance()?Math.max(1,Math.min(5,4+(S.lv.totem>=2?1:0)+(F.turn===1&&(TP('en2')||iv('plumas')||iv('sol')>=2)?1:0))-F.thief):rebalanced()?Math.max(1,Math.min(6,5+(S.lv.totem>=2?1:0)+(F.turn===1&&(TP('en2')||iv('plumas')||iv('sol')>=2)?1:0))-F.thief):(S.lv.totem>=2?6:5)+(F.turn===1?(TP('en2')?1:0)+iv('plumas')+(iv('sol')>=2?1:0):0)-F.thief;F.thief=0;
  if(F.blinded)banner('¡Mano cubierta de lodo!','Solo ves el coste de cada carta');else banner('Tu turno',S.runs===1&&!run.step&&F.turn===1?'Toca para leer · Arrastra para jugar':weatherSoon()?weatherSoon().n+' el próximo turno':'');
  const preDeal=run.hp;
  deal(tribal()?Math.max(0,n-F.hand.length):n);envTick('p');
  if(preDeal>run.hp)F.lastExchange=(F.lastExchange?F.lastExchange+' / ':'')+'Inicio de turno · −'+(preDeal-run.hp)+' vida';
  if(foe().hp<=0){
    busy=true;refresh();
    if(await foeDown())return winFight();
  }
  refresh();busy=false;checkpoint('fight');checkAuto();
}
function checkAuto(){if(!F)return;clearTimeout(F._auto);
  if(F._seenTurn!==F.turn&&!F.enemyTurn&&!busy){F._seenTurn=F.turn;F._ending=false;F._lock=true;const f0=F;clearTimeout(F._lockT);F._lockT=setTimeout(()=>{f0._lock=false},600)}
  endtPass(false);
  if(busy||skillReady()||$('ov').classList.contains('on'))return;
  if(!playable().length&&!(tribal()&&F.hand.length&&!F.volDiscard)){endtPass(true);F._auto=setTimeout(()=>{if(F&&!busy&&!$('ov').classList.contains('on')&&!playable().length){F._autoGo=true;$('endt').click();if(F)F._autoGo=false}else endtPass(false)},650)}}
function rectOf(el){return el.getBoundingClientRect()}
function pop(at,txt,col){if(GS())return v18pop(at,txt,col);const r=rectOf(at);const p=document.createElement('div');p.className='pop';p.style.color=col;p.textContent=txt;p.style.left=(r.left+r.width/2)+'px';p.style.top=(r.top+r.height*.2)+'px';$('fx').appendChild(p);setTimeout(()=>p.remove(),900)}
function sparks(at,col,n=10){if(reduced())return;const r=rectOf(at);for(let i=0;i<n;i++){const p=document.createElement('div');p.className='spk';const a=Math.random()*Math.PI*2,d=40+Math.random()*70;p.style.background=col;p.style.left=(r.left+r.width/2)+'px';p.style.top=(r.top+r.height*.45)+'px';p.style.setProperty('--dx',Math.cos(a)*d+'px');p.style.setProperty('--dy',Math.sin(a)*d+'px');$('fx').appendChild(p);setTimeout(()=>p.remove(),600)}}
function flash(col){const f=$('flash');f.style.background=col;anim(f,'go')}
async function hitstop(ms=70){v18hitstop(ms);$('fight').classList.add('freeze');await wait(ms);$('fight').classList.remove('freeze')}
function flyCard(el,to,o={}){
  if(GS())return v18fly(el,to,o);
  const r=rectOf(el),t=rectOf(to);const cl=el.cloneNode(true);cl.classList.add('flyc');cl.style.visibility='visible';cl.removeAttribute('tabindex');cl.setAttribute('aria-hidden','true');cl.style.left=r.left+'px';cl.style.top=r.top+'px';cl.style.transform='none';cl.style.transition='none';$('fx').appendChild(cl);
  const dx=t.left+t.width/2-(r.left+r.width/2),dy=t.top+t.height/2-(r.top+r.height/2);
  if(reduced()){cl.remove();return Promise.resolve()}
  const a=cl.animate?cl.animate([{transform:'translate(0,-20px) scale(1.1) rotate(0)',opacity:1},{transform:`translate(${dx}px,${dy}px) scale(.35) rotate(${dx>0?25:-25}deg)`,opacity:.2}],{duration:115,easing:'cubic-bezier(.5,0,.9,.6)'}):null;
  return new Promise(res=>{if(a)a.onfinish=()=>{cl.remove();res()};setTimeout(()=>{cl.remove();res()},155)});
}
// ==== V18 animaciones ====
// Motor: GSAP 3 (+CustomEase). Si GSAP no cargó o el sistema pide menos movimiento, GS() es null y
// cada función usa su camino viejo (CSS/WAAPI). Las reglas del juego no esperan a estas animaciones más de lo que ya esperaban.
const GS=()=>window.gsap&&!reduced()?window.gsap:null;
const v18=(()=>{
 const st={pops:[],shake:null,shakeAmp:0,shakeAt:0,stopUntil:0,ready:false};
 // El tiempo de las animaciones sigue al reloj real aunque un cuadro tarde (la lógica del turno no se queda esperando).
 if(window.gsap){try{gsap.ticker.lagSmoothing(0)}catch(e){}try{if(window.CustomEase){gsap.registerPlugin(CustomEase);
   // Llegada con un rebote corto (carta que asienta) y golpe que acelera hasta el impacto.
   CustomEase.create('tfLand','M0,0 C0.16,0.62 0.3,1.1 0.56,1.07 0.74,1.04 0.86,0.99 1,1');
   CustomEase.create('tfStrike','M0,0 C0.3,0.04 0.6,0.42 1,1');st.ready=true}}catch(e){}}
 st.land=()=>st.ready?'tfLand':'back.out(1.5)';st.strike=()=>st.ready?'tfStrike':'power2.in';
 const sync=()=>document.documentElement.classList.toggle('v18gs',!!GS());sync();
 try{matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',sync)}catch(e){}
 return st})();
// Una promesa de animación nunca retiene el juego más de lo previsto (pestaña en segundo plano, equipo lento).
const v18cap=(pr,ms)=>Promise.race([pr,wait(ms)]);
const v18phone=()=>Math.min(innerWidth,innerHeight)<560;
const v18lerp=(a,b,t)=>a+(b-a)*t;
// Propiedades CSS independientes (translate/scale) para no pisar el transform que ya usa cada elemento.
function v18indep(el,from,to,o={}){const g=GS();if(!g||!el)return null;const p={...from};
 const put=()=>{if(p.x!=null||p.y!=null)el.style.translate=(p.x||0)+'px '+(p.y||0)+'px';if(p.sx!=null||p.s!=null)el.style.scale=p.s!=null?String(p.s):(p.sx+' '+p.sy);if(p.o!=null)el.style.opacity=String(p.o)};
 put();return g.to(p,{...to,duration:o.d??.3,ease:o.ease||'power2.out',delay:o.delay||0,onUpdate:put,onComplete:()=>{if(o.keep!==true){if('x' in from||'y' in from)el.style.translate='';if('s' in from||'sx' in from)el.style.scale='';if('o' in from)el.style.opacity=''}o.done?.()}})}
// Transform que layHand deja en cada carta: translate(xpx,ypx) rotate(rdeg).
function v18parseT(t){const m=/translate\(([-\d.e]+)px,\s*([-\d.e]+)px\)\s*rotate\(([-\d.e]+)deg\)/.exec(t||'');return m?{x:+m[1],y:+m[2],r:+m[3]}:null}
// Una copia de carta fuera de la mano conserva el tamaño de la mano (--cw vive en #hand).
const v18cw=(cl,el)=>{const w=getComputedStyle($('hand')).getPropertyValue('--cw');if(w)cl.style.setProperty('--cw',w.trim());
 // Las reglas de letra de la mano son de #hand: se copian a la copia para que no cambie de aspecto al despegar.
 if(el){const rc=getComputedStyle(el);Object.assign(cl.style,{width:rc.width,height:rc.height,fontSize:rc.fontSize,padding:rc.padding});['--b','--t','--mat','--v13-wood'].forEach(k=>{const v=rc.getPropertyValue(k);if(v)cl.style.setProperty(k,v.trim())});const a=el.querySelectorAll('*'),b=cl.querySelectorAll('*');if(a.length===b.length)a.forEach((x,i)=>{const c=getComputedStyle(x),y=b[i].style;y.fontSize=c.fontSize;y.lineHeight=c.lineHeight;y.fontWeight=c.fontWeight;y.letterSpacing=c.letterSpacing;y.fontStretch=c.fontStretch})}};
const v18center=r=>({x:r.left+r.width/2,y:r.top+r.height/2});
// --- Robar: del mazo al abanico en arco, con giro, escala y un rebote al aterrizar.
function v18deal(list){
 const g=GS();if(!g||!list.length)return;layHand();
 const hand=$('hand').getBoundingClientRect(),pile=$('pdraw')?.getBoundingClientRect(),pc=pile&&pile.width?v18center(pile):{x:hand.left+40,y:hand.top-20};
 // V18 pelea: el mazo cuenta hacia atrás y late con cada carta que sale; en celular van más espaciadas para que se lean una por una.
 const gap=v18phone()?.14:.1,cnt=()=>$('pdraw')?.querySelector('i');let left=list.length;
 requestAnimationFrame(()=>{const c=cnt();if(c&&F)c.textContent=F.draw.length+left});
 list.forEach(({el,extra},i)=>{
  const w=el.offsetWidth||L.cw,h=el.offsetHeight||L.cw*1.5,cx0=hand.left+el.offsetLeft+w/2,cy0=hand.top+el.offsetTop+h/2;
  const sx=pc.x-cx0,sy=pc.y-cy0,p={u:0};el.style.transition='none';el.style.opacity='0';
  const end0=v18parseT(el._t)||{x:0,y:0,r:0},dist=Math.hypot(end0.x-sx,end0.y-sy),arc=Math.min(v18phone()?30:42,18+dist*.08);
  const kill=()=>{el.style.transition='';el.style.opacity='';if(!el.classList.contains('sel')&&el._t)el.style.transform=el._t};
  g.to(p,{u:1,duration:.5,delay:i*gap+(extra||0),ease:'power3.out',
   onStart:()=>{if(el.isConnected)sfx.deal();left--;const c=cnt(),d=$('pdraw');if(c&&F)c.textContent=F.draw.length+left;if(d){d.classList.add('v18pulse');v18indep(d,{s:1.18,y:-3},{s:1,y:0},{d:.22,ease:'power2.out',done:()=>d.classList.remove('v18pulse')})}},
   onUpdate(){if(!el.isConnected||el.classList.contains('sel')||el.classList.contains('origin')){this.kill();kill();return}
    const e=v18parseT(el._t)||end0,u=p.u,s=u<.8?v18lerp(.34,1.08,u/.8):v18lerp(1.08,1,(u-.8)/.2);
    el.style.opacity=String(Math.min(1,u*4));
    el.style.transform=`translate(${v18lerp(sx,e.x,u)}px,${v18lerp(sy,e.y,u)-arc*4*u*(1-u)}px) rotate(${v18lerp(-32,e.r,u)}deg) scale(${s})`},
   onComplete:kill})});
}
// Barajar: los reversos salen del descarte, dan una vuelta en remolino sobre las pilas y entran al mazo.
function v18shuffle(delay=0){
 const g=GS(),a=$('pdisc'),b=$('pdraw');if(!g||!a||!b)return;const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();if(!ra.width||!rb.width)return;
 const A=v18center(ra),B=v18center(rb),w=Math.max(24,ra.width*.62),M={x:(A.x+B.x)/2,y:Math.min(A.y,B.y)-Math.max(48,w*1.9)},R=Math.max(26,w*1.15),n=8;
 const t=document.createElement('div');t.className='v18shufT';t.textContent='Barajas';Object.assign(t.style,{left:M.x+'px',top:(M.y-R*.55-30)+'px'});$('fx').appendChild(t);
 g.timeline({delay,onComplete:()=>t.remove()}).fromTo(t,{opacity:0,y:8},{opacity:1,y:0,duration:.15}).to(t,{duration:.45}).to(t,{opacity:0,y:-8,duration:.2});
 for(let i=0;i<n;i++){const c=document.createElement('i');c.className='v18back v18swirl';c.style.width=w+'px';c.style.height=w*1.45+'px';c.style.left=(-w/2)+'px';c.style.top=(-w*.72)+'px';$('fx').appendChild(c);
  const p={u:0},a0=i/n*6.283,put=()=>{const u=p.u;let x,y,r;
   // 0-0,3: sube del descarte; 0,3-0,75: gira alrededor del centro; 0,75-1: baja al mazo.
   if(u<.3){const k=v18ease(u/.3),ex=M.x+Math.cos(a0)*R,ey=M.y+Math.sin(a0)*R*.55;x=v18lerp(A.x,ex,k);y=v18lerp(A.y,ey,k)-30*Math.sin(k*Math.PI);r=k*180}
   else if(u<.75){const k=(u-.3)/.45,an=a0+k*6.283;x=M.x+Math.cos(an)*R;y=M.y+Math.sin(an)*R*.55;r=180+k*360}
   else{const k=v18ease((u-.75)/.25),an=a0+6.283,sx=M.x+Math.cos(an)*R,sy=M.y+Math.sin(an)*R*.55;x=v18lerp(sx,B.x,k);y=v18lerp(sy,B.y,k);r=540+k*180}
   c.style.opacity=String(Math.min(1,u*6,(1-u)*6+.15));c.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${u>.75?v18lerp(1,.7,(u-.75)/.25):1})`};
  put();g.to(p,{u:1,duration:.78,delay:delay+i*.035,ease:'none',onUpdate:put,onComplete:()=>c.remove()})}
 g.delayedCall(delay+.78,()=>{const r=$('pdraw');if(r)v18indep(r,{s:1.3},{s:1},{d:.35,ease:'back.out(3)'})});
}
// Una carta que sale de la mano sin jugarse (descarte voluntario o fin de turno) vuela al descarte.
function v18toDiscard(el,delay=0){
 const g=GS();if(!g||!el?.isConnected)return null;const r=el.getBoundingClientRect(),t=$('pdisc')?.getBoundingClientRect();if(!t||!t.width||!r.width)return null;
 const cl=el.cloneNode(true);cl.classList.remove('sel','origin');cl.classList.add('flyc');cl.removeAttribute('tabindex');cl.setAttribute('aria-hidden','true');
 Object.assign(cl.style,{left:r.left+'px',top:r.top+'px',transform:'none',transition:'none',translate:'',scale:'',opacity:''});v18cw(cl,el);$('fx').appendChild(cl);
 const dx=t.left+t.width/2-(r.left+r.width/2),dy=t.top+t.height/2-(r.top+r.height/2);
 return g.timeline({delay,onComplete:()=>{cl.remove();const d=$('pdisc');if(d)v18indep(d,{s:1.22},{s:1},{d:.3,ease:'back.out(3)'})}})
  .to(cl,{y:-14,scale:1.04,duration:.09,ease:'power2.out'})
  .to(cl,{x:dx,y:dy,scale:.22,rotation:-38,opacity:.55,duration:.3,ease:'power2.in'});
}
// Rastro de la carta soltada con el dedo: así vuela desde donde la soltaste y no desde la mano.
let v18drop=null;
addEventListener('pointerup',e=>{const gh=document.querySelector('#fx .card.moving');v18drop=gh?{r:gh.getBoundingClientRect(),t:performance.now()}:null},true);
// --- Jugar: anticipación, arco al blanco y la carta se deshace en el impacto.
function v18fly(el,to,o){
 const g=GS(),r0=v18drop&&performance.now()-v18drop.t<400?v18drop.r:null;v18drop=null;
 const r=r0||el.getBoundingClientRect(),t=to.getBoundingClientRect();
 const cl=el.cloneNode(true);cl.classList.remove('sel','origin','no','ok');cl.classList.add('flyc','v18fly');cl.removeAttribute('tabindex');cl.setAttribute('aria-hidden','true');
 Object.assign(cl.style,{left:r.left+'px',top:r.top+'px',transform:'none',transition:'none',visibility:'visible',translate:'',scale:'',opacity:''});v18cw(cl,el);$('fx').appendChild(cl);
 const atk=o.atk,tx=t.left+t.width/2-(r.left+r.width/2),ty=t.top+t.height*(atk?.42:.5)-(r.top+r.height/2);
 const rot=r0?0:(v18parseT(el._t)?.r||0),p={u:0},lift=v18phone()?-22:-30,arc=Math.min(120,40+Math.hypot(tx,ty)*.16),endS=atk?.5:.42,spin=atk?(tx>0?16:-16):-8;
 g.set(cl,{rotation:rot,transformOrigin:'50% 50%'});
 return v18cap(new Promise(res=>{
  const tl=g.timeline();
  tl.to(cl,{y:lift,scale:1.12,rotation:0,duration:.09,ease:'power2.out'})
   .to(p,{u:1,duration:.2,ease:v18.strike(),onUpdate:()=>g.set(cl,{x:tx*p.u,y:v18lerp(lift,ty,p.u)-arc*4*p.u*(1-p.u),scale:v18lerp(1.12,endS,p.u),rotation:spin*p.u})})
   .add(()=>{res();
     // Impacto: un destello y la carta se deshace (las quemadas se apagan en naranja).
     const hold=Math.max(0,v18.stopUntil-performance.now())/1000;
     g.timeline({delay:hold,onComplete:()=>cl.remove()})
      .to(cl,{scale:endS*(atk?1.45:1.25),opacity:0,filter:o.exh?'sepia(1) saturate(4) brightness(1.3)':'brightness(2.2)',duration:atk?.17:.24,ease:'power2.out'});
     if(!o.exh)g.delayedCall(.05,()=>{const d=$('pdisc');if(d)v18indep(d,{s:1.22},{s:1},{d:.3,ease:'back.out(3)'})})});
 }),420);
}
// --- Golpe: el sprite se aplasta, retrocede y vuelve con elástico (después de que drawFoe/drawPl lo redibujen).
function v18recoil(host,n,guard){
 const g=GS();if(!g||!host)return;
 // V18 pelea: los luchadores usan su estado propio (sobrevive a los redibujos); el resto, el retroceso de siempre.
 if(host.id==='foe')return v18foeHit(n,guard);if(host.id==='pl')return v18heroHit(n,guard);
 requestAnimationFrame(()=>{const spr=host.querySelector('.spr');if(!spr)return;
  const k=guard?.25:Math.min(1,.38+n/16),dir=host.id==='pl'?-1:1,hold=Math.max(0,v18.stopUntil-performance.now())/1000;
  if(!guard)anim(spr,'hit');
  g.killTweensOf(spr._v18p||{});const p=spr._v18p={x:dir*(5+12*k),sx:1+.12*k,sy:1-.14*k};
  const put=()=>{spr.style.translate=p.x+'px 0';spr.style.scale=p.sx+' '+p.sy};put();
  g.to(p,{x:0,sx:1,sy:1,duration:.5,delay:hold,ease:'elastic.out(1,.42)',onUpdate:put,onComplete:()=>{spr.style.translate='';spr.style.scale=''}});
 });
}
// --- Sacudida de pantalla proporcional al daño, suave. Las llamadas seguidas se funden en una sola.
function v18shake(n){
 const g=GS(),f=$('fight');if(!g||!f||n<3)return;const amp=Math.min(v18phone()?7:10,1.4+n*.34),now=performance.now();
 if(v18.shake&&now-v18.shakeAt<160&&amp<=v18.shakeAmp)return;v18.shake?.kill();v18.shakeAmp=amp;v18.shakeAt=now;
 const p={k:1},a=Math.random()*6.28;v18.shake=g.to(p,{k:0,duration:.18+amp*.018,ease:'power2.out',onUpdate:()=>{const t=(performance.now()-now)/1000*46;f.style.translate=(Math.cos(a+t)*amp*p.k).toFixed(1)+'px '+(Math.sin(a*1.7+t*1.3)*amp*.7*p.k).toFixed(1)+'px'},onComplete:()=>{f.style.translate='';v18.shake=null}});
}
// Las sacudidas viejas por clase (fase de jefe, golpes grandes del rival) pasan por la nueva para no sumarse.
new MutationObserver(()=>{const f=$('fight');if(f.classList.contains('shake')&&GS())v18shake(14)}).observe($('fight'),{attributes:true,attributeFilter:['class']});
// --- Zonas que un número nunca tapa: banner, carta del rival, textos de estado y barras de vida.
function v18busyRects(){
 const out=[],add=(el,pad=4)=>{if(!el)return;const r=el.getBoundingClientRect();if(r.width>2&&r.height>2)out.push({l:r.left-pad,t:r.top-pad,r:r.right+pad,b:r.bottom+pad,el})};
 const b=$('banner');if(b.classList.contains('show')){const r=b.getBoundingClientRect();out.push({l:-9e3,t:r.top-6,r:9e3,b:r.bottom+6,el:b})}
 const ec=$('ecard');if(ec.classList.contains('on')||ec.classList.contains('v18on'))add(ec.querySelector('.card')||ec,6);
 const fb=$('feedback');if(fb?.classList.contains('reveal'))add(fb);
 ['env','foeinfo','plinfo','elast','v15rule'].forEach(id=>{const e=$(id);if(e&&!e.hidden&&getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>.05&&e.textContent.trim())add(e,3)});
 const r=$('racha');if(r?.classList.contains('on'))add(r,3);
 add(document.querySelector('#foe .v18sum'),3);add(document.querySelector('#fight .ftop'),2);
 return out;
}
const v18hit=(a,b)=>a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t;
const v18area=(a,b)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t));
// Busca, cerca del punto pedido, un sitio donde la caja (más su recorrido de subida/caída) no pise nada.
function v18place(x,y,w,h,up=40,down=18,skip,extra=[]){
 const busy=v18busyRects().filter(z=>z.el!==skip).concat(extra),W=innerWidth,H=innerHeight,step=Math.max(18,h*.75);let best=null;
 const offs=[[0,0],[0,1],[0,-1],[0,2],[1,0],[-1,0],[0,3],[1,1],[-1,1],[0,-2],[0,4],[1,2],[-1,2],[0,5],[0,6],[1,-1],[-1,-1],[0,-3]];
 for(const [i,j] of offs){const cx=Math.max(w/2+6,Math.min(W-w/2-6,x+i*(w*.8+12))),cy=y+j*step,env={l:cx-w/2-3,t:cy-h/2-up,r:cx+w/2+3,b:cy+h/2+down};
  if(env.t<4||env.b>H-4)continue;const ov=busy.reduce((s,z)=>s+v18area(env,z),0);if(!ov)return {x:cx,y:cy};if(!best||ov<best.ov)best={x:cx,y:cy,ov}}
 return best||{x,y};
}
// Si un banner o un texto aparece encima de números que ya están en pantalla, los números se apartan.
function v18clear(){
 if(!GS())return;const busy=v18busyRects();if(!busy.length)return;
 document.querySelectorAll('#fx .v18pop,#fx .damageBadge,#fx .v18remate').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;const me={l:r.left,t:r.top,r:r.right,b:r.bottom};
  if(!busy.some(z=>z.el!==e&&v18hit(me,z)))return;const topEdge=e.classList.contains('v18pop'),cy=r.top+r.height/2;
  const pos=v18place(r.left+r.width/2,cy,r.width,r.height,8,8,e);const dy=pos.y-cy,dx=pos.x-(r.left+r.width/2);
  gsap.to(e,{left:(parseFloat(e.style.left)||0)+dx,top:(parseFloat(e.style.top)||0)+dy,duration:.07,ease:'power2.out',overwrite:'auto'});void topEdge})}

['banner','ecard','feedback','racha'].forEach(id=>{const e=$(id);if(e)new MutationObserver(()=>requestAnimationFrame(v18clear)).observe(e,{attributes:true,attributeFilter:['class']})});
// --- Números: saltan con escala y caen. Tamaño según el daño, color según el tipo.
function v18pop(at,txt,col){
 const g=GS(),r=at.getBoundingClientRect(),t=String(txt),m=/^([-−+]?)(\d+)$/.exec(t.trim()),num=!!m,n=num?+m[2]:0,ph=v18phone();
 const dmg=num&&m[1]!=='+'&&col==='#ff5a5a',heal=num&&m[1]==='+';
 const size=num?Math.round((ph?30:40)+Math.min(ph?24:32,n*(ph?1.1:1.5))):(ph?18:22);
 const e=document.createElement('div');e.className='pop v18pop '+(num?'v18n':'v18t')+(n>=12?' v18big':'')+(n>=22?' v18huge':'');e.style.color=col;e.style.fontSize=size+'px';
 e.textContent=num&&m[1]==='-'?'−'+m[2]:t;e.setAttribute('aria-hidden','true');$('fx').appendChild(e);
 const now=performance.now();v18.pops=v18.pops.filter(q=>q.e.isConnected&&now-q.t<420);const k=v18.pops.filter(q=>q.at===at).length;
 const w=e.offsetWidth,h=e.offsetHeight,x0=r.left+r.width/2+(num?(Math.random()*2-1)*14:0)+(k%2?1:-1)*(k?w*.35:0),y0=r.top+r.height*(at.id==='pl'?.34:.3)+k*h*.85;
 const pos=v18place(x0,y0,w,h,42,16);e.style.left=pos.x+'px';e.style.top=(pos.y-h/2)+'px';v18.pops.push({e,at,t:now});
 const hold=Math.max(0,v18.stopUntil-now)/1000,rot=num?(Math.random()*2-1)*9:0;
 g.timeline({onComplete:()=>e.remove()}).set(e,{xPercent:-50,transformOrigin:'50% 70%'})
  .fromTo(e,{scale:.2,y:10,rotation:rot,opacity:0},{scale:n>=22?1.45:n>=12?1.34:1.24,y:-22,opacity:1,duration:.12,ease:'back.out(3)'})
  .to(e,{scale:1,y:-32,rotation:0,duration:.18,ease:'power2.out'})
  .to(e,{y:-36,duration:.2+hold+(n>=12?.1:0)})
  .to(e,{y:dmg?-8:-54,opacity:0,scale:dmg?.9:1,duration:.32,ease:dmg?'power2.in':'power1.in'});
 if((at.id==='pl'||at.id==='foe')&&num&&!heal&&m[1]!=='+'){v18recoil(at,n);if(dmg)v18shake(n)}
 else if((at.id==='pl'||at.id==='foe')&&/^Bloque/.test(t))v18recoil(at,0,1);
}
// Insignia de daño total: si repite el único número que ya saltó, sobra; si no, se pone donde no tape nada.
function v18badge(e,target,damage,blocked){
 const now=performance.now(),live=v18.pops.filter(q=>q.at===target&&q.e.isConnected&&now-q.t<800&&q.e.classList.contains('v18n'));
 if(!blocked&&damage&&live.length===1&&live[0].e.textContent==='−'+damage)return true;
 const sz=matchMedia('(orientation:landscape) and (max-height:420px)').matches?77:97,extra=live.map(q=>{const r=q.e.getBoundingClientRect();return {l:r.left-4,t:r.top-30,r:r.right+4,b:r.bottom+8,el:q.e}});
 const pos=v18place(parseFloat(e.style.left),parseFloat(e.style.top),sz*.9,sz*.8,sz*.25,6,null,extra);e.style.left=pos.x+'px';e.style.top=pos.y+'px';return false;
}
function v18hitstop(ms){v18.stopUntil=Math.max(v18.stopUntil,performance.now()+ms)}
// --- Carta del rival: sale boca abajo de su pila, se voltea, se queda para leerla y golpea.
async function v18enemyCard(c,f){
 const g=GS(),ec=$('ecard');
 ec.innerHTML='<div class="v18ecFlip"><div class="v18ecFace">'+ecHTML(c,f,1)+'</div><div class="v18ecBack '+(c.t||'atk')+'"></div></div>';
 ec.className='ecard v18on';const flip=ec.firstChild;
 g.set(ec,{xPercent:-50,yPercent:-50,x:0,y:0});const er0=ec.getBoundingClientRect(),er={width:er0.width,height:er0.height},stack=document.querySelector('#foe .v18stack')||$('foe'),sr=stack.getBoundingClientRect(),S0=v18center(sr),E=v18center(er0);
 const s0=Math.max(.18,Math.min(.6,(sr.height||60)/(er.height||300))),txt=ecText(c).length;
 const hit=c.a||c.psn||c.brn||c.wk||c.sap||c.thief||c.curse,to=(hit?$('pl'):$('foe')).getBoundingClientRect(),T=v18center(to);
 // Sitio de lectura: el centro de la escena, pero sin tapar las barras de vida ni el aviso; en celular, algo más pequeña.
 let rs=v18phone()?.82:1,ry=0;const bot=$('bot')?.getBoundingClientRect(),bars=['plinfo','foeinfo','env','v15rule'].map(id=>{const e=$(id);return e&&!e.hidden?e.getBoundingClientRect():null}).filter(r=>r&&r.width);
 const box=()=>({l:E.x-er.width*rs/2,r:E.x+er.width*rs/2,t:E.y+ry-er.height*rs/2,b:E.y+ry+er.height*rs/2});
 for(const z of bars){const b=box();if(b.l<z.right&&b.r>z.left&&b.t<z.bottom+6&&b.b>z.top)ry+=z.bottom+6-b.t}
 // Primero cabe sobre la barra de abajo; si así queda muy pequeña (celular acostado), puede bajar sobre la mano, que en el turno rival no se usa.
 let lim=bot&&bot.height?bot.top-6:innerHeight-6;if((lim-box().t)/er.height<.72)lim=innerHeight-8;
 if(box().b>lim){const t0=box().t;rs=Math.max(.55,(lim-t0)/er.height);ry=t0+er.height*rs/2-E.y}
 // V18 · Celular vertical: en el turno rival la mano no se usa, así que su carta se lee sobre la mano y nunca tapa a los luchadores ni sus vidas.
 if(!L.lnd&&bot&&bot.height){const t0=bot.top+4,b0=innerHeight-6;rs=Math.min(1.1,(b0-t0)/er.height);ry=(t0+b0)/2-E.y}
 g.set(ec,{x:S0.x-E.x,y:S0.y-E.y,scale:s0,rotation:10,opacity:1,transformOrigin:'50% 50%'});g.set(flip,{rotationY:180,transformPerspective:900});
 sfx.flip();
 // Lectura: más tiempo la primera vez que el jugador ve esa carta en la pelea; las repetidas pasan más rápido.
 const wm=v18.seen||(v18.seen=new WeakMap()),seen=wm.get(F)||(wm.set(F,new Set()),wm.get(F)),key=f.id+':'+c.n,read=seen.has(key)?.3:.5+Math.min(.4,txt*.008);seen.add(key);
 await v18cap(new Promise(res=>{g.timeline({onComplete:res})
  .to(ec,{x:0,y:ry,scale:rs*1.04,rotation:-2,duration:.34,ease:'power3.out'},0)
  .to(flip,{rotationY:0,duration:.34,ease:'power2.inOut'},0)
  .to(ec,{scale:rs,duration:.16,ease:'power1.out'},.34)
  .to({},{duration:read})}),(1+read)*1000);
 await v18cap(new Promise(res=>{g.timeline({onComplete:res})
  .to(ec,{y:'-=14',scale:rs*1.06,duration:.08,ease:'power2.out'})
  .to(ec,{x:T.x-E.x,y:T.y-E.y-to.height*.08,scale:.42,rotation:hit?-22:14,opacity:.15,duration:.17,ease:v18.strike()})}),380);
 g.set(ec,{clearProps:'transform,opacity'});ec.className='ecard';ec.innerHTML='';
}
// --- Pantallas: fundido cruzado; el paisaje de fondo se asienta con una leve escala.
function v18screen(prev,next,disp){
 const g=GS();if(!g)return;
 const reset=s=>{g.killTweensOf(s);s.classList.remove('v18leave');s.style.display=s.style.opacity=s.style.zIndex='';s._v18tok=null};
 document.querySelectorAll('.scr.v18leave').forEach(s=>{if(s!==prev)reset(s)});
 const o0=prev?+getComputedStyle(prev).opacity||1:1;reset(next);const tok=next._v18tok={};next.style.zIndex='2';
 const fin=()=>{if(next._v18tok!==tok)return;next._v18out?.();next._v18out=null;g.killTweensOf(next);next.style.opacity=next.style.zIndex='';next._v18tok=null};
 g.fromTo(next,{opacity:0},{opacity:1,duration:.34,ease:'power2.out',onComplete:fin});setTimeout(fin,700);
 const land=next.querySelector(':scope>canvas.land');if(land)v18indep(land,{s:1.035},{s:1},{d:.6,ease:'power2.out'});
 if(prev&&disp&&disp!=='none'){reset(prev);const pt=prev._v18tok={};prev.classList.add('v18leave');prev.style.display=disp;prev.style.zIndex='1';
  // La que se va queda opaca debajo mientras la nueva aparece encima: disolución limpia, sin dos capas a medias.
  const out=()=>{if(prev._v18tok===pt)reset(prev)};next._v18out=out;g.set(prev,{opacity:o0});setTimeout(out,800);v18.scr={t:performance.now(),end:fin}}
 else v18.scr={t:performance.now(),end:fin};
}
// --- Overlays: el fondo entra en fundido y el contenido sube en escalera; al cerrar, una copia se desvanece encima.
function v18ovIn(o,fresh){
 const g=GS();if(!g)return;g.killTweensOf(o);
 // Si la pantalla cambió en este mismo instante, el overlay la tapa: se termina el fundido de la pantalla ya.
 if(fresh&&v18.scr&&performance.now()-v18.scr.t<90)v18.scr.end();
 if(fresh){g.fromTo(o,{opacity:0},{opacity:1,duration:.22,ease:'power1.out',onComplete:()=>o.style.opacity=''});setTimeout(()=>{if(o.style.opacity!==''){g.killTweensOf(o);o.style.opacity=''}},600)}
 [...o.children].slice(0,6).forEach((c,i)=>v18indep(c,{y:fresh?18:10,o:0},{y:0,o:1},{d:fresh?.36:.24,delay:(fresh?.05:0)+i*.05,ease:'power3.out'}));
}
function v18ovOut(o){
 const g=GS();if(!g||!o.classList.contains('on'))return;document.querySelectorAll('.v18ovGhost').forEach(x=>x.remove());
 const gh=o.cloneNode(true);gh.classList.add('v18ovGhost');gh.setAttribute('aria-hidden','true');gh.inert=true;gh.onclick=null;gh.style.pointerEvents='none';
 gh.style.zIndex=getComputedStyle(o).zIndex;gh.scrollTop=o.scrollTop;document.body.appendChild(gh);gh.scrollTop=o.scrollTop;
 g.to(gh,{opacity:0,duration:.2,ease:'power1.in',onComplete:()=>gh.remove()});
}
// --- Premio: las cartas se revelan una por una (volteo) y la elegida vuela al mazo.
function v18reveal(o){
 const g=GS();if(!g)return;const bs=[...o.querySelectorAll('.rewardCards>button')];if(!bs.length)return;o.classList.add('v18reveal');
 const tl=g.timeline({delay:.28});
 bs.forEach((b,i)=>{const c=b.querySelector('.card'),lab=b.querySelector('.rewardRarity');if(!c)return;const back=document.createElement('i');back.className='v18cback';c.appendChild(back);
  g.set(c,{transformPerspective:800,transformOrigin:'50% 50%'});if(lab)g.set(lab,{opacity:0,y:6});
  const at=i*.24;tl.fromTo(c,{y:24,opacity:0,scale:.9},{y:0,opacity:1,scale:1,duration:.22,ease:'power2.out'},at*.5)
   .to(c,{rotationY:90,duration:.13,ease:'power2.in',onStart:()=>sfx.flip()},.3+at)
   .add(()=>back.remove(),.43+at)
   .fromTo(c,{rotationY:-90},{rotationY:0,duration:.24,ease:'back.out(1.8)',immediateRender:false},.43+at)
   .fromTo(c,{y:0},{y:-10,duration:.12,yoyo:true,repeat:1,ease:'power1.out',immediateRender:false},.43+at);
  if(lab)tl.to(lab,{opacity:1,y:0,duration:.2,ease:'power2.out'},.56+at)});
 tl.add(()=>bs.forEach(b=>{const c=b.querySelector('.card');c?.querySelector('.v18cback')?.remove();if(c)g.set(c,{clearProps:'transform,opacity'})}));
 const skip=()=>{tl.progress(1)};o.addEventListener('pointerdown',skip,{once:true,capture:true});
}
function v18rewardFly(k){
 const g=GS();if(!g)return;const gh=document.querySelector('.v18ovGhost');if(!gh)return;
 let src=gh.querySelector('.rewardCards>button[data-i="'+k+'"] .card');
 if(!src){let a=0;gh.querySelectorAll('.card').forEach(c=>{const r=c.getBoundingClientRect(),s=r.width*r.height;if(s>a){a=s;src=c}})}
 if(!src)return;const r=src.getBoundingClientRect();if(!r.width)return;
 const cl=src.cloneNode(true);cl.classList.add('v18flycard');Object.assign(cl.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
 let layer=$('v18fly');if(!layer){layer=document.createElement('div');layer.id='v18fly';document.body.appendChild(layer)}layer.appendChild(cl);src.style.visibility='hidden';
 requestAnimationFrame(()=>{const d=$('mdeck'),dr=d&&d.offsetParent!==null?d.getBoundingClientRect():null,T=dr&&dr.width?v18center(dr):{x:innerWidth/2,y:innerHeight-30},C=v18center(r),p={u:0},dx=T.x-C.x,dy=T.y-C.y,arc=Math.min(160,60+Math.hypot(dx,dy)*.15);
  g.timeline({onComplete:()=>{cl.remove();if(dr)v18indep(d,{s:1.18},{s:1},{d:.32,ease:'back.out(3)'})}})
   .to(cl,{scale:1.08,y:-12,duration:.14,ease:'power2.out'})
   .to(p,{u:1,duration:.5,ease:'power2.inOut',onUpdate:()=>g.set(cl,{x:dx*p.u,y:-12+(dy+12)*p.u-arc*4*p.u*(1-p.u),scale:v18lerp(1.08,.16,p.u),rotation:14*p.u,opacity:p.u>.85?(1-p.u)/.15:1})})});
}
// --- Botones: respuesta al presionar (y al pasar el ratón en PC), con escala independiente del transform propio.
(()=>{const SEL='button,.btn,[role=button]',down=new Set(),skip=e=>!!e.closest('#hand,.rewardCards')||e.disabled||e.getAttribute('aria-disabled')==='true';
 const to=(e,s,d,ease)=>{const g=GS();if(!g)return;const p=e._v18s=e._v18s||{s:1};g.killTweensOf(p);g.to(p,{s,duration:d,ease,onUpdate:()=>e.style.scale=String(p.s),onComplete:()=>{if(p.s===1)e.style.scale=''}})};
 const hov=()=>matchMedia('(hover:hover)').matches;
 addEventListener('pointerdown',ev=>{const e=ev.target.closest?.(SEL);if(e&&!skip(e)){down.add(e);to(e,.93,.08,'power2.out')}},true);
 const up=()=>{down.forEach(b=>to(b,b.isConnected&&hov()&&b.matches(':hover')?1.04:1,.34,'back.out(3)'));down.clear()};
 addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
 addEventListener('pointerover',ev=>{if(ev.pointerType!=='mouse')return;const e=ev.target.closest?.(SEL);if(e&&!skip(e)&&!e._v18hov){e._v18hov=1;to(e,1.04,.16,'power2.out')}},true);
 addEventListener('pointerout',ev=>{if(ev.pointerType!=='mouse')return;const e=ev.target.closest?.(SEL);if(e&&e._v18hov&&!e.contains(ev.relatedTarget)){e._v18hov=0;if(!down.has(e))to(e,1,.18,'power2.out')}},true);
})();
// Una carta de la mano que se quita sin jugarse (descarte voluntario) vuela al descarte antes de irse.
function v18cardRemove(){if(GS()&&F&&this.isConnected&&!this._v18done&&!F.hand.some(c=>c._el===this))v18toDiscard(this);Element.prototype.remove.call(this)}
function vfxSpark(at,key){if(reduced()||!at)return;const r=at.getBoundingClientRect();const p=document.createElement('img');p.className='vfxSpark '+key;p.src=SRC('vfx_'+key);p.alt='';p.setAttribute('aria-hidden','true');p.style.left=(r.left+r.width*.5)+'px';p.style.top=(r.top+r.height*.48)+'px';p.style.setProperty('--vfxSize',Math.min(142,Math.max(68,r.width*.9))+'px');$('fx').appendChild(p);setTimeout(()=>p.remove(),420)}
function hitFoe(f,amt,pierce){
  const el=$('foe');let a=amt,b=0;if(f.block&&!pierce){b=Math.min(f.block,a);f.block-=b;a-=b}
  if(rebalanced())a=Math.min(Math.max(0,f.hp),a);f.hp-=a;vfxSpark(el,a?(amt>=12?'impact':'slash'):'shield');if(GS())v18blocked('foe',b&&a?b:0,b&&!f.block&&a>0);else anim(el.querySelector('.spr'),'hit');pop(el,a?'-'+a:'Bloqueó',a?'#ff5a5a':'#3ab0ff');sparks(el,a?'#ffd93d':'#3ab0ff',a>=12?16:9);
  if(amt>=14){sfx.big();anim($('fight'),'shake');flash('#fff');hitstop(90)}else{sfx.hit();if(a)hitstop(45)}
  if(f.hp<0)f.hp=0;
}
async function checkPhase(f){
  const p=f.d.p2;if(!p||f.phase>1||f.hp<=0||f.hp>f.max*p.at)return;
  f.phase=2;f.emax++;f.deck.push(...p.add);shuffle(f.deck);F.env=p.env;drawEnv();banner(p.txt,ENV[p.env].n+': '+ENV[p.env].d,'red');anim($('fight'),'shake');flash('#ff3d4a');await wait(480);
}
async function foeDown(){
  const el=$('foe');
  if(GS())await v18finisher(F.cur+1>=F.foes.length);
  else{sparks(el,'#ff3d4a',18);sparks(el,'#ffd93d',12);el.classList.add('die');sfx.big();flash('#fff');await wait(310)}
  if(F.cur+1<F.foes.length){F.cur++;drawFoe(true);sfx.card();banner('¡Otro más!',foe().d.n);await wait(220);return false}
  return true;
}
let hold,held=false,lastTouch=-Infinity,gesture=null,raised=null;
const handRoot=$('hand');
function hidePreview(){
  clearTimeout(hold);
  if(raised){raised.classList.remove('sel');raised.style.removeProperty('--glareX');raised.style.removeProperty('--glareY');if(raised._t)raised.style.transform=raised._t;}
  raised=null;
  $('peek').className='';
}
function outlook(c){
  if(F.blinded&&rebalanced())return costOf(c)>F.energy?'Falta energía':'Lodo · solo conoces el coste. Se limpia el siguiente turno.';
  const d=CARDS[c.id],v=cardValues(c),f=foe(),left=F.energy-costOf(c);
  if(left<0)return 'Falta energía · '+(-left);
  if(d.t==='atk'){
    const base=attackBase(c,v,f);
    const hits=attackHits(c,v);
    let raw=0,full=0;for(let h=0;h<hits;h++){const dm=dmgOut(base,c.id,h>0);full+=dm;raw+=lawHit(dm)}
    const net=Math.max(0,raw-(c.id==='lanza'?0:f.block)),blocked=c.id==='lanza'?0:Math.min(raw,f.block);
    if(raw<full&&!raw)return 'Lana gruesa · golpes de menos de 6 hacen 0';
    if(net>=f.hp)return rebalanced()?'−'+f.hp+' vida · Golpe final':F.cur+1<F.foes.length?'Cae este rival':'Golpe final';
    const self=bossLaw('mamutL')&&['antorcha','lanza_ignea'].includes(c.id)?' · Te quemas '+Math.ceil(v[1]/2):'';
    const extra=(['antorcha','lanza_ignea'].includes(c.id)?' · Quema +'+v[1]+self:c.id==='boleadora'?' · Débil +'+v[1]:c.id==='hacha'?' · Bloqueo +'+v[1]:c.id==='lanza'&&f.block?' · Rompe '+f.block+' de Bloqueo':'')+(raw<full?' · Lana gruesa':'');
    return (rebalanced()?'−'+Math.min(net,f.hp)+' vida'+(blocked?' · '+blocked+' bloqueado':''):(net?'Daño directo '+net:'Bloqueado'))+extra;
  }
  if(c.id==='hierbas'&&F.psn)return 'Curas '+Math.min(v[0],run.max-run.hp)+' y limpias veneno';
  if(c.id==='hierbas'||c.id==='asado')return run.hp===run.max?'Vida al máximo':'Recuperas '+Math.min(v[0],run.max-run.hp)+' de vida';
  if(c.id==='grito'||c.id==='rugido')return 'Furia total +'+(F.fury+v[0]);
  if(c.id==='trampa')return 'Anula un golpe y devuelve '+v[0];
  if(c.id==='tambor')return 'Tu próxima carta con coste sale gratis';
  if(c.id==='danza'||c.id==='ojo')return 'Robas hasta '+Math.min((quickBalance()?8:10)-F.hand.length+1,v[0])+' cartas';
  if(d.t==='def'&&c.id!=='trampa')return 'Bloqueo total '+(F.block+guardValue(c,v))+(['pua','fortaleza'].includes(c.id)?' · Espinas +'+v[1]:'');
  if(['incendio','brasa','avivar'].includes(c.id))return 'Quema total '+(f.burn+burnGain(c,v))+(bossLaw('mamutL')?' · Te quemas '+Math.ceil(burnGain(c,v)/2):'');
  if(c.id==='rugido_cazador')return 'Furia +'+v[0]+' · Roba '+v[1];
  return 'Quedan '+left+' de energía';
}
function preview(el){
  const c=F?.hand.find(x=>x._el===el);
  if(!c||busy||!el||raised===el||$('ov').classList.contains('on'))return;
  hidePreview();raised=el;el.classList.add('sel');if(el._t)el.style.transform=el._t+' scale(1.13)';soundFx('levantar');
  const peek=$('peek'),d=CARDS[c.id],touch=performance.now()-lastTouch<900,can=costOf(c)<=F.energy;
  peek.innerHTML=cardHTML(c,2)+'<div class="outcome">'+ico(F.blinded&&rebalanced()?'eye':d.ic,1.4)+outlook(c)+'</div>'+(can?'<div class="v18tap">'+ico('up',1)+(touch?'Toca otra vez para jugar':'Clic para jugar')+'</div>':'');
  peek.className='on'+(touch?' tap':'');
  placePeek(peek,el,touch);
  clearTimeout(F._auto);endtPass(false);
}
function dismiss(){
  hidePreview();
  if(F&&!busy)checkAuto();
}
// Cards can be inspected without spending energy. Only an intentional upward drop plays.
function cardAtX(x){
  const cards=F?.hand.map(c=>c._el).filter(el=>el?.isConnected)||[];
  if(!cards.length)return null;
  const r=handRoot.getBoundingClientRect(),w=r.width,n=cards.length,{sp}=handMetrics(n,w);
  const index=sp>0?Math.max(0,Math.min(n-1,Math.round((x-r.left-w/2)/sp+(n-1)/2))):0;
  return cards[index];
}
handRoot.onpointerover=e=>{
  if(!gesture&&e.pointerType==='mouse'&&performance.now()-lastTouch>650)preview(e.target.closest('.card'));
};
handRoot.onpointerout=e=>{
  if(!gesture&&e.pointerType==='mouse'&&raised&&!handRoot.contains(e.relatedTarget))dismiss();
};
handRoot.onfocusin=e=>{if(!gesture&&e.target.matches(':focus-visible'))preview(e.target.closest('.card'))};
handRoot.onfocusout=()=>{if(!gesture)dismiss()};
handRoot.onkeydown=e=>{
  const el=e.target.closest('.card');if(!el||!F||busy)return;
  if(e.key==='Escape'){dismiss();el.blur();return}
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();const i=F.hand.findIndex(c=>c._el===el);
    F.hand[(i+(e.key==='ArrowLeft'?-1:1)+F.hand.length)%F.hand.length]._el.focus({preventScroll:true});
  }
  if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)raised===el?tapPlay(el):preview(el)}
  if(e.key.toLowerCase()==='j'){e.preventDefault();if(!e.repeat)playHandCard(el)}
};
handRoot.onpointerdown=e=>startGesture(e,e.target.closest('.card'));
function startGesture(e,el){
  if(!el||busy||!F||gesture||e.button!==0||!e.isPrimary)return;
  clearTimeout(F._auto);endtPass(false);if(e.pointerType!=='mouse')lastTouch=performance.now();
  const box=el.getBoundingClientRect();gesture={el,start:el,wasSel:raised===el,x:e.clientX,y:e.clientY,id:e.pointerId,drag:false,swiping:false,grabX:(e.clientX-box.left)/box.width,grabY:(e.clientY-box.top)/box.height,lastX:e.clientX};
  handRoot.setPointerCapture?.(e.pointerId);
  preview(el);tiltCard(el,e.clientX,e.clientY);
  e.preventDefault();
}
function tiltCard(el,x,y){if(!el||reduced())return;const r=el.getBoundingClientRect(),clamp=v=>Math.max(-1,Math.min(1,v)),dx=clamp((x-r.left-r.width*.5)/(r.width*.5)),dy=clamp((y-r.top-r.height*.5)/(r.height*.5));el.style.setProperty('--glareX',((dx+1)*50)+'%');el.style.setProperty('--glareY',((dy+1)*50)+'%');if(el._t&&el.classList.contains('sel'))el.style.transform=el._t+' perspective(650px) rotateX('+(-dy*9)+'deg) rotateY('+(dx*10)+'deg) scale(1.13)'}
function canDrop(e,g){
  return e.clientY<g.y-60&&e.clientY<innerHeight-L.handH&&e.clientX>5&&e.clientX<innerWidth-5;
}
handRoot.onpointermove=e=>{
  const g=gesture;
  if(!g&&e.pointerType==='mouse'&&performance.now()-lastTouch>650){
    const el=e.target.closest('.card');if(el){preview(el);tiltCard(el,e.clientX,e.clientY)}return;
  }
  if(!g||g.id!==e.pointerId)return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.drag&&dy<-16&&(-dy>Math.abs(dx)*.40||dy<-38)){
    hidePreview();g.drag=true;g.ghost=g.el.cloneNode(true);
    g.ghost.classList.remove('sel');g.ghost.classList.add('moving');g.ghost.removeAttribute('tabindex');
    g.ghost.setAttribute('aria-hidden','true');g.ghost.style.cssText='';
    $('fx').appendChild(g.ghost);g.el.classList.add('origin');
  }
  if(!g.drag){
    tiltCard(g.el,e.clientX,e.clientY);
    if(Math.abs(dx)>9&&Math.abs(dx)>=Math.abs(dy)*.85){
      g.swiping=true;const next=cardAtX(e.clientX);
      if(next&&next!==g.el){g.el=next;preview(next);g.x=e.clientX}
    }
    return;
  }
  const valid=canDrop(e,g)&&!g.el.classList.contains('no');
  g.ghost.dataset.tip=valid?'Soltar para jugar':g.el.classList.contains('no')?'Falta energía':'Sube para jugar';
  g.ghost.classList.toggle('aim',valid);
  const w=g.ghost.offsetWidth,h=g.ghost.offsetHeight;
  const x=Math.max(8,Math.min(innerWidth-w-8,e.clientX-w*Math.max(.18,Math.min(.82,g.grabX)))),y=Math.max(40,Math.min(innerHeight-h-8,e.clientY-h*Math.max(.25,Math.min(.8,g.grabY))));const sway=reduced()?0:Math.max(-7,Math.min(7,(e.clientX-g.lastX)*.28));g.lastX=e.clientX;g.ghost.style.transform='translate3d('+x+'px,'+y+'px,0) perspective(700px) rotateY('+sway+'deg) rotateZ('+sway+'deg)';tiltCard(g.ghost,e.clientX,e.clientY);
};
function endPreview(e){
  const g=gesture;if(!g||(e.pointerId!=null&&g.id!==e.pointerId))return;
  gesture=null;if(e.pointerType!=='mouse')lastTouch=performance.now();
  const ghost=g.ghost;g.el.classList.remove('origin');if(ghost&&e.type==='pointerup'&&(!canDrop(e,g)||g.el.classList.contains('no'))&&!reduced()){const r=g.el.getBoundingClientRect();ghost.style.transition='transform 180ms ease-out,opacity 180ms';ghost.style.transform='translate3d('+r.left+'px,'+r.top+'px,0) scale(.9)';ghost.style.opacity='0';setTimeout(()=>ghost.remove(),190)}else ghost?.remove();
  if(e.type!=='pointerup'){dismiss();return}
  if(g.drag){
    if(canDrop(e,g)&&!g.el.classList.contains('no')){dismiss();playHandCard(g.el)}
    else{dismiss();preview(g.el)}
  }else if(!g.swiping&&g.el===g.start&&(e.pointerType==='mouse'||g.wasSel))tapPlay(g.el);
  else preview(g.el);
}
// ==== V18 interfaz ====
// Clic (PC) o segundo toque (celular) juega la carta. Todas las cartas tienen un solo objetivo: el rival o tú.
function tapPlay(el){if(!el||busy||!F)return;playHandCard(el)}
// La carta ampliada nunca tapa al rival ni su intención: busca el hueco entre los dos luchadores o se pone sobre la mano.
function v18rect(list){let r=null;for(const e of list){if(!e)continue;const b=e.getBoundingClientRect();if(!b.width||!b.height)continue;r=r?{l:Math.min(r.l,b.left),t:Math.min(r.t,b.top),r:Math.max(r.r,b.right),b:Math.max(r.b,b.bottom)}:{l:b.left,t:b.top,r:b.right,b:b.bottom}}return r}
function placePeek(peek,el,touch){
  const vw=innerWidth,vh=innerHeight,m=10,er=el.getBoundingClientRect(),cx=er.left+er.width/2,fo=$('foe'),pl=$('pl');
  const foeR=v18rect([fo.querySelector('.spr'),fo.querySelector('.tel'),$('foeinfo')]),plR=v18rect([pl.querySelector('.spr')||pl,$('plinfo')]);
  const topY=Math.max(8,($('fight').querySelector('.ftop')?.getBoundingClientRect().bottom||0)+4),botTop=$('bot').getBoundingClientRect().top;
  peek.style.setProperty('--pkw','200px');const extra=Math.max(30,peek.offsetHeight-300);
  const wMax=Math.min(260,vw*.6,vh*.42);
  const band=(y0,y1,hero)=>{let w=Math.min(wMax,(y1-y0-extra)/1.5),l=m,r=vw-m;
    for(let k=0;k<2;k++){const h=w*1.5+extra,t=y1-h;l=m;r=vw-m;
      for(const [o,need] of [[foeR,1],[plR,hero]]){if(!o||!need||o.b<=t||o.t>=y1)continue;if((o.l+o.r)/2>vw/2)r=Math.min(r,o.l-m);else l=Math.max(l,o.r+m)}
      w=Math.min(w,r-l)}
    return {w,l,r,y1}};
  let hand=band(Math.max(topY,botTop+2),vh-6,0);
  // V18 · Celular vertical: la carta ampliada sube hasta las piernas de los luchadores (nunca a las caras ni a las vidas) para leerse grande.
  if(touch&&!L.lnd){const sp=[fo.querySelector('.spr'),pl.querySelector('.spr')].map(e=>e?.getBoundingClientRect()).filter(r=>r&&r.height);
    const face=Math.max(...sp.map(r=>r.top+r.height*.5),botTop-160),t=Math.min(botTop,Math.max(face,botTop-150));
    const w=Math.min(wMax,vw*.56,(vh-6-t-extra)/1.5);hand={w,l:m,r:vw-m,y1:vh-6};}
  const list=touch&&!L.lnd?[hand]:[band(topY,botTop-6,1),band(topY,vh-6,1),band(topY,botTop-6,0),hand];
  const good=Math.min(190,wMax*.8);let pick=list.find(o=>o.w>=good);
  if(!pick)pick=list.reduce((a,o)=>o.w>a.w?o:a,hand);
  const w=Math.max(96,Math.floor(pick.w));peek.dataset.mode=pick===hand?'hand':'board';peek.style.setProperty('--pkw',w+'px');
  const half=peek.offsetWidth/2,x=Math.max(pick.l+half,Math.min(pick.r-half,cx));
  peek.style.left=Math.round(Math.max(half+4,Math.min(vw-half-4,x)))+'px';
  peek.style.bottom=Math.round(Math.max(4,vh-pick.y1))+'px';
}
// En táctil la carta ampliada también se toca: tocarla otra vez la juega, deslizar de lado cambia de carta, arrastrar arriba la juega.
// Sobre la mano (celular vertical) manda lo que queda debajo del dedo: sobre la carta elegida la juega, sobre otra la elige. En el hueco entre luchadores tocarla la juega.
$('peek').addEventListener('pointerdown',e=>{if(!raised||!$('peek').classList.contains('tap'))return;const r=raised.getBoundingClientRect(),own=$('peek').dataset.mode!=='hand'||e.clientX>=r.left&&e.clientX<=r.right;startGesture(e,own?raised:cardAtX(e.clientX)||raised)});
// Fin de turno: mientras pasa (automático o no) dice «Pasando…» y no acepta clics; al empezar tu turno ignora clics 0,6 s.
$('endt').insertAdjacentHTML('beforeend','<span class="turnPass">Pasando…</span>');
function endtPass(on){if(!on&&F&&F._ending)return;const b=$('endt');b.classList.toggle('passing',!!on);b.setAttribute('aria-busy',on?'true':'false')}
// La carta del rival y «Jugó: …» no se quedan flotando al salir de la pelea.
new MutationObserver(()=>{if($('fight').classList.contains('on'))return;const ec=$('ecard');ec.className='ecard';ec.innerHTML='';$('elast').textContent='';hidePreview()}).observe($('fight'),{attributes:true,attributeFilter:['class']});
window.addEventListener('pointerup',endPreview,true);
window.addEventListener('pointercancel',endPreview,true);
window.addEventListener('blur',e=>{endPreview(e);hidePreview()});
window.addEventListener('resize',e=>{endPreview(e);hidePreview()});
window.addEventListener('keydown',e=>{if(e.key==='Escape'){endPreview(e);dismiss()}});
document.addEventListener('pointerdown',e=>{if(raised&&!handRoot.contains(e.target)&&!$('peek').contains(e.target)&&!gesture)dismiss()},true);
handRoot.oncontextmenu=e=>e.preventDefault();
handRoot.addEventListener('click',e=>{const el=e.target.closest('.card');if(el&&!busy&&F)preview(el)});
// V18 · Racha: sube 1 solo si la carta es de otro tipo que la anterior (ataque, defensa, habilidad/poder).
function rachaAfter(c,f){
  const kind=cardKind(c),up=!tribal()||(kind!=='cur'&&!!F.lastT&&F.lastT!==kind);
  if(kind!=='cur')F.lastT=kind;
  F.played++;
  if(up){F.racha++;sfx.combo(F.racha);anim($('racha'),'bump');
    if(tribal()){const n=Math.min(3,F.racha),r=$('racha'),e=document.createElement('div');e.className='v18combo'+(n>=3?' max':'');e.textContent=n>=3?'¡Racha máxima!':'¡Racha +'+n+'!';
      const b=r.getBoundingClientRect();e.style.left=(b.left+b.width/2)+'px';e.style.top=b.top+'px';$('fx').appendChild(e);setTimeout(()=>e.remove(),900);if(n>=3)sparks(r,'#ffd93d',14)}}
  if(bossLaw('jefe')&&F.played===3&&f.hp>0){f.fury+=2;pop($('foe'),'Ley del clan · +2 Furia','#ff8c1a');sparks($('foe'),'#ff8c1a',12)}
}
// V18 · ¡Remate!: matar con 4 o más de sobra da 1 hueso extra al ganar.
function remate(over){
  if(!tribal()||over<4||!F)return;F.remate=over;
  const el=$('foe'),b=el.getBoundingClientRect(),e=document.createElement('div');e.className='v18remate';e.innerHTML='¡Remate!<small>+1 hueso</small>';
  e.style.left=(b.left+b.width/2)+'px';e.style.top=(b.top+b.height*.35)+'px';$('fx').appendChild(e);setTimeout(()=>e.remove(),1100);sfx.combo(6);sparks(el,'#ffd93d',18);
}
async function playHandCard(el){
  hidePreview();if(!el||busy||!F)return;
  const i=F.hand.findIndex(c=>c._el===el);if(i<0)return;
  const c=F.hand[i],d=CARDS[c.id],v=cardValues(c),cost=costOf(c);
  if(cost>F.energy){anim(el,'shake');anim($('energy'),'no');sfx.no();return}
  busy=true;clearTimeout(F._auto);F.energy-=cost;if(F.free&&costNow(c)>0)F.free=0;if(costNow(c)<baseCost(c))F.keptUsed=1;sfx.card();
  F.hand.splice(i,1);el.style.visibility='hidden';layHand();const before=combatState();
  const tgt=d.t==='atk'||['incendio','brasa','avivar'].includes(c.id)?$('foe'):$('pl');
  const p=$('pl'),gs=GS();el._v18done=1;
  // V18: cada carta con su gesto: ataque (se lanza), lanzamiento, Bloqueo (se cubre), curación (brillo verde), técnica (salto).
  if(gs){const k=v18cardAct(c);gs.delayedCall(k==='atk'?.08:k==='throw'?0:.2,()=>v18heroAct(k))}
  await flyCard(el,tgt,{atk:d.t==='atk',exh:!!d.ex});el.remove();c._el=null;
  const f=foe();
  if(d.t==='atk'){
    if(!gs){anim(p,'lungeU');if(!reduced())await wait(50)}
    if(c.id==='lanza'&&f.block){f.block=0;f.keep=0;pop($('foe'),'¡Rompe!','#ffd93d')}
    const hits=attackHits(c,v),base=attackBase(c,v,f);
    for(let h=0;h<hits;h++){const dm=dmgOut(base,c.id,h>0),real=lawHit(dm),wall=f.hp+f.block;if(real<dm){pop($('foe'),'Lana gruesa · 0','#cfe6ff');sfx.block()}else hitFoe(f,real);F.hitT=1;drawFoe();if(f.hp<=0){remate(real-wall);break}if(hits>1)await wait(75)}
    if(['antorcha','lanza_ignea'].includes(c.id)){f.burn+=v[1];lawBurn(v[1]);vfxSpark($('foe'),'fire')};if(c.id==='boleadora')f.weak+=v[1];if(c.id==='hacha'){F.block+=v[1];sfx.block()}if(c.id==='piedra')deal(v[1]);
  }else{
    if(d.t==='def'){vfxSpark(p,'shield');if(c.id!=='trampa'){const shield=guardValue(c,v);F.block+=shield;sfx.block();pop(p,'+'+shield,'#3ab0ff');sparks(p,'#3ab0ff',8)}if(c.id==='esquiva')deal(v[1]);if(c.id==='contra')F.thornsT+=v[1];if(c.id==='muralla'||c.id==='fortaleza')F.keep=1;if(c.id==='pua')F.thorns+=v[1];if(c.id==='fortaleza')F.thornsT+=v[1];if(c.id==='trampa'){F.trap=v[0];pop(p,'Trampa lista','#3ab0ff')}}
    if(c.id==='cardo'){F.thorns+=v[0];pop(p,'Espinas '+F.thorns,'#4ee07a')}
    if(['grito','rugido','rugido_cazador'].includes(c.id)){F.fury+=v[0];if(c.id==='rugido_cazador')deal(v[1]);pop(p,'+'+v[0]+' Furia','#ff8c1a');sparks(p,'#ff8c1a',10)}
    if(c.id==='asado'||c.id==='hierbas'){const oldHp=run.hp;run.hp=Math.min(run.max,run.hp+v[0]);sfx.heal();pop(p,'+'+(run.hp-oldHp),'#4ee07a');sparks(p,'#4ee07a',10);if(c.id==='hierbas'&&F.psn){F.psn=0;pop(p,'Sin veneno','#7dff4a')}}
    if(c.id==='danza')deal(v[0]);
    if(c.id==='tambor'){F.free=1;pop(p,'Próxima gratis','#ffd93d')}
    if(c.id==='afilar'){F.sharp+=v[0];pop(p,'Garrotazos +'+v[0],'#ffd93d')}
    if(c.id==='ojo'){f.seen=1;deal(v[0]);sfx.flip()}
    if(['incendio','brasa','avivar'].includes(c.id)){const burn=burnGain(c,v);f.burn+=burn;lawBurn(burn);vfxSpark($('foe'),'fire');pop($('foe'),'Quema '+burn,'#ffd93d');sparks($('foe'),'#ff8c1a',14)}
    if(c.id==='totem'){const prev=F.extraE;F.extraE=rebalanced()?Math.min(1,F.extraE+v[0]):F.extraE+v[0];pop(p,F.extraE>prev?'+1 energía por turno':'Energía extra al máximo','#ffd93d')}
    if(c.id==='pintura'){F.racha+=tribal()?v[0]:v[0]-1;deal(v[1])}
    if(c.id==='maldicion'){pop(p,'Maldición fuera','#c45aff')}
  }
  reportAction(before,d.ic,d.n);
  rachaAfter(c,f);
  (d.ex?F.exh:F.disc).push(c);

  refresh();
  await checkPhase(f);
  if(f.hp<=0){const done=await foeDown();if(done)return winFight();refresh()}
  busy=false;checkpoint('fight');checkAuto();
}
async function discardHand(){
  const els=F.hand.map(c=>c._el).filter(Boolean);els.forEach(el=>el._v18done=1);
  if(GS()&&els.length){els.forEach((el,i)=>{v18toDiscard(el,i*.04);el.style.visibility='hidden'});F.disc.push(...F.hand.map(c=>{c._el=null;return c}));F.hand=[];await wait(150+els.length*40);els.forEach(el=>el.remove());return}
  els.forEach(el=>{el.style.transition='transform .14s ease-in,opacity .14s';el.style.transform=`translate(${L.W}px,${L.cw}px) rotate(40deg) scale(.5)`;el.style.opacity='0'});
  F.disc.push(...F.hand.map(c=>{c._el=null;return c}));F.hand=[];await wait(140);els.forEach(el=>el.remove());
}
async function foePlay(f,cid,c,p,el){
  if(c.a){
    const hits=c.x||1,dm=foeDmg(f,c.a);
    for(let h=0;h<hits;h++){
      anim(el,'lungeD');if(ART[f.d.s+V18FRAME.atk]){V18P.foe.frame='atk';drawFoe();setTimeout(()=>{if(V18P.foe.frame==='atk'){V18P.foe.frame='';F&&drawFoe()}},260)}await wait(70);
      if(F.trap){pop(p,'¡Trampa!','#3ab0ff');hitFoe(f,F.trap,1);F.trap=0;drawFoe();if(f.hp<=0)break;continue}
      F._took=(F._took||0)+dm;let a=dm,b=0;if(F.block){b=Math.min(F.block,a);F.block-=b;a-=b}vfxSpark(p,a?'impact':'shield');
      run.hp-=a;if(GS()){v18blocked('pl',b,b&&!F.block&&a>0);if(a)pop(p,'-'+a,'#ff5a5a');else v18heroHit(0,1)}else{anim(p.querySelector('.spr'),'hit');pop(p,a?'-'+a:'Bloqueado',a?'#ff5a5a':'#3ab0ff')}sparks(p,a?'#ff3d4a':'#3ab0ff',a?12:8);a?sfx.hurt():sfx.block();
      if(a>=10){anim($('fight'),'shake');flash('#ff3d4a')}
      if(c.drain&&a){f.hp=Math.min(f.max,f.hp+a);pop(el,'+'+a,'#4ee07a')}
      const th=F.thorns+F.thornsT;if(th&&run.hp>0){await wait(50);hitFoe(f,th,1);drawFoe();if(f.hp<=0)break}
      drawPl();if(run.hp<=0)break;if(hits>1)await wait(95);
    }
    f.charge=0;
  }
  if(f.hp>0){
    if(c.b){const amount=enemyBlock(c);f.block+=amount;if(c.keep)f.keep=1;sfx.block();pop(el,'+'+amount,'#3ab0ff')}
    if(c.fu){f.fury+=c.fu;pop(el,'+'+c.fu+' Furia','#ff8c1a');sparks(el,'#ff8c1a',10)}
    if(c.wk){F.weak+=c.wk;pop(p,'Débil','#c45aff');sparks(p,'#c45aff',10)}
    if(c.heal){f.hp=Math.min(f.max,f.hp+c.heal);pop(el,'+'+c.heal,'#4ee07a');sfx.heal()}
    if(c.chg){f.charge=1;pop(el,'¡Carga!','#ff3d4a');sparks(el,'#ff3d4a',10)}
    if(c.psn){F.psn+=c.psn;pop(p,'Veneno '+F.psn,'#7dff4a');sparks(p,'#7dff4a',12);sfx.poison()}
    if(c.brn){F.pburn+=c.brn;pop(p,'Quema '+c.brn,'#ffd93d');sparks(p,'#ff8c1a',12)}
    if(c.sap){F.sap=1;pop(p,'-1 energía','#ffd93d')}
    if(c.thief){F.thief=1;if(rebalanced()){F.draw=shuffle(F.draw);F.disc=shuffle(F.disc);shuffleVisual($('pdraw'));pop(p,'Barajado · −1 carta','#ffd93d')}else pop(p,'Te roba 1 carta','#ffd93d')}
    if(rebalanced()&&run.t>=1&&cid==='fruta'){F.mudPending=1;pop(p,'¡Lodo!','#ffd6a3');shuffleVisual($('hand'),'mud_card')}
    if(c.curse){run.deck.push(mkCard('maldicion'));F.disc.push(mkCard('maldicion'));pop(p,'¡Maldición!','#c45aff');sfx.poison()}
    if(f.weak)f.weak--;
    f.disc.push(cid);
  }
}
async function showEnemyCard(c,f){if(GS()){await v18enemyCard(c,f);$('elast').innerHTML=`Jugó: <b>${c.n}</b>`;return}const ec=$('ecard');ec.innerHTML=ecHTML(c,f,1);ec.className='ecard on';sfx.flip();await wait(290);ec.className='ecard go';await wait(90);ec.className='ecard';$('elast').innerHTML=`Jugó: <b>${c.n}</b>`}
$('endt').onclick=async()=>{
  if(busy||!F||(!F._autoGo&&(F._lock||$('endt').classList.contains('passing'))))return;busy=true;clearTimeout(F._auto);F._ending=true;endtPass(true);
  {const fc=foeForecast(foe());F._ann=fc.dmg;F._annN=fc.n;F._took=0}
  hidePreview();$('skill').disabled=true;if(!tribal())await discardHand();if(F.weak)F.weak--;refresh();$('skill').disabled=true;
  banner('Turno rival','','mini');await wait(160);
  const p=$('pl'),f=foe(),el=$('foe');
  if(!f.keep)f.block=0;f.keep=0;envTick('e');
  if(f.burn){hitFoe(f,f.burn,1);if(!mentorIs('chaman'))f.burn--;drawFoe();await wait(150);if(f.hp<=0){const done=await foeDown();if(done)return winFight();await wait(80);return startTurn()}}
  F.lastExchange='';f.en=foeTurnEnergy(f);F.enemyTurn=true;f.plays=0;let plays=0;
  const plan=foePlan(f);
  for(const cid of plan){
    if(f.hp<=0||run.hp<=0)break;
    const c=EC[cid];f.en-=ecCost(c);plays++;f.plays=plays;foeQ(f).shift();drawFoe();
    await showEnemyCard(c,f);const oldLife=run.hp,oldBlock=F.block;await foePlay(f,cid,c,p,el);drawFoe();drawPl();recordBlow(c,oldLife,oldBlock);
    if(plays>1)pop(el,'¡Combo x'+plays+'!','#ff3d4a');
    await checkPhase(f);await wait(85);
  }
  if(window.__tribuStats)window.__tribuStats.push({k:'turn',type:F.type,ann:F._ann||0,took:F._took||0,plays,annN:F._annN});
  F.enemyTurn=false;f.plays=0;foeDraw(f);
  if(!plays){pop(el,'Junta energía','#ffd93d');await wait(220)}
  drawFoe();drawPl();
  if(run.hp<=0){run.hp=0;drawPl();await wait(310);return loseFight()}
  await checkPhase(f);
  if(f.hp<=0){const done=await foeDown();if(done)return winFight();await wait(150)}
  await wait(90);return startTurn();
};
$('eat').onclick=()=>{if(busy||!F||!S.jerky||run.hp>=run.max)return;const before=combatState();S.jerky--;run.hp=Math.min(run.max,run.hp+12);sfx.heal();reportAction(before,'meat','Carne seca');pop($('pl'),'+'+(run.hp-before[2]),'#4ee07a');sparks($('pl'),'#4ee07a',12);refresh();checkpoint('fight')};
$('piles').addEventListener('click',e=>{if(e.target.closest('#pdisc')&&F&&!busy)return showDeck('Descarte',null,F.disc);if(e.target.closest('#pdraw')&&F&&!busy)showDeck('Lo que queda en tu mazo',null,[...F.draw].sort((a,b)=>a.id<b.id?-1:1))});
$('piles').onkeydown=e=>{if(e.target.id==='pdisc'&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}};
function winFight(){
  if(window.__tribuStats)window.__tribuStats.push({k:'fight',type:F.type,turns:F.turn,won:1,t:run.t,step:run.step,foe:F.foes[0].id,mentor:run.mentor,fast:tribal()&&F.turn<=fastLimit(F.type),remate:!!F.remate});
  clearInterval(window._tick);
  const secs=Math.round((Date.now()-F.t0)/1000),fast=tribal()?F.turn<=fastLimit(F.type):modern()?F.turn<=3:secs<=30,t=TERR[run.t],rem=tribal()&&F.remate?1:0;
  const l={c:0,m:0,p:0,h:0};
  F.foes.forEach(f=>{const d=f.d,mul=d.boss?3:d.el?2:1;
    // V18: el jefe deja su trofeo completo (los tres materiales y 6 huesos), siempre más que cualquier élite.
    if(d.boss&&tribal()){l.c+=(5+R(3))*4;l.m+=(4+R(3))*4;l.p+=(4+R(3))*4;l.h+=6;return}
    if(d.k==='a'){l.c+=(3+R(3))*mul;if(Math.random()<.3||d.el||d.boss)l.h+=d.boss?3:d.el?2:1}else{l.m+=(2+R(3))*mul;l.p+=(2+R(3))*mul;if(d.el||d.boss)l.h+=2}});
  const mult=worldLootMult()*pantryMult()*(fast?(rebalanced()?1.25:1.5):1)*(1+.2*(run.asc||0));RES.forEach(([k])=>l[k]=Math.round(l[k]*mult));
  if(TP('be1'))l.c=Math.round(l.c*1.25);
  const stash=F.type==='el'&&!huntedElite();
  if(stash){l.m+=CACHE;l.p+=CACHE}
  l.h+=rem;
  addLoot(l);const heal=Math.min(run.max-run.hp,(S.lv.choza>=2?6:0)+(iv('ambar')?3+2*iv('ambar'):0)+(TP('su2')?4:0));if(heal)run.hp=Math.min(run.max,run.hp+heal);
  const turns=F.turn, type=F.type;const it=type==='el'?((rebalanced()?Math.random()<.5:modern()||Math.random()<.5)?dropItem(rebalanced()?run.t:Math.min(2,run.t+1)):null):type==='boss'?dropItem(rebalanced()?run.t:2):null;
  vfxSpark($('foe'),'reward');F.hand.forEach(c=>c._el&&c._el.remove());clearTimeout(F._auto);F=null;sfx.win();
  const head=`<div class="rewardEyebrow">CACERÍA · ETAPA ${run.step+1}</div>${themedTitle(type==='boss'?'jefe':'victoria')}<p class="fightStats">${turns} ${turns===1?'turno':'turnos'} · ${Math.floor(secs/60)}:${String(secs%60).padStart(2,'0')}</p><div class="v14p-stage">Etapa ${run.step+1} · ${turns} ${turns===1?'turno':'turnos'} · ${Math.floor(secs/60)}:${String(secs%60).padStart(2,'0')}</div>${fast?'<p class="tag">'+(tribal()?'¡Caza rápida! '+turns+' de '+fastLimit(type)+' turnos · Botín ×1.25':stash?"Botín de pelea ×"+(rebalanced()?"1.25":"1.5"):"¡Caza eficiente! Botín ×"+(rebalanced()?"1.25":"1.5"))+'</p>':''}${rem?'<p class="tag v18remateTag">¡Remate! +1 hueso</p>':''}<div class="lootLabel">BOTÍN RECOGIDO</div><div class="loot earned">${earnedLine(l)}</div>${stash?'<p class="stashNote">Reserva fija · +'+CACHE+' madera y +'+CACHE+' piedra</p>':''}${heal?`<p style="color:#4ee07a">Curas ${heal} de vida</p>`:''}`;
  const after=()=>{if(type==='boss'){const o=ov('<div class="rewardSummary bossSummary">'+head+'<button class="primaryAction" id="ok">Volver con la tribu <span>›</span></button></div>','win rewardFinish');o.onclick=e=>{if(e.target.closest('#ok'))endRun(true)};return}cardChoice(head,'win',nextStep)};
  checkpoint(type==='boss'?'boss':'reward');
  it?itemPop(it,after):after();
}
function loseFight(){if(window.__tribuStats)window.__tribuStats.push({k:'fight',type:F.type,turns:F.turn,won:0,t:run.t,step:run.step,foe:F.foes[0].id,mentor:run.mentor});clearInterval(window._tick);F.hand.forEach(c=>c._el&&c._el.remove());clearTimeout(F._auto);const fall={n:foe().d.n,hp:foe().hp,turn:F.turn};F=null;endRun(false,fall)}

// Gancho de pruebas: los bots (tests/bots.js) leen el estado y juegan cartas sin depender de gestos.
window.__tribu={CARDS,EC,FOES,get S(){return S},get run(){return run},get F(){return F},get busy(){return busy},foe:()=>foe(),costOf:c=>costOf(c),
 play:i=>F&&F.hand[i]&&F.hand[i]._el?playHandCard(F.hand[i]._el):null,forecast:()=>F&&foe()&&typeof foeForecast==='function'?foeForecast(foe()):null,
 startRun:r=>startRun(r),drawMap:()=>{show('map');drawMap()},startFight:(ids,type)=>startFight(ids,type),bossLawText:t=>bossLawText(t),
 outlook:c=>outlook(c),dmgOut:(b,id)=>dmgOut(b,id),attackBase:(c,v)=>attackBase(c,v),cardValues:c=>cardValues(c),attackHits:(c,v)=>attackHits(c,v)};

/* ---------- boot ---------- */
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{layout();if($('village').classList.contains('on'))drawVillage();if(F)land($('fland'),TERR[run.t],'fight');if(run&&$('map').classList.contains('on'))drawMap()},120)});

function showIntroV16(done=()=>{}){
  const box=$('introV16'),vid=$('introVideoV16'),skip=$('introSkipV16'),play=$('introStartV16');
  const params=new URLSearchParams(location.search);
  // V18: la cinemática sale sola solo la primera vez (pesa); después se ve desde Historia o con ?intro=1
  let seen=false;try{seen=localStorage.getItem('tribu_intro_v18')==='1'}catch(e){}
  if(params.get('intro')==='0'||(seen&&params.get('intro')!=='1')||!box||!vid)return done();
  try{localStorage.setItem('tribu_intro_v18','1')}catch(e){}
  let closed=false,watchdog;
  box.hidden=false;vid.muted=muted;music(false);
  function finish(){
    if(closed)return;closed=true;clearTimeout(watchdog);
    vid.pause();box.hidden=true;document.removeEventListener('keydown',escapeIntro);
    document.removeEventListener('visibilitychange',pauseIntro);
    if(!muted)music(true,0);
    done();
  }
  function escapeIntro(e){if(e.key==='Escape'){e.preventDefault();finish()}}
  function pauseIntro(){if(document.hidden)vid.pause();else if(!closed&&play.hidden)begin()}
  function begin(){
    clearTimeout(watchdog);play.hidden=true;
    // V18: si el navegador no deja sonar el video sin un toque (Android, iPhone), arranca en silencio
    vid.play().catch(()=>{if(closed)return;vid.muted=true;return vid.play().catch(()=>{if(!closed)play.hidden=false})});
    watchdog=setTimeout(()=>{if(!closed&&(vid.readyState<2||vid.error))finish()},9000);
  }
  skip.onclick=finish;play.onclick=begin;
  vid.addEventListener('ended',finish,{once:true});vid.addEventListener('error',finish,{once:true});
  document.addEventListener('keydown',escapeIntro);
  document.addEventListener('visibilitychange',pauseIntro);
  begin();
}

function start(d){
  S=Object.assign(fresh(),(d&&d.save)||load()||{});const f=fresh();S.lv=Object.assign(f.lv,S.lv);S.res=Object.assign(f.res,S.res);S.eq=Object.assign(f.eq,S.eq);
  if(!S.items||!S.items.includes('garrote'))S.items=['garrote',...(S.items||[])];S.ilv=S.ilv||{};S.jerky=S.jerky||0;S.asc=S.asc||0;S.ascMax=S.ascMax||0;
  if(!validCheckpoint(S.active))delete S.active;
  muted=!!S.mute;layout();show('title');
  drawTitleRes();const t=$('tland');land(t,TERR[0],'vill');$('thero').innerHTML=frontHTML(Math.max(3,Math.min(8,Math.floor(Math.min(innerWidth,innerHeight)*.42/44))));
  v18TitleMenu();
  // V18: tras la cinemática (o sin ella) sale la Historia la primera vez.
  showIntroV16(()=>{if(!onbOff()&&!onb().story)v18Story()});
}
// ==== V18 tutorial ====
// Introducción (Historia), tutorial de la primera pelea y consejos de primera vez.
// Todo se guarda en S.onb (dentro de tribu_fuego_v1): story, combat, tip_tree, tip_eq, tip_mat, tip_skill, tip_map.
// Se apaga con ?tuto=0, en los bots (window.__tribuStats) y bajo automatización (navigator.webdriver) salvo ?tuto=1.
const V18Q=new URLSearchParams(location.search);
function onbOff(){const q=V18Q.get('tuto');return q==='0'||(!!navigator.webdriver&&q!=='1')||!!window.__tribuStats}
function onb(){if(!S.onb||typeof S.onb!=='object')S.onb={};return S.onb}
function onbMark(k){onb()[k]=1;save()}
const coarse=()=>!!window.matchMedia?.('(pointer:coarse)').matches;
// Texto de cómo se juega una carta. Si cambia el gesto (clic o toque-toque), se cambia solo aquí.
const TUTO_PLAY={touch:'Arrástrala hacia arriba para jugarla.',mouse:'Arrástrala hacia arriba para jugarla.'};
const playHint=()=>coarse()?TUTO_PLAY.touch:TUTO_PLAY.mouse;
const words=(txt,step,start=0)=>txt.split(' ').map((w,i)=>'<span class="v18w" style="--d:'+(start+i*step)+'ms">'+w+'</span>').join(' ');

/* ---- Historia: 4 viñetas con el arte del juego ---- */
// V19: la última tribu que comparte el Fuego Común. El arte sale de V19ART (hist1..hist4) para cambiarlo cuando llegue el nuevo.
const STORY=[
 {art:V19ART.hist1.now,t:'Las bestias aprendieron',s:'Los lobos cazan con plan. Los mamuts entierran a sus viejos. Cada especie quiere la tierra para ella sola.',pace:95,kb:'a'},
 {art:V19ART.hist2.now,t:'Hubo otras tribus',s:'Tenían fuego, como la tuya. De unas quedan pinturas en las cuevas. De otras, ni el nombre.',pace:105,kb:'b'},
 {bosses:1,t:'Tres pueblos, tres leyes',s:'El Clan Colmillo apagó su fuego por la manada. El Pueblo del Mamut quiere que te vayas. El Culto de la Brasa quiere el fuego solo para él.',pace:80,kb:'c'},
 {art:V19ART.hist4.now,t:'El Fuego Común',s:'Tu tribu es la última que lo comparte. Las que lo guardaron para sí se apagaron. Caza, vuelve con botín y vence a los tres jefes.',pace:85,kb:'d'}
];
function v18Story(done=()=>{}){
 if($('v18story'))return;
 const box=document.createElement('div');box.id='v18story';box.setAttribute('role','dialog');box.setAttribute('aria-label','Historia');
 const bossArt=()=>'<div class="v18bosses">'+[['jefe','Clan Colmillo','b'],['mamut','Pueblo del Mamut','t'],['guerreroF','Culto de la Brasa','v']].map(([id,n,k],i)=>'<figure class="v18boss '+k+'" style="--i:'+i+'"><img src="'+SRC(id)+'" alt=""><figcaption>'+n+'</figcaption></figure>').join('')+'</div>';
 box.innerHTML='<div class="v18storyBg"></div>'+STORY.map((p,i)=>'<section class="v18panel kb'+p.kb+'" data-i="'+i+'"><div class="v18art">'+(p.bosses?bossArt():'<img src="'+SRC(p.art)+'" alt="">')+'</div><div class="v18copy"><h2>'+words(p.t,60)+'</h2><p>'+words(p.s,p.pace,p.t.split(' ').length*60+260)+'</p></div></section>').join('')+
  '<div class="v18storyDots">'+STORY.map(()=>'<i></i>').join('')+'</div><button type="button" class="v18storySkip">Saltar</button><button type="button" class="big v18storyGo">¡A cazar!</button><span class="v18storyTap" aria-hidden="true">Toca para seguir</span>';
 document.body.append(box);
 let i=-1,timer=0,closed=false;
 const panels=[...box.querySelectorAll('.v18panel')],dots=[...box.querySelectorAll('.v18storyDots i')];
 const typingTime=k=>{const ws=panels[k].querySelectorAll('.v18w');return reduced()?0:parseFloat(ws[ws.length-1].style.getPropertyValue('--d'))+380};
 function close(){if(closed)return;closed=true;clearTimeout(timer);onbMark('story');box.classList.add('out');setTimeout(()=>box.remove(),reduced()?0:420);document.removeEventListener('keydown',key);done()}
 function go(k){
  clearTimeout(timer);if(k>=panels.length)return close();
  i=k;panels.forEach((p,j)=>{p.classList.toggle('on',j===k);p.classList.toggle('past',j<k);p.classList.remove('typed')});
  dots.forEach((d,j)=>d.classList.toggle('on',j<=k));
  const bg=STORY[k].art?SRC(STORY[k].art):SRC('bg_volcan_vertical_nuevo');box.querySelector('.v18storyBg').style.backgroundImage='url('+bg+')';
  box.classList.toggle('last',k===panels.length-1);box.classList.remove('typed');
  const t=typingTime(k);
  timer=setTimeout(()=>{typed();if(k<panels.length-1)timer=setTimeout(()=>go(k+1),1500+panels[k].querySelectorAll('p .v18w').length*170)},t);
 }
 function typed(){panels[i]?.classList.add('typed');box.classList.add('typed')}
 function tap(){if(!box.classList.contains('typed')){typed();clearTimeout(timer);if(i<panels.length-1)timer=setTimeout(()=>go(i+1),2600);return}go(i+1)}
 function key(e){if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='Enter'||e.key===' '||e.key==='ArrowRight'){e.preventDefault();tap()}}
 box.onclick=e=>{if(e.target.closest('.v18storySkip')||e.target.closest('.v18storyGo'))return close();tap()};
 document.addEventListener('keydown',key);
 requestAnimationFrame(()=>go(0));
}
// Botón "Historia" en el menú de inicio y en Ajustes de la aldea.
function v18TitleMenu(){
 const nav=document.querySelector('#title .tmenu');
 if(nav&&!nav.querySelector('[data-v18="story"]')){const b=document.createElement('button');b.className='mb';b.type='button';b.dataset.v18='story';b.textContent='Historia';
  b.addEventListener('click',e=>{e.stopPropagation();ac();v18Story()});nav.querySelector('[data-m="reset"]')?.before(b)}
}
$('settings').addEventListener('click',()=>setTimeout(()=>{const g=document.querySelector('#ov.on #uxGuide');if(!g||$('v18storyBtn'))return;
 const b=document.createElement('button');b.className='btn';b.id='v18storyBtn';b.textContent='Historia';g.after(b);b.addEventListener('click',e=>{e.stopPropagation();closeOv();v18Story()})},0));

/* ---- Marcas del tutorial: anillo sobre el elemento real y una línea de texto al lado ---- */
const CO={el:null,ring:null,ring2:null,line:null,target:null,target2:null,dim:false,raf:0};
function coachRoot(){
 if(CO.el)return CO.el;
 const r=document.createElement('div');r.id='v18coach';r.setAttribute('aria-live','polite');
 r.innerHTML='<div class="v18ring"></div><div class="v18ring two"></div><div class="v18line"><b></b><p></p><div class="v18coachBtns"><button type="button" class="btn cy v18next">Entendido</button><button type="button" class="v18skip">Saltar tutorial</button></div></div>';
 document.body.append(r);CO.el=r;CO.ring=r.children[0];CO.ring2=r.children[1];CO.line=r.children[2];
 return r;
}
// o: {el, el2, t, s, next (botón Entendido), dim, skip, onNext, onSkip, z}
function coach(o){
 const r=coachRoot();CO.target=o.el||null;CO.target2=o.el2||null;CO.dim=!!o.dim;CO.avoid=o.avoid||[];CO.soft=o.soft||[];
 // Una carta de la mano se marca con su propio brillo: un anillo encima abarcaría también a las vecinas del abanico.
 document.querySelectorAll('#hand .v18pick').forEach(c=>c!==CO.target&&c.classList.remove('v18pick'));
 const isCard=CO.target instanceof Element&&CO.target.matches('#hand .card');if(isCard)CO.target.classList.add('v18pick');r.classList.toggle('cardpick',isCard);
 r.className='on'+(o.dim?' dim':'')+(o.next?' ask':'')+(o.cls?' '+o.cls:'')+(CO.target?'':' free');
 const key=o.t+'|'+o.s;
 if(CO.key!==key){CO.key=key;CO.line.querySelector('b').innerHTML=o.t;CO.line.querySelector('p').innerHTML=o.s||'';r.classList.remove('enter');void r.offsetWidth;r.classList.add('enter')}
 const nb=CO.line.querySelector('.v18next'),sk=CO.line.querySelector('.v18skip');
 nb.hidden=!o.next;nb.textContent=o.nextText||'Entendido';sk.hidden=!o.onSkip;
 nb.onclick=e=>{e.stopPropagation();o.onNext&&o.onNext()};sk.onclick=e=>{e.stopPropagation();o.onSkip&&o.onSkip()};
 if(!CO.raf)coachLoop();
}
function coachHide(){document.querySelectorAll('#hand .v18pick').forEach(c=>c.classList.remove('v18pick'));if(!CO.el)return;CO.el.className='';CO.key='';CO.target=CO.target2=null;cancelAnimationFrame(CO.raf);CO.raf=0}
function placeRing(ring,el,pad){
 if(!el||!el.isConnected){ring.style.display='none';return null}
 const b=el.getBoundingClientRect();if(!b.width||!b.height){ring.style.display='none';return null}
 ring.style.display='';const x=b.left-pad,y=b.top-pad,w=b.width+pad*2,h=b.height+pad*2;
 ring.style.transform='translate('+x+'px,'+y+'px)';ring.style.width=w+'px';ring.style.height=h+'px';
 return {x,y,w,h};
}
function coachLoop(){
 CO.raf=requestAnimationFrame(coachLoop);
 if(!CO.el||!CO.el.classList.contains('on'))return;
 const W=innerWidth,H=innerHeight,a=placeRing(CO.ring,CO.target,6),a2=placeRing(CO.ring2,CO.target2,4);CO.el.classList.toggle('free',!a);
 const ln=CO.line,lw=Math.min(H<520?300:380,W-24);ln.style.width=lw+'px';const lh=ln.offsetHeight;
 // Obstáculos: el elemento señalado y la carta ampliada (vista previa), para no tapar lo que se explica.
 const pk=$('peek'),obs=[a,a2].filter(Boolean);
 for(const el of CO.avoid||[]){if(!el||!el.isConnected||el===CO.target||CO.target&&(CO.target instanceof Node&&el.contains(CO.target)||CO.target.contains(el)))continue;const r=el.getBoundingClientRect();if(r.width&&r.height)obs.push({x:r.left,y:r.top,w:r.width,h:r.height})}
 if(pk&&pk.classList.contains('on')){const r=pk.getBoundingClientRect();if(r.width)obs.push({x:r.left,y:r.top,w:r.width,h:r.height})}
 const soft=[];for(const el of CO.soft||[]){const r=el&&el.isConnected&&el.getBoundingClientRect();if(r&&r.width)soft.push({x:r.left,y:r.top,w:r.width,h:r.height})}
 const over=(L,x,y)=>L.some(o=>x<o.x+o.w+6&&x+lw>o.x-6&&y<o.y+o.h+6&&y+lh>o.y-6),hit=(x,y)=>over(obs,x,y);
 const fits=(x,y)=>x>=6&&y>=6&&x+lw<=W-6&&y+lh<=H-6;
 const cands=[];
 if(a){const cx=Math.max(10,Math.min(W-lw-10,a.x+a.w/2-lw/2));
  cands.push(['below',cx,a.y+a.h+16],['above',cx,a.y-16-lh]);
  const ry=Math.max(8,Math.min(H-lh-8,a.y+a.h/2-lh/2));cands.push(['right',a.x+a.w+16,ry],['left',a.x-16-lw,ry]);}
 // Si no cabe junto al elemento, la franja libre más cercana a él.
 const mx=a?Math.max(10,Math.min(W-lw-10,a.x+a.w/2-lw/2)):(W-lw)/2,ty=a?a.y+a.h/2:H*.36,mids=[];
 for(let y=8;y+lh<=H-8;y+=10)mids.push(y);mids.sort((p,q)=>Math.abs(p+lh/2-ty)-Math.abs(q+lh/2-ty));
 for(const y of mids){cands.push(['mid',mx,y]);if(mx!==(W-lw)/2)cands.push(['mid',(W-lw)/2,y])}
 // Primero sin tapar textos ni a los luchadores; si no cabe, sin tapar textos.
 let c=cands.find(([,x,y])=>fits(x,y)&&!hit(x,y)&&!over(soft,x,y))||cands.find(([,x,y])=>fits(x,y)&&!hit(x,y));
 // Sin hueco libre (p. ej. mientras se ve una carta ampliada en el celular): queda solo la marca y la línea espera.
 const wait=!c&&!!(pk&&pk.classList.contains('on'));ln.classList.toggle('v18wait',wait);if(!c)c=cands.find(([,x,y])=>fits(x,y))||['mid',mx,H*.3-lh/2];
 const [side,x,y]=c;
 if(a)ln.style.setProperty('--ax',Math.max(18,Math.min(lw-18,a.x+a.w/2-x))+'px');
 ln.dataset.side=side;ln.style.transform='translate('+Math.round(x)+'px,'+Math.round(Math.max(6,Math.min(H-lh-6,y)))+'px)';
}
addEventListener('resize',()=>{if(CO.el&&CO.el.classList.contains('on')&&!CO.raf)coachLoop()});

/* ---- Tutorial de la primera pelea ---- */
const TU={i:0,base:null,turnAt:0,turn:0,started:false};
const hasCard=k=>F.hand.find(c=>c._el&&costOf(c)<=F.energy&&k(c));
const cardEl=c=>c&&c._el;
const intentEl=()=>document.querySelector('#foe .v18plan')||document.querySelector('#foe .tel')||$('foe');
// El anillo de la intención abarca los reversos y el total (el total cuelga fuera de la caja de .v18plan).
const intentBox=()=>({get isConnected(){return !!intentEl()},contains:n=>!!intentEl()?.contains(n),getBoundingClientRect(){
 const a=intentEl(),r=a.getBoundingClientRect(),kids=[...document.querySelectorAll('#foe .v18sum>span')];if(!kids.length)return r;
 const q=kids.map(k=>k.getBoundingClientRect()).reduce((u,k)=>({left:Math.min(u.left,k.left),top:Math.min(u.top,k.top),right:Math.max(u.right,k.right),bottom:Math.max(u.bottom,k.bottom)}));
 const l=Math.min(r.left,q.left),t=Math.min(r.top,q.top),R=Math.max(r.right,q.right),B=Math.max(r.bottom,q.bottom);return {left:l,top:t,width:R-l,height:B-t,right:R,bottom:B}}});
const icoTxt=(n)=>'<span class="v18ico">'+ico(n,1.1)+'</span>';
const TSTEPS=[
 {id:'vida',info:1,dim:1,el:()=>$('plinfo'),t:()=>'Tu vida: '+run.hp+'/'+run.max,s:()=>'Si llega a 0, pierdes la cacería. El Bloqueo '+icoTxt('escudo')+' sale a su lado y frena el daño de este turno.'},
 {id:'rival',info:1,dim:1,el:intentBox,t:()=>'Lo que hará el rival',s:()=>{const fc=foeForecast(foe());return 'Antes de su turno ves el total: '+icoTxt('claw')+' daño, '+icoTxt('escudo')+' Bloqueo y cuántas cartas trae. Ahora: '+(fc.n?(fc.dmg?fc.dmg+' de daño':'sin daño')+(fc.blk?', '+fc.blk+' de Bloqueo':'')+' en '+fc.n+(fc.n===1?' carta':' cartas'):'junta energía')+'.'}},
 {id:'energia',info:1,dim:1,el:()=>$('energy'),el2:()=>cardEl(hasCard(()=>1))?.querySelector('.co'),t:()=>'Tienes '+F.energy+' de energía',s:()=>'Cada carta gasta lo que marca su número de arriba. Lo que no gastes se pierde al terminar el turno.'},
 {id:'jugar',el:()=>cardEl(hasCard(c=>CARDS[c.id].t==='atk')||hasCard(()=>1)),t:()=>hasCard(c=>CARDS[c.id].t==='atk')?'Juega un ataque':'Juega una carta',s:playHint,skipIf:()=>!hasCard(()=>1)},
 {id:'otro',el:()=>cardEl(F.lastT==='atk'?(hasCard(c=>CARDS[c.id].t==='def')||hasCard(c=>cardKind(c)!=='atk'&&cardKind(c)!=='cur')):hasCard(c=>CARDS[c.id].t==='atk')),
  t:()=>F.lastT==='atk'?'Ahora defiéndete':'Ahora ataca',
  s:()=>{const fc=foeForecast(foe());return (F.lastT==='atk'?'Una defensa te da Bloqueo'+(fc.dmg?' contra los '+fc.dmg+' de daño que viene':'')+'. ':'')+'Cambiar de tipo de carta sube tu Racha.'},
  skipIf:()=>!(F.lastT==='atk'?(hasCard(c=>CARDS[c.id].t==='def')||hasCard(c=>cardKind(c)!=='atk'&&cardKind(c)!=='cur')):hasCard(c=>CARDS[c.id].t==='atk'))},
 {id:'racha',info:1,dim:1,el:()=>$('racha').classList.contains('on')?$('racha'):null,t:()=>F.racha>0?'¡Racha +'+Math.min(3,F.racha)+'!':'La Racha',s:()=>'Sube 1 cada vez que juegas una carta de otro tipo que la anterior (ataque, defensa, habilidad). Suma daño a tus golpes de este turno, hasta +3.'},
 {id:'fin',el:()=>$('endt'),t:()=>'Termina tu turno',s:()=>'Toca Fin de turno. El rival juega lo que anunció. Las cartas que no jugaste se quedan en tu mano.'},
 {id:'listo',info:1,dim:1,el:()=>null,next:'¡A cazar!',t:()=>'¡Así se pelea!',s:()=>'Cada turno: mira lo que trae el rival, gasta tu energía y alterna ataque y defensa.'}
];
function tutoDone(){TU.started=false;onbMark('combat');coachHide()}
function tutoTick(){
 if(!F||!run||!$('fight').classList.contains('on')){if(CO.el?.classList.contains('tuto'))coachHide();return}
 TU.started=true;if(F.turn!==TU.turn){TU.turn=F.turn;TU.turnAt=performance.now();TU.base=0}
 if(foe()?.hp<=0)return coachHide();
 const st=TSTEPS[TU.i];if(!st)return tutoDone();
 // Si el rival juega (fin de turno automático o el jugador terminó), ocultar y seguir después.
 if(F.enemyTurn){if(st.id==='fin'){TU.i++;}coachHide();return}
 const calm=!busy&&performance.now()-TU.turnAt>1250&&!$('ov').classList.contains('on')&&!(gesture&&gesture.drag);
 // El jugador ya jugó cartas durante los pasos informativos: avanzar sin repetir.
 if(TU.i<3&&F.played>0){TU.i=4;TU.base=F.played}
 if(st.id==='jugar'||st.id==='otro'){
  if(TU.base==null)TU.base=F.played;
  if(F.played>TU.base){TU.i++;TU.base=F.played;return coachHide()}
 }
 if(!calm)return coachHide();
 if(st.skipIf&&st.skipIf()){TU.i++;TU.base=F.played;return}
 if(st.id==='listo'&&F.turn<2)return coachHide();
 const next=st.info?()=>{if(TSTEPS[TU.i]!==st)return;TU.i++;TU.base=F.played;coachHide();if(TU.i>=TSTEPS.length)tutoDone()}:null;
 const avoid=['plinfo','foeinfo','energy','endt','hand','env','v15rule','feedback','elast'].map(id=>$(id)).concat([document.querySelector('#bot .ctl'),intentEl(),document.querySelector('#foe .v18sum'),$('racha').classList.contains('on')?$('racha'):null]);
 coach({el:st.el(),el2:st.el2&&st.el2(),avoid,soft:[document.querySelector('#foe .spr'),document.querySelector('#pl .hero')],t:st.t(),s:st.s(),dim:st.dim,next:!!next,nextText:st.next,onNext:next,onSkip:st.id==='listo'?null:tutoDone,cls:'tuto'+(st.info?'':' act')});
 CO.el.onclick=next?e=>{if(!e.target.closest('button'))next()}:null;
}
/* ---- Consejos de una línea la primera vez ---- */
const TIPS={
 tree:['Árbol de la tribu','Mejoras permanentes para todas tus cacerías. Se pagan con lo que traes; los huesos son la clave.'],
 hab:['Habilidades','Equipa una y úsala una vez por pelea, sin gastar energía.'],
 eq:['Equipo','Lo que llevas puesto te da vida, Bloqueo y más daño en todas las peleas.'],
 mat:['Tapete','Cambia el material de la mesa de cartas. Es solo de adorno.'],
 skill:['Tu habilidad','Úsala una vez por pelea, gratis: '],
 map:['Tu camino','Arrastra el mapa para ver lo que viene. Toca un destino para viajar.']
};
function v18Tip(k,o={}){
 if(onbOff()||onb()['tip_'+k]||CO.el?.classList.contains('tuto'))return false;
 onbMark('tip_'+k);const [t,s]=TIPS[k];
 const end=()=>{clearTimeout(CO.tipT);document.removeEventListener('pointerdown',end,true);if(CO.el)CO.el.onclick=null;coachHide()};
 coach({el:o.el||null,t,s:s+(o.add||''),dim:!o.light,next:!o.light,onNext:end,cls:'tip'+(o.light?' light':'')});
 clearTimeout(CO.tipT);CO.tipT=setTimeout(end,o.light?5200:9000);
 if(o.light)setTimeout(()=>document.addEventListener('pointerdown',end,true),300);else CO.el.onclick=end;
 return true;
}
function v18Watch(){
 if(onbOff()||!S)return;
 if(F&&run&&!onb().combat)tutoTick();
 else if(F&&run&&!busy&&!F.enemyTurn&&$('fight').classList.contains('on')&&!$('ov').classList.contains('on')){
  const sk=$('skill');if(skillReady()&&sk.offsetParent&&!onb().tip_skill)v18Tip('skill',{el:sk,add:skillText(S.skEq,S.sk[S.skEq])+'.'});
 }
 // La pelea terminó a mitad del tutorial: ya jugó, no se repite.
 if(!F&&TU.started){if(TU.i>=3)tutoDone();else{TU.started=false;coachHide()}}
 const ovr=$('ov');
 if(!F&&run&&$('map').classList.contains('on')&&!ovr.classList.contains('on')&&MP.maxY>2&&!CO.el?.classList.contains('on'))v18Tip('map',{light:1});
 // Consejos de pantallas abiertas por cualquier botón.
 if(ovr.classList.contains('on')&&!CO.el?.classList.contains('on')){
  if(ovr.classList.contains('v13-tree'))v18Tip(ovr.querySelector('.tree.hab')?'hab':'tree');
  else if(ovr.classList.contains('v13-mats'))v18Tip('mat');
  else if(ovr.classList.contains('v13-equipment'))v18Tip('eq');
 }
}
setInterval(v18Watch,160);

// Vista móvil. Comparte la mano y el evento de juego con el abanico.
const browseHand=document.createElement('button');
browseHand.id='viewHand';browseHand.type='button';
browseHand.setAttribute('aria-label','Examinar la mano y elegir carta');
browseHand.innerHTML=ico('eye',1.5)+'<span>Mano</span>';
$('skill').before(browseHand);
function readHand(index=0){
  if(!F||busy||!F.hand.length||gesture)return;
  clearTimeout(F._auto);hidePreview();
  const n=F.hand.length,i=(index+n)%n,c=F.hand[i],cost=costOf(c),ok=cost<=F.energy;
  const o=ov('<div class="reader">'+
    '<div class="spread"><button class="pass" id="beforeCard" aria-label="Carta anterior" '+(n<2?'disabled':'')+'>‹</button>'+
    '<div class="heldCard">'+cardHTML(c,2)+'</div>'+
    '<button class="pass" id="afterCard" aria-label="Carta siguiente" '+(n<2?'disabled':'')+'>›</button></div>'+
    '<div class="reading"><h2>Tu mano · '+(i+1)+' de '+n+'</h2>'+
    '<div class="steps">'+F.hand.map((x,j)=>'<i class="'+(i===j?'current':costOf(x)>F.energy?'depleted':'')+'"></i>').join('')+'</div>'+
    '<div class="summary">'+ico('energia',1.5)+' '+F.energy+' → '+(ok?F.energy-cost:F.energy)+' '+ico('heart',1.4)+' Rival '+foe().hp+'</div>'+
    '<div role="status" class="prediction">'+outlook(c)+'</div>'+
    '<button id="playSelected" class="big" '+(ok?'':'disabled')+'>'+(ok?'Jugar · '+cost+' de energía':'Sin energía')+'</button>'+
    (tribal()?'<button class="btn v15discard" id="v15discard" '+(F.volDiscard?'disabled':'')+'>'+(F.volDiscard?'Descarte usado':'Descartar 1 · sin gastar')+'</button><small class="v15retainHint">Las demás cartas se conservan</small>':'')+
    '<button class="btn" id="returnHand">Volver a la pelea</button></div></div>','handView');
  o.setAttribute('aria-label','Examinar tu mano');
  function close(){o.onkeydown=null;closeOv();checkAuto()}
  function prev(){readHand(i-1)}
  function next(){readHand(i+1)}
  o.onclick=e=>{
    const id=e.target.closest('button')?.id;
    if(id==='returnHand')return close();
    if(id==='v15discard'&&tribal()&&!F.volDiscard){e.target.closest('button').id='v15confirmDiscard';e.target.closest('button').textContent='Confirmar descarte';return;}
    if(id==='v15confirmDiscard'&&tribal()&&!F.volDiscard&&!busy&&F.hand[i]===c){F.volDiscard=true;F.hand.splice(i,1);c._el.remove();c._el=null;F.disc.push(c);sfx.card();close();layHand();refresh();checkpoint('fight');checkAuto();return;}
    if(id==='beforeCard')return prev();
    if(id==='afterCard')return next();
    if(id==='playSelected'&&!busy&&F?.hand[i]===c&&costOf(c)<=F.energy){
      close();playHandCard(c._el);
    }
  };
  o.onkeydown=e=>{
    if(e.key==='Escape')close();
    if(e.key==='ArrowLeft')prev();
    if(e.key==='ArrowRight')next();
  };
  let from;
  const area=o.querySelector('.heldCard');
  area.onpointerdown=e=>{if(e.isPrimary){from=[e.clientX,e.clientY];area.setPointerCapture(e.pointerId)}};
  area.onpointercancel=()=>from=null;
  area.onpointerup=e=>{
    if(!from||!e.isPrimary)return;
    const dx=e.clientX-from[0],dy=e.clientY-from[1];from=null;
    if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)*1.35&&n>1)dx<0?next():prev();
  };
}
browseHand.onclick=()=>readHand();$('v15rule').onclick=v15RuleDialog;
if(window.matchMedia?.('(max-width:1079px),(pointer:coarse)').matches){
  const warmHand=()=>{
    for(const k of new Set(START)){
      const im=new Image();im.fetchPriority='low';im.src=SRC('k_'+k);
    }
  };
  $('go').addEventListener('click',warmHand,{once:true});
  $('title').addEventListener('click',e=>{
    if(e.target.closest('[data-m="play"]'))warmHand();
  });
}
const pathsGuide=document.createElement('button');
pathsGuide.id='pathsGuide';pathsGuide.type='button';pathsGuide.textContent='Rutas';
$('mdeck').after(pathsGuide);
pathsGuide.onclick=()=>{
  const labels={fight:'Vence y elige una carta.',el:'El primer élite deja una reserva de materiales. En nuevas cacerías, carta rara y equipo si quedan piezas por descubrir.',camp:'Cura vida, mejora o quita una carta.',treasure:'Recursos y carta sin luchar.',cave:'Una decisión con riesgo y recompensa.',boss:'Véncelo para completar la cacería.'};
  const o=ov('<div class="pan guide routesHelp"><h2>Elige tu camino</h2><p>Elige un nodo dorado. El verde marca tu recorrido.</p>'+pathOptions()+(run.asc?'<p class="moonCall">'+moonHint()+'</p>':'')+trailGoal(true)+'<details><summary>Leyenda</summary>'+
    Object.entries(NODE).map(([k,[ic,n]])=>'<div>'+ico(ic,1.7)+'<p><b>'+n+'</b> · '+labels[k]+'</p></div>').join('')+
    '</details><button class="btn cy" id="backMap">Volver al mapa</button></div>');
  o.onclick=e=>{if(e.target.id==='backMap')closeOv()};
};



// Ayuda breve ligada a la decisión actual.
function routeInfo(n){
  if(n.type==='boss'&&tribal())return bossRule().n+' · '+bossRule().d;
  if(!['el','fight'].includes(n.type))return '';
  const hp=n.foes.reduce((sum,id)=>sum+foeMaxHP(FOES[id],false),0);
  return hp+' ♥ · '+(n.type==='el'?eliteHint():FOES[n.foes[0]].k==='a'?'Carne':'Materiales');
}
function threat(n){
  if(!n.foes||n.type==='boss')return '';
  const deck=n.foes.flatMap(id=>FOES[id].d.map(cid=>EC[cid]));
  const traits=[['psn','Veneno'],['curse','Maldición'],['thief','Robo y barajado'],['sap','Robo de energía'],['drain','Drenaje'],['brn','Quema'],['chg','Carga'],['heal','Curación'],['x','Golpes múltiples'],['fu','Furia'],['keep','Bloqueo duradero'],['b','Bloqueo']];
  const tags=traits.filter(([key])=>deck.some(c=>c[key])).map(([,name])=>name);
  if(n.foes.length>1)tags.unshift('Enemigos en fila');
  return '<br><span class="foeTag">'+(tags.slice(0,2).join(' · ')||'Ataque directo')+'</span>';
}
function pathOptions(){
  return run.map[run.step].map((n,i)=>{
    if(!reachable(run.step,i))return '';
    const reward={fight:routeInfo(n),el:routeInfo(n),camp:run.hp===run.max?'Mejora o quita una carta':'Cura '+Math.min(run.max-run.hp,Math.round(run.max*.3))+' o modifica tu mazo',treasure:'Recursos y carta sin luchar',cave:'Decide en la cueva',boss:bossHint()};
    const leads=n.next.map(k=>NODE[run.map[run.step+1][k].type][1]).join(' / ');
    return '<div>'+ico(NODE[n.type][0],1.8)+'<p><b>'+(n.foes?foeNames(n.foes):NODE[n.type][1])+'</b> · '+reward[n.type]+threat(n)+(leads?'<br>Después · '+leads:'')+'</p></div>';
  }).join('');
}
function intention(){
  const f=foe();if(!f)return '';const fc=foeForecast(f);
  if(!fc.n)return 'El rival junta energía';
  const parts=[];if(fc.dmg)parts.push('Daño '+fc.dmg);if(fc.blk)parts.push('Bloqueo '+fc.blk);
  return (parts.join(' · ')||'Prepara un truco')+' · '+fc.n+(fc.n===1?' carta':' cartas');
}
function advise(){
  if(!F||F.enemyTurn||foe().hp<=0)return;
  const f=foe(),env=ENV[F.env],number=run.map.slice(0,run.step).filter((row,s)=>row[run.path[s]]?.foes).length+1;
  const lesson=S.runs===1&&number<=3;
  let title=intention(),hint='Toca para ver efectos';
  if(F.blinded&&rebalanced()){title='Mano cubierta de lodo';hint='Solo ves el coste · se limpia al próximo turno'}
  else if(f.d.boss&&F.turn===1&&F.played===0&&f.block&&run.asc){title='Coraza · '+f.block;hint='Bloquea este turno'}
  else if(F.psn){title='Veneno '+F.psn;hint='Hierbas lo elimina'}
  else if(F.pburn){title='Quema '+F.pburn;hint='Atraviesa tu bloqueo'}
  else if(f.hp>0&&f.burn>=f.hp){title='Quema letal';hint='Cae al pasar turno'}
  else if(F.weak){title='Debilidad';hint='Tus golpes pierden 25 %'}
  else if(F.racha&&F.energy&&F.hand.some(c=>CARDS[c.id].t==='atk'&&costOf(c)<=F.energy)){title='Racha +'+(modern()?Math.min(3,F.racha):F.racha);hint='Por golpe este turno'}
  else if(lesson&&number===1&&F.turn===1&&!F.played){title='Tienes '+F.energy+' de energía';hint=window.matchMedia?.('(pointer:coarse)').matches?'Toca para leer · Arrastra para jugar':'Pasa el cursor · Arrastra para jugar'}
  else if(lesson&&number===2&&F.turn===1&&!F.played){hint=foeForecast(f).dmg?'El Bloqueo frena el daño':'Mira lo que trae el rival'}
  else if(lesson&&number===3&&F.turn===1&&!F.played){title='Arma una racha';hint='Alterna ataque y defensa'}
  else if(F.block){hint=F.block+' de bloqueo listo'}
  else if(f.block){hint='Bloqueo rival · '+f.block}
  else if(env){hint=env.n}
  const ws=weatherSoon();if(ws&&!(F.blinded&&rebalanced()))hint=ws.n+' el próximo turno';
  if(F.free&&!(F.blinded&&rebalanced()))hint='Próxima carta: gratis';
  const panel=$('env');
  panel.innerHTML='<b>'+title+'</b><span>'+hint+'</span>';
  panel.style.display='';panel.setAttribute('aria-label',title+'. '+hint+'. Ver estado del combate');
}
function showTactics(){
  if(!F||busy||$('ov').classList.contains('on'))return;
  clearTimeout(F._auto);hidePreview();
  const f=foe(),env=ENV[F.env],em=foeTurnEnergy(f),law=bossActive();
  const row=(ic,title,txt)=>'<div>'+ico(ic,1.7)+'<p><b>'+title+'</b> · '+txt+'</p></div>';
  const o=ov('<div class="pan guide tactics"><h2>Turno '+F.turn+'</h2>'+
    row('energia',F.energy+' de energía','Cada carta indica su coste. La energía sobrante se pierde al pasar.')+
    row('eye',intention(),'Tendrá '+em+' de energía y juega hasta 3 cartas. El número rojo ya suma su Furia y su Carga.')+
    (law?row(law.ic,law.n,law.d):'')+
    (f.d.boss&&f.phase===1?row('jefe','Segunda fase',bossHint()):'')+
    row('escudo','Bloqueo','Tú '+F.block+' · Rival '+f.block+'. Se pierde al empezar el turno salvo si se conserva.')+
    row('racha','Racha +'+(modern()?Math.min(3,F.racha):F.racha),tribal()?'Sube 1 cada vez que juegas una carta de otro tipo que la anterior (ataque, defensa, habilidad). Suma a tus golpes de este turno. Máximo 3.':'Cada carta suma 1 a los golpes siguientes de este turno. Máximo 3 en las nuevas cacerías.')+
    (f.burn||F.pburn?row('quema','Quema','Tú '+F.pburn+' · Rival '+f.burn+'. Ignora el Bloqueo'+(mentorIs('chaman')?'. La del rival no baja (Chamán).':' y baja en uno por turno.')):'')+
    (F.tired||!F.draw.length?row('cansado','Cansancio','La próxima vez que barajes perderás hasta '+(F.tired+1)+' de vida. Siempre te queda al menos 1.'):'')+
    (F.psn?row('veneno','Veneno '+F.psn,'Hierbas lo limpia. El ámbar reduce el daño.'):'')+
    (F.weak||f.weak?row('debil','Debilidad','Tú '+F.weak+' · Rival '+f.weak+'. Reduce el daño de los ataques un 25 %.'):'')+
    (F.fury||f.fury?row('furia','Furia','Tú +'+F.fury+' · Rival +'+f.fury+'. Se suma a cada golpe hasta acabar la pelea.'):'')+
    (F.thorns+F.thornsT?row('espinas','Espinas',F.thorns+F.thornsT+' de daño de vuelta por golpe.'):'')+
    (env?row('wind',env.n,env.d+'.'):'')+
    '<p id="lastExchange"></p><button class="btn cy" id="backTactics">Volver a la pelea</button></div>');
  $('lastExchange').textContent=F.lastExchange||'';
  o.onclick=e=>{if(e.target.id==='backTactics'){closeOv();checkAuto()}};
}
$('env').setAttribute('role','button');$('env').tabIndex=0;$('env').onclick=showTactics;
$('env').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();showTactics()}};
function recordBlow(c,oldLife,oldBlock){
  const loss=oldLife-Math.max(0,run.hp),saved=oldBlock-F.block;
  if(rebalanced()&&(loss>0||saved>0))damageBadge($('pl'),Math.max(0,loss),Math.max(0,saved));
  const parts=[];
  if(saved>0)parts.push(saved+' bloqueado');
  if(loss>0)parts.push('−'+loss+' vida');
  if(c.psn&&foe().hp>0)parts.push('Veneno '+F.psn);
  if(c.brn&&foe().hp>0)parts.push('Quema '+F.pburn);
  if(c.wk)parts.push('Débil '+F.weak);
  if(c.b)parts.push('Bloqueo rival +'+enemyBlock(c));
  if(c.fu)parts.push('Furia rival +'+c.fu);
  if(c.sap)parts.push('−1 energía');
  if(c.thief)parts.push(rebalanced()?'Baraja · −1 carta':'−1 carta');if(rebalanced()&&run.t>=1&&c===EC.fruta)parts.push('Mano cubierta de lodo');
  if(!parts.length)parts.push(c.n);
  F.lastExchange=(F.lastExchange?F.lastExchange+' / ':'Rival · ')+parts.join(' · ');
  const feedback=$('feedback');
  feedback.innerHTML=ico(saved&&!loss?'escudo':loss?'heart':'eye',1.4)+'<span>'+parts.join(' · ')+'</span>';
  feedback.dataset.kind=loss?'hurt':saved?'guard':'status';
  anim(feedback,'reveal');
}
function compareOffers(cards,left,right,back,pick){
  const pair=[cards[left],cards[right]];
  const tile=(c,i)=>{
    const copies=run.deck.filter(x=>x.id===c.id).length;
    return '<div class="choiceTile">'+cardHTML(c)+'<p>'+ (copies?copies+' en el mazo':'Nueva en tu mazo')+'</p>'+
      '<button class="btn cy" data-pick="'+i+'">Elegir</button></div>';
  };
  const o=ov('<section class="versus"><h2>Compara el premio</h2><div class="pair static">'+pair.map(tile).join('')+'</div>'+
    '<div class="chooseControls"><button id="rotateChoice" class="btn">Otra pareja</button><button class="btn" id="backChoices">Ver todas</button></div>'+
    '<p>Un mazo corto repite antes sus cartas. Puedes saltar el premio.</p></section>');
  o.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.id==='backChoices')return back();
    if(b.id==='rotateChoice'){
      const pairs=cards.length===3?[[0,1],[1,2],[0,2]]:[[0,1],[1,2],[2,3],[0,3],[0,2],[1,3]];
      const [a,z]=pairs[(pairs.findIndex(p=>p[0]===left&&p[1]===right)+1)%pairs.length];
      return compareOffers(cards,a,z,back,pick);
    }
    if(b.dataset.pick!=null)pick(+b.dataset.pick===0?left:right);
  };
}


const imgs=Object.keys(ART).filter(n=>/^(hero_frente|bg_aldea|u_brown|u_green|i_meat|i_bone|i_stone|i_log)$/.test(n))
  .map(n=>new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.fetchPriority='high';i.src=SRC(n)}));
function warmArt(){
  const queue=Object.keys(ART).filter(n=>! /^(k_|e_|o_|h_|bg_|map_|story_|event_reserve_|hero_frente)/.test(n));
  function loadNext(){if(!queue.length)return;const i=new Image();i.fetchPriority='low';i.onload=i.onerror=loadNext;i.src=SRC(queue.shift())}
  for(let i=0;i<4;i++)loadNext();
}
window.addEventListener('load',()=>setTimeout(warmArt,2500),{once:true});
Promise.race([Promise.all(imgs),wait(2000)]).then(()=>window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{}));
}

