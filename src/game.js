{
const $=id=>document.getElementById(id);
const ART=JSON.parse($('artsz').textContent);
const SRC=n=>'art/'+n+'.png';
const DS=n=>{const a=ART[n]||[16,16],u=a[2]||1;return [a[0]*u,a[1]*u]};
const img=(n,sc,cls='',st='')=>{const d=DS(n);return `<img class="px ${cls}" src="${SRC(n)}" width="${Math.round(d[0]*sc)}" height="${Math.round(d[1]*sc)}" style="${st}" alt="">`};
const ico=(n,sc=2)=>img('i_'+n,sc);
function heroHTML(sc,cls=''){const wb=S.eq.arma&&ART['hero_'+S.eq.arma]?'hero_'+S.eq.arma:'hero';const a=DS(wb);const ls=['cuerpo','collar','cabeza'].concat(wb==='hero'?['arma']:[]).map(k=>S.eq[k]&&ITEMS[S.eq[k]].L).filter(l=>l&&ART[l]);
  return `<div class="hero ${cls}" style="width:${Math.round(a[0]*sc)}px;height:${Math.round(a[1]*sc)}px">${img(wb,sc)}${ls.map(l=>img(l,sc)).join('')}</div>`}
const frontHTML=sc=>ART.hero_frente?`<div class="hero">${img('hero_frente',sc)}</div>`:heroHTML(sc);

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
function music(on,t=0){clearInterval(mus);mus=null;if(!on||muted)return;let i=0;const sc=SONGS[t]||SONGS[0],base=[110,98,92][t]||110;
  mus=setInterval(()=>{if(muted||!AC)return;const n=sc[i%4]+(i%8>=4?12:0);tone(base*2**(n/12)*2,.12,'square',.018);if(i%4===0)tone(base*2**(sc[(i/4|0)%4]/12),.3,'triangle',.04);i++},200)}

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
 trampa:{n:'Trampa de púas',t:'def',c:1,ic:'trap',v:[5],u:[8],d:'El próximo ataque rival no te hace daño y recibe {0}',r:1},
 muralla:{n:'Escudo de mamut',t:'def',c:2,ic:'shield',v:[11],u:[15],d:'Bloqueo {0}. No se pierde al acabar el turno',r:1},
 grito:{n:'Grito de guerra',t:'skl',c:0,ic:'up',v:[1],u:[2],d:'+{0} Furia. Se gasta',ex:1},
 hierbas:{n:'Hierbas',t:'skl',c:1,ic:'herb',v:[4],u:[7],d:'Cura {0} y quita el veneno'},
 asado:{n:'Carne asada',t:'skl',c:1,ic:'meat',v:[8],u:[12],d:'Cura {0}. Se gasta',ex:1},
 danza:{n:'Danza tribal',t:'skl',c:0,ic:'drum',v:[2],u:[3],d:'Roba {0}. Se gasta',ex:1,r:1},
 tambor:{n:'Tambor',t:'skl',c:0,ic:'drum',v:[0],u:[0],d:'Tu próxima carta cuesta 0',r:1},
 afilar:{n:'Afilar',t:'skl',c:1,ic:'axe',v:[3],u:[5],d:'Tus Garrotazos hacen +{0} esta pelea. Se gasta',ex:1,r:1},
 ojo:{n:'Ojo del chamán',t:'skl',c:0,ic:'eye',v:[1],u:[1],d:'Ves la próxima carta rival. Roba {0}',r:1},
 incendio:{n:'Incendio',t:'skl',c:2,ic:'flame',v:[8],u:[12],d:'Quema {0}',r:2},
 pintura:{n:'Pintura de guerra',t:'skl',c:1,ic:'paint',v:[3,1],u:[5,1],d:'+{0} Racha. Roba {1}',r:2},
 totem:{n:'Tótem del sol',t:'pow',c:1,ic:'sun',v:[1],u:[1],uc:0,d:'+{0} energía por turno. Se gasta',ex:1,r:2},
 cardo:{n:'Espinas de cardo',t:'pow',c:1,ic:'feather',v:[2],u:[3],d:'Espinas {0} toda la pelea. Se gasta',ex:1,r:1},
 rugido:{n:'Rugido',t:'pow',c:1,ic:'up',v:[3],u:[4],d:'+{0} Furia. Se gasta',ex:1,r:2},
 maldicion:{n:'Maldición',t:'cur',c:1,ic:'skull',v:[0],u:[0],d:'No hace nada. Juégala para sacarla',ex:1,r:9}
};
const START=['garrote','garrote','garrote','piedra','cuero','cuero','contra','grito','antorcha','hierbas'];
// enemy cards: t atk/def/skl
const EC={
 mord:{n:'Mordisco',t:'atk',ic:'claw',a:6},desg:{n:'Desgarrar',t:'atk',ic:'claw',a:3,x:2},aull:{n:'Aullido',t:'skl',ic:'up',fu:1},
 helado:{n:'Aliento helado',t:'atk',ic:'wind',a:4,wk:1},
 emb:{n:'Embestida',t:'atk',ic:'up',a:9},hoc:{n:'Hocicazo',t:'atk',ic:'stone',a:5},pez:{n:'Pezuñas firmes',t:'def',ic:'shield',b:6},carga:{n:'Carga',t:'skl',ic:'up',chg:1},
 brasa:{n:'Brasas',t:'atk',ic:'flame',a:4,brn:3},
 garr:{n:'Garrotazo',t:'atk',ic:'club',a:7},escudo:{n:'Escudo de cuero',t:'def',ic:'shield',a:3,b:6},gritoE:{n:'Grito de guerra',t:'skl',ic:'up',fu:2},
 lanzaE:{n:'Lanza arrojada',t:'atk',ic:'spear',a:8},lanzas:{n:'Lanzas de la tribu',t:'atk',ic:'spear',a:4,x:3},
 vmord:{n:'Mordida venenosa',t:'atk',ic:'poison',a:3,psn:3},vesc:{n:'Escupir veneno',t:'skl',ic:'poison',psn:4},enros:{n:'Enroscarse',t:'def',ic:'shield',b:6},
 robaE:{n:'Robar energía',t:'atk',ic:'claw',a:3,sap:1},fruta:{n:'Lanzar fruta',t:'atk',ic:'stone',a:4},robaC:{n:'Robar carta',t:'skl',ic:'claw',thief:1},burla:{n:'Burla',t:'skl',ic:'skull',wk:2},
 capa:{n:'Caparazón',t:'def',ic:'shield',b:12,keep:1},pinza:{n:'Pinza',t:'atk',ic:'claw',a:7},
 chupa:{n:'Chupar sangre',t:'atk',ic:'heart',a:3,x:2,drain:1},chillo:{n:'Chillido',t:'skl',ic:'wind',wk:2},
 maldE:{n:'Maldición',t:'skl',ic:'skull',curse:1},rayo:{n:'Rayo de sombra',t:'atk',ic:'eye',a:6},curaE:{n:'Curación',t:'skl',ic:'heart',heal:8},
 zarp:{n:'Zarpazo',t:'atk',ic:'claw',a:9},zarps:{n:'Zarpazos',t:'atk',ic:'claw',a:4,x:3},rugE:{n:'Rugido',t:'skl',ic:'skull',wk:2,fu:1},
 abrazo:{n:'Abrazo de oso',t:'atk',ic:'claw',a:12},hiber:{n:'Hibernar',t:'def',ic:'heart',b:8,heal:8},
 jgarr:{n:'Garrotazo del jefe',t:'atk',ic:'club',a:10},jesc:{n:'Escudo del jefe',t:'def',ic:'shield',b:10},jdob:{n:'Golpe doble',t:'atk',ic:'club',a:5,x:2},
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
const FORGE={p:14,m:10,h:5};const upCost=l=>({p:8*l,m:6*l,h:3*l});const JERKY=8;
const C125=(b,l)=>Math.round(b*l*1.25**l);
const BLD=[
 {id:'hoguera',n:'Hoguera',s:'b_fire',max:8,x:46,row:0,cost:l=>({c:C125(8,l),m:C125(6,l)}),fx:l=>`Vida máxima ${40+8*l}`},
 {id:'choza',n:'Choza del chamán',s:'b_hut',max:3,x:16,row:0,cost:l=>({c:8*l,h:3*l}),fx:l=>['Sin efecto aún','Eliges entre 4 cartas de botín','Además curas 6 al ganar cada pelea','Además empiezas cada cacería eligiendo una carta rara'][l]},
 {id:'totem',n:'Tótem del sol',s:'b_totem',max:3,x:86,row:0,cost:l=>({c:8*l,p:8*l,h:4*l}),fx:l=>['Sin efecto aún','+1 energía en tu primer turno','Además manos de 6 cartas','Además 3 de energía cada turno'][l]},
 {id:'muro',n:'Empalizada',s:'b_wall',max:6,x:20,row:1,cost:l=>({m:C125(12,l),p:C125(5,l)}),fx:l=>`Empiezas cada pelea con ${3*l} bloqueo`},
 {id:'taller',n:'Taller de piedra',s:'b_forge',max:3,x:53,row:1,cost:l=>({p:12*l,m:6*l,h:l>1?2*l:0}),fx:l=>['Sin efecto aún','Forjas y mejoras objetos. Aparecen cartas poco comunes','Forjas objetos mejores. Aparecen cartas raras','Forjas los mejores objetos. Tus Garrotazos empiezan mejorados'][l]},
 {id:'despensa',n:'Despensa',s:'b_rack',max:6,x:82,row:1,cost:l=>({c:C125(10,l),m:C125(10,l)}),fx:l=>`+${25*l}% de recursos. Llevas hasta ${Math.min(5,2+(l>>1))} carnes secas`}
];

/* ---------- save ---------- */
const KEY='tribu_fuego_v1';
const fresh=()=>({res:{c:0,m:0,p:0,h:0},lv:{hoguera:0,choza:0,totem:0,muro:0,taller:0,despensa:0},un:1,terr:0,runs:0,wins:0,sel:'hoguera',mute:false,items:['garrote'],eq:{arma:'garrote',cabeza:null,cuerpo:null,collar:null},ilv:{},jerky:0,asc:0,ascMax:0});
let S;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function load(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}
window.claude?.hot?.snapshot?.(()=>({save:S}));

/* ---------- helpers ---------- */
const R=n=>Math.floor(Math.random()*n),pick=a=>a[R(a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const resLine=(o,cls)=>RES.filter(([k])=>o[k]).map(([k,i])=>`<span class="${cls&&cls(k)||''}">${ico(i,2)}${o[k]}</span>`).join('');
function show(id){document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id))}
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
 {id:'en2',n:'Manos rápidas',ic:'drum',x:83,y:50,d:'Robas 1 carta más en tu primer turno',cost:{h:6,p:10,m:6},req:'en1',r:'Energía de fuego'},
 {id:'en3',n:'Fuego que no se apaga',ic:'flame',x:96,y:50,d:'Tus turnos pares también tienen 3 de energía',cost:{h:12,p:14,m:10},req:'en2',r:'Energía de fuego'},
 {id:'be1',n:'Rastreador',ic:'meat',x:50,y:67,d:'+25% de carne en cada botín',cost:{h:3,c:6},req:'raiz',r:'Bestias'},
 {id:'be2',n:'Despensa honda',ic:'chest',x:50,y:81,d:'+1 carne seca máxima',cost:{h:6,c:10,m:6},req:'be1',r:'Bestias'},
 {id:'be3',n:'Ojo del cazador',ic:'eye',x:50,y:94,d:'Siempre ves la próxima carta del rival',cost:{h:10,c:14,p:10},req:'be2',r:'Bestias'}
];
const TP=id=>!!(S.tree&&S.tree[id]);
const jmax=()=>Math.min(6,2+(S.lv.despensa>>1)+(TP('be2')?1:0));
function treeScreen(after){
  S.tree=S.tree||{};const can=n=>!TP(n.id)&&(!n.req||TP(n.req)||n.req==='raiz');
  const lines=TREE.filter(n=>n.req).map(n=>{const p=TREE.find(q=>q.id===n.req);return `<line x1="${p.x}" y1="${p.y}" x2="${n.x}" y2="${n.y}" class="${TP(n.id)?'on':can(n)?'nx':''}"/>`}).join('');
  const nodes=TREE.map(n=>{const st=n.free||TP(n.id)?'on':can(n)?'ok':'lock';return `<button class="tn ${st}" data-t="${n.id}" style="left:${6+n.x*.88}%;top:${6+n.y*.88}%" aria-label="${n.n}">${ico(n.ic,2)}</button>`}).join('');
  const o=ov(`<h2>Árbol de la tribu</h2><p>Mejoras para siempre. Compra un nodo para abrir el siguiente de su rama.</p><div class="tree"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${nodes}</div><div id="tinfo" class="tinfo"><p>Toca un nodo para ver qué hace.</p></div><div class="loot">${resLine(Object.fromEntries(RES.map(([k])=>[k,S.res[k]||'0'])))}</div><button class="btn" id="ovx">Volver</button>`,'tree-ov');
  o.onclick=e=>{const b=e.target.closest('[data-t]');if(e.target.id==='ovx'){o.className='ov';if(after)after();else if($('village').classList.contains('on'))drawVillage();return}
    if(e.target.id==='tbuy'){const n=TREE.find(q=>q.id===e.target.dataset.id);if(!can(n)||!canPay(n.cost))return;Object.entries(n.cost).forEach(([k,v])=>S.res[k]-=v);S.tree[n.id]=1;save();sfx.win();return treeScreen(after)}
    if(!b)return;sfx.card();const n=TREE.find(q=>q.id===b.dataset.t);const st=n.free||TP(n.id)?'Ya lo tienes':can(n)?'':'Primero compra el nodo anterior de esta rama';
    $('tinfo').innerHTML=`<b>${n.n}</b>${n.r?` <span class="tag">${n.r}</span>`:''}<p>${n.d}</p>${st?`<p class="dim">${st}</p>`:`<div class="loot">${resLine(n.cost)}</div><button class="big" id="tbuy" data-id="${n.id}" ${canPay(n.cost)?'':'disabled'}>${canPay(n.cost)?'Comprar':'Te faltan recursos'}</button>`}`};
}
const AM=()=>1+.12*((run&&run.asc)||0);
const DM=()=>run?1+.06*run.step:1;
const maxHp=()=>40+8*S.lv.hoguera+(TP('su1')?6:0)+(TP('su3')?8:0)+(iv('lobo')?4+4*iv('lobo'):0)+(iv('oso')?8+8*iv('oso'):0);
const isLand=()=>innerWidth>innerHeight*1.05;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function anim(el,cls){if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);el.addEventListener('animationend',()=>el.classList.remove(cls),{once:true})}
function canPay(cost){return Object.entries(cost).every(([k,v])=>S.res[k]>=v)}
function banner(txt,sub,cls=''){const b=$('banner');b.className='banner '+cls;b.innerHTML=`<b>${txt}</b>${sub?`<small>${sub}</small>`:''}`;anim(b,'show');sfx.banner()}

/* ---------- landscape ---------- */
const BGI={};['bg_bosque','bg_tundra','bg_volcan','bg_aldea'].forEach(n=>{if(!ART[n])return;const i=new Image();i.src=SRC(n);i.onload=()=>{try{if($('village').classList.contains('on'))drawVillage();if(F)land($('fland'),TERR[run.t],'fight');if(run&&$('map').classList.contains('on'))drawMap();land($('tland'),TERR[0],'vill')}catch(e){}};BGI[n]=i});
function landImg(cv,t,mode){const key=mode==='vill'?'bg_aldea':'bg_'+(t.amb||'bosque');const im=BGI[key];if(!im||!im.complete||!im.naturalWidth)return false;
  const cw=Math.max(1,cv.clientWidth),ch=Math.max(1,cv.clientHeight);const H=160,W=Math.max(24,Math.round(H*cw/ch));cv.width=W;cv.height=H;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
  const g=mode==='vill'?.62:.74;let bf=mode==='fight'&&typeof L!=='undefined'&&L.free?(L.lnd?L.free*.82:L.free*.58)/ch:(mode==='vill'?.62:.8);
  let s=Math.max(W/192,H/128,bf*H/(g*128));const dw=192*s,dh=128*s;let oy=bf*H-g*dh;if(oy+dh<H&&mode!=='fight')oy=H-dh;
  c.fillStyle='#181425';c.fillRect(0,0,W,H);c.drawImage(im,(W-dw)/2,oy,dw,dh);
  if(oy+dh<H){c.drawImage(im,0,127,192,1,(W-dw)/2,oy+dh,dw,H-oy-dh)}return true}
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
function ambient(el,kind){const col={bosque:'#7dff9a',tundra:'#e8f4ff',volcan:'#ff9a2a'}[kind];el.className='amb '+kind;el.innerHTML=Array.from({length:16},(_,i)=>`<i style="left:${(i*53)%100}%;top:${(i*37)%90}%;background:${col};animation-delay:-${(i*0.7)%6}s;animation-duration:${5+(i%5)}s"></i>`).join('')}

/* ---------- title ---------- */
$('title').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;if(b.dataset.m==='reset')return resetAll();ac();music(true,0);const m=b.dataset.m;
  if(m==='play'){show('village');drawVillage();startRun();return}show('village');drawVillage();if(m==='eq')equipScreen();if(m==='tree')treeScreen()};
function resetAll(){const o=ov(`<h2>¿Empezar de cero?</h2><p>Se borra todo: recursos, edificios, objetos, árbol de la tribu y victorias. No se puede deshacer.</p><div class="row"><button class="btn red" id="rsy">Borrar todo</button><button class="btn" id="rsn">Cancelar</button></div>`,'lose');
  o.onclick=e=>{if(e.target.id==='rsn'){o.className='ov';return}if(e.target.id!=='rsy')return;try{localStorage.removeItem(KEY)}catch(x){}S=fresh();save();run=null;F=null;o.className='ov';show('title');drawTitleRes();sfx.card()}}
function drawTitleRes(){const r=$('tres');if(r)r.innerHTML=resLine(Object.fromEntries(RES.map(([k])=>[k,S.res[k]||'0'])))}

/* ---------- village ---------- */
function drawVillage(){
  document.body.classList.toggle('land',isLand());
  $('vres').innerHTML=resLine(Object.fromEntries(RES.map(([k])=>[k,S.res[k]||'0'])));
  const sc=$('scene'),W=sc.clientWidth,H=sc.clientHeight;
  land($('vland'),TERR[0],'vill');
  const px=Math.max(2,Math.min(6,Math.floor(Math.min(W*.24/48,H*.36/44))));
  const rowY=[H*.06,H*.4],rowS=[1,.8];
  sc.querySelectorAll('.b,.vhero,.smoke').forEach(e=>e.remove());
  let h='';
  BLD.forEach(b=>{const l=S.lv[b.id],s=Math.max(2,Math.round(px*rowS[b.row]));h+=`<button class="b l${l?1:0} ${S.sel===b.id?'sel':''}" data-b="${b.id}" style="left:${b.x}%;bottom:${rowY[b.row]}px;z-index:${b.row?1:3}" aria-label="${b.n}"><i class="shadow"></i>${img(b.s,s)}<em>${l?'Nv '+l:'+'}</em></button>`});
  h+=`<div class="vhero" style="left:64%;bottom:${rowY[0]}px">${frontHTML(px)}</div>`;
  if(S.lv.hoguera)h+=`<div class="smoke" style="left:46%;bottom:${rowY[0]+DS('b_fire')[1]*px}px"><i></i><i></i><i></i></div>`;
  sc.insertAdjacentHTML('beforeend',h);
  const b=BLD.find(x=>x.id===S.sel),l=S.lv[b.id],mx=l>=b.max,cost=mx?{}:b.cost(l+1);
  Object.keys(cost).forEach(k=>{if(!cost[k])delete cost[k]});
  $('binfo').innerHTML=`<h3>${b.n}</h3><div class="pips">${Array.from({length:b.max},(_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</div>
   <p>${l?b.fx(l):'Aún sin construir'}</p>${mx?'<p class="nx">Nivel máximo</p>':`<p class="nx">Siguiente: ${b.fx(l+1)}</p>
   <div class="cost">${resLine(cost,k=>S.res[k]<cost[k]?'no':'')}<button class="btn cy" id="upg" ${canPay(cost)?'':'disabled'}>${l?'Mejorar':'Construir'}</button></div>`}`;
  $('terrs').innerHTML=TERR.map((t,i)=>`<button data-t="${i}" class="${S.terr===i?'on':''}" ${i<S.un?'':'disabled'}>${i<S.un?t.n:'Bloqueado'}</button>`).join('')+(S.ascMax&&S.terr===2?`<button id="asc" class="on red">Luna de sangre ${S.asc}</button>`:'');
  $('vstats').innerHTML=`<span>Vida <b>${maxHp()}</b></span><span>Energía <b>${S.lv.totem>=3?'4/3':'3/2'}</b></span><span>Mano <b>${S.lv.totem>=2?6:5}</b></span><span>Carne seca <b>${S.jerky}</b></span><span>Victorias <b>${S.wins}</b></span>`;
  $('mute').textContent=muted?'Sonido: no':'Sonido: sí';
}
$('scene').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b){S.sel=b.dataset.b;sfx.card();save();drawVillage()}});
$('binfo').addEventListener('click',e=>{if(e.target.id!=='upg')return;const b=BLD.find(x=>x.id===S.sel),l=S.lv[b.id],cost=b.cost(l+1);if(!canPay(cost))return;
  Object.entries(cost).forEach(([k,v])=>S.res[k]-=v);S.lv[b.id]++;sfx.buy();save();drawVillage();anim($('scene').querySelector(`[data-b="${b.id}"]`),'pop2')});
$('terrs').addEventListener('click',e=>{if(e.target.id==='asc'){S.asc=(S.asc+1)%(S.ascMax+1);save();sfx.card();return drawVillage()}const b=e.target.closest('[data-t]');if(b&&!b.disabled){S.terr=+b.dataset.t;save();drawVillage()}});
$('mute').onclick=()=>{muted=!muted;S.mute=muted;save();music(!muted&&!F,run?run.t:0);drawVillage()};
$('go').onclick=()=>startRun();
$('eqb').onclick=()=>equipScreen();$('rst').onclick=()=>resetAll();$('trb').onclick=()=>treeScreen();
const fsb=$('fs');if(!document.fullscreenEnabled)fsb.remove();else fsb.onclick=()=>{try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}catch(e){}};

/* ---------- equipment ---------- */
function equip(id){const sl=ITEMS[id].sl;S.eq[sl]=S.eq[sl]===id&&sl!=='arma'?null:id;if(run){const m=maxHp();run.hp=Math.max(1,Math.min(m,run.hp+m-run.max));run.max=m}save()}
function equipScreen(open,after){
  const px=Math.max(3,Math.min(7,Math.floor(Math.min(innerWidth*.36,innerHeight*.36)/44)));
  const canForge=S.lv.taller>=1,pool=Object.keys(ITEMS).filter(k=>ITEMS[k].t>=0&&ITEMS[k].t<S.lv.taller&&!S.items.includes(k));
  const lv=k=>S.ilv[k]||1;
  const rows=SLOTS.map(([sl,lab])=>{const cur=S.eq[sl],it=cur&&ITEMS[cur];const opts=S.items.filter(k=>ITEMS[k].sl===sl);
    return `<button class="slot" data-s="${sl}">${it?ico(it.ic,3):'<span style="width:48px"></span>'}<span><span class="k">${lab}</span><b>${it?it.n+(it.t>=0?' · Nv '+lv(cur):''):'Vacío'}</b><small>${it?it.d(lv(cur)):opts.length?'Toca para equipar':'Sin objetos todavía'}</small></span></button>`+
     (open===sl?opts.map(k=>{const l=lv(k),c=upCost(l),up=ITEMS[k].t>=0&&l<3&&S.lv.taller>=1;return `<div class="slot op ${cur===k?'cur':''}"><button data-i="${k}" class="opb">${ico(ITEMS[k].ic,2)}<span><b>${ITEMS[k].n}${ITEMS[k].t>=0?' · Nv '+l:''}${cur===k?' (puesto)':''}</b><small>${ITEMS[k].d(l)}${up?` → ${ITEMS[k].d(l+1)}`:''}</small></span></button>${up?`<button class="btn cy sm" data-u="${k}" ${canPay(c)?'':'disabled'}>Mejorar ${resLine(c)}</button>`:''}</div>`}).join(''):'')}).join('');
  const o=ov(`<h2>Equipo y provisiones</h2><p>Lo que equipas se ve en tu cavernícola</p><div class="eqw"><div>${heroHTML(px)}</div><div class="slots">${rows}</div></div>
   <p>${canForge?(pool.length?`Forjar un objeto nuevo:`:'Ya forjaste todo lo que este taller permite'):'Construye el Taller de piedra para forjar y mejorar objetos'}</p>
   ${canForge&&pool.length?`<div class="cost">${resLine(FORGE,k=>S.res[k]<FORGE[k]?'no':'')}<button class="btn cy" id="forge" ${canPay(FORGE)?'':'disabled'}>Forjar</button></div>`:''}
   <p>Carne seca: <b>${S.jerky}/${jmax()}</b>. Cura 12 en plena pelea sin gastar energía.</p>
   <div class="cost">${resLine({c:JERKY},k=>S.res.c<JERKY?'no':'')}<button class="btn cy" id="jerk" ${S.res.c>=JERKY&&S.jerky<jmax()?'':'disabled'}>Preparar carne seca</button></div>
   <button class="btn" id="ovx">Listo</button>`);
  o.onclick=e=>{
    const s=e.target.closest('[data-s]'),i=e.target.closest('[data-i]'),u=e.target.closest('[data-u]');
    if(u){const k=u.dataset.u,c=upCost(S.ilv[k]||1);if(!canPay(c))return;Object.entries(c).forEach(([q,v])=>S.res[q]-=v);S.ilv[k]=(S.ilv[k]||1)+1;if(run){const m=maxHp();run.hp+=m-run.max;run.max=m}save();sfx.win();return equipScreen(ITEMS[k].sl,after)}
    if(e.target.id==='jerk'){if(S.res.c<JERKY||S.jerky>=jmax())return;S.res.c-=JERKY;S.jerky++;save();sfx.buy();return equipScreen(open,after)}
    if(i){equip(i.dataset.i);sfx.buy();return equipScreen(ITEMS[i.dataset.i].sl,after)}
    if(s){sfx.card();return equipScreen(open===s.dataset.s?null:s.dataset.s,after)}
    if(e.target.id==='forge'){if(!canPay(FORGE))return;Object.entries(FORGE).forEach(([k,v])=>S.res[k]-=v);const k=pick(pool);S.items.push(k);if(!S.eq[ITEMS[k].sl]||S.eq[ITEMS[k].sl]==='garrote')equip(k);save();sfx.win();return itemPop(k,()=>equipScreen(null,after),'Forjaste')}
    if(e.target.id==='ovx'){closeOv();after?after():drawVillage()}
  };
}
function itemPop(k,then,verb='¡Nuevo objeto!'){
  const it=ITEMS[k],on=has(k),px=Math.max(3,Math.min(6,Math.floor(Math.min(innerWidth*.36,innerHeight*.3)/44)));
  const o=ov(`<h2>${verb}</h2>${ico(it.ic,5)}<p class="tag">${it.n}</p><p>${it.d(S.ilv[k]||1)}</p>${heroHTML(px)}<div class="row">${on?'':`<button class="btn cy" id="eqn">Equipar ahora</button>`}<button class="btn" id="kp">${on?'Seguir':'Guardar'}</button></div>`,'win');
  o.onclick=e=>{if(e.target.id==='eqn'){equip(k);sfx.buy();itemPop(k,then,verb)}else if(e.target.id==='kp'){closeOv();then()}};
}
function dropItem(maxT){const pool=Object.keys(ITEMS).filter(k=>ITEMS[k].t>=0&&ITEMS[k].t<=maxT&&!S.items.includes(k));if(!pool.length)return null;const k=pick(pool);S.items.push(k);save();return k}

/* ---------- run & map ---------- */
let run=null;const STEPS=7;
function mkCard(id,up){return {id,up:!!up||(id==='garrote'&&S.lv.taller>=3)}}
function startRun(){
  run={t:S.terr,asc:S.terr===2?S.asc:0,step:0,hp:maxHp(),max:maxHp(),deck:START.map(id=>mkCard(id)),loot:{c:0,m:0,p:0,h:0},path:[]};
  genMap();S.runs++;save();sfx.buy();music(true,run.t);
  const go=()=>{drawMap();show('map')};
  if(S.lv.choza>=3)cardChoice('<h2>El chamán te bendice</h2>','win',go,2);else go();
}
function enc(type){const t=TERR[run.t];return type==='el'?pick(t.el):type==='boss'?t.boss:pick(t.norm)}
function genMap(){
  run.map=[];
  for(let s=0;s<STEPS;s++){
    const node=type=>({type,foes:['fight','el','boss'].includes(type)?enc(type==='fight'?'n':type):null,ev:R(EVENTS.length)});
    if(s===STEPS-1){run.map.push([node('boss')]);continue}
    if(s===0){run.map.push([node('fight'),node('fight')]);continue}
    const pool=s===STEPS-2?['camp']:[];const Wt=[['fight',42],['el',s>1?18:0],['camp',12],['treasure',10],['cave',18]];
    while(pool.length<2){let r=R(100),tp='fight';for(const[k,w]of Wt){if(r<w){tp=k;break}r-=w}if(pool.includes(tp)&&tp!=='fight')continue;pool.push(tp)}
    run.map.push(shuffle(pool.map(node)));
  }
}
const NODE={fight:['club','Pelea'],el:['skull','Élite'],camp:['flame','Fogata'],treasure:['chest','Tesoro'],cave:['cave','Cueva'],boss:['crown','Jefe']};
function foeNames(f){const c={};f.forEach(id=>c[FOES[id].n]=(c[FOES[id].n]||0)+1);return Object.entries(c).map(([n,k])=>k>1?`${k} ${n}`:n).join(' y ')}
function nodePos(s,i,n){const lnd=isLand(),a=6+s*(88/(STEPS-1)),b=n===1?50:(i?72:28)+((s*37)%9-4);return lnd?[a,b]:[b,100-a]}
function drawMap(){
  document.body.classList.toggle('land',isLand());
  const t=TERR[run.t];land($('mland'),t,'map');
  $('mterr').textContent=t.n;
  $('mhp').innerHTML=`${ico('heart',2)}<div class="bar"><i style="width:${run.hp/run.max*100}%"></i></div>${run.hp}/${run.max}`;
  const desc={camp:'Descansa, afila o quema una carta',treasure:'Recursos y carta',cave:'Algo se mueve'};
  let lines='',nodes='';
  run.map.forEach((st,s)=>st.forEach((n,i)=>{
    const[x,y]=nodePos(s,i,st.length);
    if(s<STEPS-1)run.map[s+1].forEach((_,j)=>{const[x2,y2]=nodePos(s+1,j,run.map[s+1].length);const go=run.path[s]===i&&run.path[s+1]===j,nx=s===run.step-1&&run.path[s]===i;lines+=`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" class="${go?'go':nx?'nx':''}"/>`});
    const cls=s<run.step?(run.path[s]===i?'done':'past'):s===run.step?'now':'fut';
    const[ic,name]=NODE[n.type],big=s===run.step;
    nodes+=`<div class="node ${cls} ${n.type==='el'?'el':n.type==='boss'?'bo':''}" style="left:${x}%;top:${y}%" ${big?`data-n="${i}" role="button" tabindex="0"`:''}>${n.foes&&big?img(FOES[n.foes[0]].s,2):ico(ic,big?3:2)}${big?`<b>${name}</b><small>${n.foes?foeNames(n.foes):desc[n.type]}</small>`:''}</div>`;
  }));
  $('mapw').innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${nodes}`;
  $('mhaul').innerHTML=`<span>Botín</span>${resLine(run.loot)||'<span>nada aún</span>'}<span>· Mazo ${run.deck.length}</span>`;
}
$('mapw').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;sfx.card();const i=+b.dataset.n,n=run.map[run.step][i];run.path[run.step]=i;
  if(n.foes)startFight(n.foes,n.type);else if(n.type==='camp')camp();else if(n.type==='treasure')treasure();else cave(n.ev)});
function nextStep(){run.step++;if(run.step>=STEPS)return endRun(true);drawMap();show('map')}
$('mdeck').onclick=()=>showDeck('Tu mazo',null);
$('meq').onclick=()=>equipScreen(null,drawMap);

/* ---------- overlays ---------- */
function ov(html,cls=''){const o=$('ov');o.className='ov on '+cls;o.innerHTML=html;o.onclick=null;o.scrollTop=0;return o}
function closeOv(){$('ov').className='ov';$('ov').onclick=null}
function costOf(c){if(F&&F.free&&c._el)return 0;const d=CARDS[c.id];return c.up&&d.uc!==undefined?d.uc:d.c}
function cardHTML(c,live){
  const d=CARDS[c.id],v=c.up?d.u:d.v;
  let txt=d.d.replace(/\{(\d)\}/g,(m,i)=>v[i]);
  if(live&&d.t==='atk'&&!['embestida','frenesi'].includes(c.id)){const dm=dmgOut(v[0],c.id);if(dm!==v[0])txt=txt.replace(/Daño \d+/,`Daño <em>${dm}</em>`)}
  if(live&&c.id==='embestida')txt=`Daño <em>${dmgOut(F.block+v[0],c.id)}</em>`;
  if(live&&c.id==='frenesi')txt=`Daño <em>${dmgOut(v[0]*(F.played+1),c.id)}</em> (${v[0]} por carta)`;
  return `<div class="card ${d.t} ${c.up?'up':''}"><span class="co">${costOf(c)}</span><div class="art">${ico(d.ic,3)}</div><b>${d.n}${c.up?'+':''}</b><small>${txt}</small></div>`;
}
function showDeck(title,onPick,list){
  const cards=list||run.deck;
  const o=ov(`<h2>${title}</h2><p>${onPick?'Toca la carta que quieres':cards.length+' cartas'}</p><div class="grid static">${cards.map((c,i)=>`<button data-i="${i}">${cardHTML(c)}</button>`).join('')}</div><button class="btn" id="ovx">${onPick?'Cancelar':'Cerrar'}</button>`);
  o.onclick=e=>{if(e.target.id==='ovx'){closeOv();onPick&&onPick(-1);return}const b=e.target.closest('[data-i]');if(b&&onPick){closeOv();onPick(+b.dataset.i)}};
}
function camp(){
  const heal=Math.round(run.max*.3);
  const o=ov(`<h2>Fogata</h2>${img('b_fire',5)}<p>El fuego calienta. Elige una cosa.</p><div class="row"><button class="btn cy" id="c1">Descansar (+${heal} vida)</button><button class="btn" id="c2">Afilar una carta</button><button class="btn" id="c3">Quemar una carta del mazo</button></div>`);
  o.onclick=e=>{
    if(e.target.id==='c1'){run.hp=Math.min(run.max,run.hp+heal);sfx.heal();closeOv();nextStep()}
    if(e.target.id==='c2'){const up=run.deck.filter(c=>!c.up&&c.id!=='maldicion');if(!up.length){closeOv();return nextStep()}showDeck('Afilar una carta',k=>{if(k<0)return camp();up[k].up=true;sfx.buy();nextStep()},up)}
    if(e.target.id==='c3'){showDeck('Quemar una carta',k=>{if(k<0)return camp();run.deck.splice(k,1);sfx.hit();nextStep()})}
  };
}
function lootPool(minR=0){const r=S.lv.taller;return Object.keys(CARDS).filter(k=>{const cr=CARDS[k].r||0;return cr<=Math.max(r,minR)&&cr>=minR&&cr<9})}
function cardChoice(title,extra,then,minR=0){
  const n=S.lv.choza>=1?4:3,pool=lootPool(minR),opts=[];
  while(opts.length<Math.min(n,pool.length)){const k=pick(pool);if(!opts.includes(k))opts.push(k)}
  const cs=opts.map(k=>mkCard(k));
  const o=ov(`${title}<p>Elige una carta para tu mazo (tienes ${run.deck.length})</p><div class="grid static">${cs.map((c,i)=>`<button data-i="${i}">${cardHTML(c)}</button>`).join('')}</div><button class="btn" id="ovx">Saltar</button>`,extra);
  o.onclick=e=>{if(e.target.id==='ovx'){closeOv();return then()}const b=e.target.closest('[data-i]');if(!b)return;run.deck.push(cs[+b.dataset.i]);sfx.buy();closeOv();then()};
}
function addLoot(l){RES.forEach(([k])=>run.loot[k]+=l[k]||0)}
function treasure(){
  const m=TERR[run.t].lm,l={c:Math.round((3+R(4))*m),m:Math.round((3+R(4))*m),p:Math.round((3+R(4))*m)};addLoot(l);
  const it=Math.random()<.2?dropItem(run.t):null;
  const next=()=>cardChoice(`<h2>Tesoro</h2><div class="loot">${resLine(l)}</div>`,'win',nextStep);
  it?itemPop(it,next):next();
}
const EVENTS=[
 {t:'Pinturas en la cueva',d:'Las paredes muestran cazadores y bestias.',a:['Estudiarlas: mejora una carta al azar',r=>{const c=r.deck.filter(c=>!c.up&&c.id!=='maldicion');if(c.length)pick(c).up=true;return 'Una carta quedó afilada.'}],b:['Raspar el pigmento: +3 hueso',r=>{r.loot.h+=3;return '+3 hueso.'}]},
 {t:'Hongos brillantes',d:'Huelen raro pero se ven sabrosos.',a:['Comerlos',r=>{if(Math.random()<.5){r.max+=6;r.hp+=6;return '¡+6 vida máxima en esta cacería!'}r.hp=Math.max(1,r.hp-8);return 'Te cayeron mal: -8 vida.'}],b:['Guardarlos: +5 carne',r=>{r.loot.c+=5;return '+5 carne.'}]},
 {t:'Cazador herido',d:'Un cazador de otra tribu pide ayuda.',a:['Ayudarlo: -6 vida, te enseña una carta rara',r=>{r.hp=Math.max(1,r.hp-6);const k=pick(Object.keys(CARDS).filter(k=>CARDS[k].r===2));r.deck.push(mkCard(k));return `Aprendiste ${CARDS[k].n}.`}],b:['Seguir de largo',()=>'Sigues tu camino.']},
 {t:'Río helado',d:'Al otro lado hay madera y piedra buena.',a:['Cruzar nadando: -5 vida, +6 madera y +6 piedra',r=>{r.hp=Math.max(1,r.hp-5);r.loot.m+=6;r.loot.p+=6;return '¡Lo lograste!'}],b:['Rodear',()=>'Rodeas sin problema.']},
 {t:'Nido abandonado',d:'Algo brilla entre las ramas.',a:['Trepar a buscarlo: -4 vida',r=>{r.hp=Math.max(1,r.hp-4);const k=dropItem(Math.min(2,r.t+1));r.gotItem=k;return k?`Encontraste ${ITEMS[k].n}.`:'Solo había plumas viejas.'}],b:['Tomar los huevos: cura 10',r=>{r.hp=Math.min(r.max,r.hp+10);return 'Cura 10.'}]},
 {t:'Altar maldito',d:'Un tótem negro susurra.',a:['Rezar: +1 carta rara, pero una Maldición entra a tu mazo',r=>{const k=pick(Object.keys(CARDS).filter(k=>CARDS[k].r===2));r.deck.push(mkCard(k),mkCard('maldicion'));return `Recibes ${CARDS[k].n} y una Maldición.`}],b:['Romperlo: +4 piedra',r=>{r.loot.p+=4;return '+4 piedra.'}]}
];
function cave(i){
  const ev=EVENTS[i];
  const o=ov(`<h2>${ev.t}</h2>${ico('cave',6)}<p>${ev.d}</p><div class="row"><button class="btn cy" id="e1">${ev.a[0]}</button><button class="btn" id="e2">${ev.b[0]}</button></div>`);
  o.onclick=e=>{const f=e.target.id==='e1'?ev.a[1]:e.target.id==='e2'?ev.b[1]:null;if(!f)return;run.gotItem=null;const msg=f(run);sfx.card();
    const o2=ov(`<h2>${ev.t}</h2><p>${msg}</p><button class="btn cy" id="ok">Seguir</button>`);
    o2.onclick=e2=>{if(e2.target.id!=='ok')return;closeOv();const nx=()=>cardChoice('<h2>Sigues avanzando</h2>','',nextStep);run.gotItem?itemPop(run.gotItem,nx):nx()}};
}
function endRun(won){
  closeOv();music(true,0);
  const l={};RES.forEach(([k])=>l[k]=won?run.loot[k]:Math.floor(run.loot[k]/2));
  let unlocked=false;
  if(won){l.h+=3+run.t*2;S.wins++;if(S.un<TERR.length&&run.t===S.un-1){S.un++;unlocked=true}if(run.t===2&&run.asc>=S.ascMax&&S.ascMax<5){S.ascMax++;unlocked='asc'}}
  RES.forEach(([k])=>S.res[k]+=l[k]);save();won?sfx.win():sfx.lose();
  const o=ov(`<h2>${won?'¡La tribu celebra!':'Caíste en la cacería'}</h2><p>${won?'Derrotaste al jefe de '+TERR[run.t].n+'.':'Los sobrevivientes traen la mitad del botín. Tus objetos se quedan contigo.'}</p>
    ${unlocked==='asc'?`<p class="tag">Nueva Luna de sangre: nivel ${S.ascMax}</p>`:unlocked?`<p class="tag">Nuevo territorio: ${TERR[run.t+1].n}</p>`:''}<div class="loot">${resLine(l)||'<span>Sin botín</span>'}</div><button class="big" id="home">Volver a la aldea</button>`,won?'win':'lose');
  o.onclick=e=>{if(e.target.id==='home'){closeOv();run=null;drawVillage();show('village')}};
}

/* ---------- fight ---------- */
let F=null,busy=false,L={};
const foe=()=>F&&F.foes[F.cur];
function dmgOut(base,id){if(!F)return base;return Math.max(0,Math.floor((base+F.fury+F.racha+(id==='garrote'?F.sharp:0)+iv('hueso')+(iv('hacha')?1+iv('hacha'):0)+(iv('lanza')&&!F.hitT?2+2*iv('lanza'):0))*(F.weak?0.75:1)))}
const foeDmg=(f,v)=>Math.floor((Math.round(v*(f.d.boss?1:TERR[run.t].dm*(1+.05*run.step))*AM())+f.fury)*(f.weak?.75:1)*(f.charge?2:1));
function mkFoe(id,i,boss){const d=FOES[id],t=TERR[run.t],hp=Math.round(d.hp*(boss?1:t.hm*DM())*AM());return {id,d,hp,max:hp,en:0,emax:foeE(d),block:0,keep:0,fury:0,weak:0,burn:0,charge:0,deck:shuffle([...d.d]),disc:[],next:null,seen:0,i,phase:1}}
function foeE(d){return (d.boss?2:d.el?3:2)+(!d.boss&&run.step>=4?1:0)+(run.t>=2?1:0)}
function foeDraw(f){if(!f.deck.length){f.deck=shuffle(f.disc);f.disc=[]}f.next=f.deck.pop();f.seen=TP('be3')?1:0}
function startFight(ids,type){
  const t=TERR[run.t],boss=type==='boss';
  F={type,turn:0,block:S.lv.muro*3+(iv('craneo')?3+2*iv('craneo'):0),fury:iv('cuernos')+(TP('fu1')?1:0)+(TP('fu3')?1:0),weak:0,racha:0,energy:0,extraE:0,hitT:0,thorns:iv('oso')+(TP('fu2')?1:0),thornsT:0,keep:0,psn:0,pburn:0,sap:0,thief:0,trap:0,sharp:0,free:0,played:0,tired:0,
    draw:shuffle(run.deck.map(c=>({...c}))),hand:[],disc:[],exh:[],t0:Date.now(),cur:0,env:boss?null:t.env,
    foes:ids.map((id,i)=>mkFoe(id,i,boss))};
  F.foes.forEach(foeDraw);
  $('fterr').textContent=`${t.n} · paso ${run.step+1}/${STEPS}`;
  $('hand').innerHTML='';$('ecard').className='ecard';
  show('fight');layout();land($('fland'),t,'fight');ambient($('amb'),t.amb);
  drawFoe(true);drawPl();drawEnv();
  clearInterval(window._tick);window._tick=setInterval(tick,250);tick();
  banner(boss?'¡JEFE!':type==='el'?'¡Élite!':'¡A pelear!',foeNames(ids),boss?'red':'');
  setTimeout(startTurn,700);
}
function tick(){if(!F)return;const s=(Date.now()-F.t0)/1000;const el=$('timer');el.textContent=`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;el.classList.toggle('late',s>30)}
function drawEnv(){const e=F.env&&ENV[F.env];$('env').innerHTML=e?`<b>${e.n}</b> ${e.d}`:'';$('env').style.display=e?'':'none'}
function layout(){
  const W=innerWidth,H=innerHeight,lnd=W>H*1.05;document.body.classList.toggle('land',lnd);
  const cw=Math.round(lnd?Math.max(62,Math.min(104,H/4.4)):Math.max(76,Math.min(122,W/4.4)));
  const handH=cw*1.5+16,hb=lnd?handH+8:handH+66;
  const ds=document.documentElement.style;ds.setProperty('--cw',cw+'px');ds.setProperty('--hb',hb+'px');
  const free=H-hb;const pp=Math.max(2,Math.min(9,Math.floor(Math.min(lnd?W*.22:W*.42,free*(lnd?.72:.48))/44)));
  L={W,H,lnd,cw,handH,hb,free,pp};
  if(F){drawPl();drawFoe();layHand()}
}
function foeScale(f){const a=DS(f.d.s);const maxW=L.lnd?L.W*.28:L.W*.44,maxH=L.lnd?L.free*.52:L.free*.36;return Math.max(1.5,Math.min(9,Math.floor(Math.min(maxW/a[0],maxH/a[1])*2)/2))}
function ecText(c){const p=[];if(c.a)p.push(`Daño ${c.a}${c.x?' ×'+c.x:''}`);if(c.b)p.push(`Bloqueo ${c.b}${c.keep?' que se queda':''}`);if(c.psn)p.push(`Veneno ${c.psn}`);if(c.brn)p.push(`Quema ${c.brn}`);if(c.wk)p.push(`Débil ${c.wk}`);if(c.fu)p.push(`+${c.fu} Furia`);if(c.heal)p.push(`Cura ${c.heal}`);if(c.chg)p.push('Su próximo ataque hace el doble');if(c.sap)p.push('Te quita 1 energía');if(c.thief)p.push('Te roba 1 carta');if(c.curse)p.push('Mete una Maldición en tu mazo');if(c.drain)p.push('Se cura lo que te quita');return p.join('. ')}
function ecHTML(c,f,big){const tc={atk:'atk',def:'def',skl:'skl'}[c.t];let txt=ecText(c);if(c.a&&f)txt=txt.replace(/Daño \d+/,'Daño '+foeDmg(f,c.a));return `<div class="card ${tc} foec ${big?'big':''}"><div class="art">${ico(c.ic,3)}</div><b>${c.n}</b><small>${txt}</small></div>`}
function drawFoe(enter){
  const f=foe();if(!f)return;
  const sc=foeScale(f),a=ART[f.d.s],w=a[0]*sc,h=a[1]*sc;
  const el=$('foe'),gr=$('fground');el.classList.remove('die');
  const cx=L.W*(L.lnd?.7:.68),base=L.lnd?L.free*.82:L.free*.58;
  el.style.left=(cx-w/2)+'px';el.style.top=(base-h)+'px';el.style.width=w+'px';
  gr.style.width=w*1.5+'px';gr.style.height=Math.max(18,w*.28)+'px';gr.style.left=(cx-w*.75)+'px';gr.style.top=(base-Math.max(9,w*.14)-2)+'px';
  const nc=f.next&&EC[f.next];
  const tel=nc?(f.seen?`<div class="tel seen">${ecHTML(nc,f)}</div>`:`<div class="tel back ${nc.t}"><span>${nc.t==='atk'?'Ataque':nc.t==='def'?'Defensa':'Truco'}</span></div>`):'';
  el.innerHTML=(f.hp>0?tel:'')+img(f.d.s,sc,'spr');
  if(enter)anim(el,'enter');
  const rest=F.foes.slice(F.cur+1).filter(x=>x.hp>0);
  const fi=$('foeinfo');if(L.lnd){fi.style.left=Math.max(120,cx-w/2-250)+'px';fi.style.top=Math.max(40,base-h)+'px'}else{fi.style.left=Math.max(14,L.W*.05)+'px';fi.style.top='48px'}
  fi.innerHTML=`<div class="nm">${f.d.n}${f.d.boss&&f.phase>1?' · fase 2':''}</div>${hpHTML(f,f.block,0)}<div class="fen">${ico('sun',1)}Energía ${Math.min(f.emax+2,f.en+f.emax)} · próxima cuesta ${f.next?ecCost(EC[f.next]):0}</div>${stHTML(f)}${rest.length?`<div class="queue">Faltan ${rest.map(x=>img(x.d.s,1)).join('')}</div>`:''}`;
}
function hpHTML(o,blk,g){const hp=o===run?run.hp:o.hp,max=o===run?run.max:o.max;const pct=Math.max(0,hp/max*100);const lag=o._lag??pct;o._lag=pct;
  return `<div class="hp"><div class="bar ${g?'g':''}"><s style="width:${lag}%"></s><i style="width:${pct}%"></i></div>${Math.max(0,hp)}/${max}${blk?`<span class="blk">${ico('shield',2)}${blk}</span>`:''}</div>`}
function stHTML(o){const t=[];
  if(o.fury)t.push(`<span style="color:#ff8c1a">${ico('up',1)}Furia ${o.fury}</span>`);if(o.weak)t.push(`<span style="color:#c45aff">${ico('skull',1)}Débil ${o.weak}</span>`);
  if(o.burn)t.push(`<span style="color:#ffd93d">${ico('flame',1)}Quema ${o.burn}</span>`);if(o.psn)t.push(`<span style="color:#7dff4a">${ico('poison',1)}Veneno ${o.psn}</span>`);
  if(o.th)t.push(`<span style="color:#4ee07a">${ico('feather',1)}Espinas ${o.th}</span>`);if(o.charge)t.push(`<span style="color:#ff3d4a">${ico('up',1)}¡Cargando!</span>`);
  if(o.trap)t.push(`<span style="color:#3ab0ff">${ico('trap',1)}Trampa</span>`);if(o.sharp)t.push(`<span style="color:#ffd93d">${ico('axe',1)}Afilado +${o.sharp}</span>`);
  return `<div class="st">${t.join('')}</div>`}
function drawPl(){
  const a=ART.hero,w=a[0]*L.pp,h=a[1]*L.pp,el=$('pl'),gr=$('pground');
  const left=L.lnd?Math.max(10,L.W*.04):Math.max(6,L.W*.04),bottom=L.lnd?L.hb-Math.round(h*.18):L.hb-4;
  el.style.left=left+'px';el.style.bottom=bottom+'px';
  gr.style.width=w*1.4+'px';gr.style.height=w*.3+'px';gr.style.left=(left-w*.2)+'px';gr.style.bottom=(bottom-w*.1)+'px';
  el.innerHTML=heroHTML(L.pp,'spr');
  const pi=$('plinfo');pi.style.left=(left+w+14)+'px';pi.style.bottom=(L.hb+(L.lnd?14:20))+'px';
  pi.innerHTML=`<div class="nm">Tú</div>${hpHTML(run,F?F.block:0,1)}${F?stHTML({fury:F.fury,weak:F.weak,burn:F.pburn,psn:F.psn,th:F.thorns+F.thornsT,trap:F.trap,sharp:F.sharp}):''}`;
}
function playable(){return F.hand.filter(c=>costOf(c)<=F.energy)}
function refresh(){
  const e=$('energy');e.innerHTML=`<span>${F.energy}</span>`;e.classList.toggle('zero',!F.energy);
  $('piles').innerHTML=`<button id="pdraw">Mazo ${F.draw.length}</button> · <span>Descarte ${F.disc.length}</span>`;
  F.hand.forEach(c=>{if(c._el){const w=document.createElement('div');w.innerHTML=cardHTML(c,1);const inner=w.firstChild;c._el.innerHTML=inner.innerHTML;const sel=c._el.classList.contains('sel');c._el.className=inner.className+(costOf(c)>F.energy?' no':' ok')+(sel?' sel':'')}});
  $('endt').classList.toggle('glow',!playable().length);
  const eb=$('eat');eb.textContent=`Carne seca ×${S.jerky}`;eb.disabled=!S.jerky||run.hp>=run.max;
  const r=$('racha');r.classList.toggle('on',F.racha>0);r.textContent=F.racha>=3?`¡Racha ×${F.racha}!`:`Racha ×${F.racha}`;
  drawPl();drawFoe();
}
function layHand(){
  if(!F)return;const hand=$('hand'),W=hand.clientWidth||L.W,n=F.hand.length,cw=L.cw;
  const sp=n>1?Math.min(cw*.92,(W-cw-16)/(n-1)):0,mid=(n-1)/2,rotK=Math.min(5,26/Math.max(1,n));
  F.hand.forEach((c,i)=>{const el=c._el;if(!el)return;const o=i-mid,x=W/2-cw/2+o*sp,y=Math.abs(o)**1.6*3.2;el.style.zIndex=10+i;el._t=`translate(${x}px,${y}px) rotate(${o*rotK}deg)`;if(!el.classList.contains('sel'))el.style.transform=el._t});
}
function drawOne(){
  if(!F.draw.length){if(!F.disc.length)return null;F.tired++;const loss=F.tired;run.hp=Math.max(1,run.hp-loss);banner('Cansancio',`Se acabó tu mazo: barajas el descarte y pierdes ${loss} de vida`,'red');F.draw=shuffle(F.disc);F.disc=[]}
  return F.draw.pop();
}
function deal(n){
  let k=0;
  for(let i=0;i<n;i++){
    if(F.hand.length>=10)break;const c=drawOne();if(!c)break;F.hand.push(c);
    const w=document.createElement('div');w.innerHTML=cardHTML(c,1);const el=w.firstChild;c._el=el;
    el.style.transform=`translate(-${L.cw}px,${L.cw}px) rotate(-30deg) scale(.6)`;el.style.opacity='0';$('hand').appendChild(el);
    const d=k++*70;setTimeout(()=>{el.style.opacity='';layHand();sfx.deal()},40+d);
  }
}
function envTick(who){
  const e=F.env;if(!e)return;const every3=F.turn%3===0;const p=$('pl'),fe=$('foe'),f=foe();
  if(who==='p'&&e==='viento'&&every3){deal(1);banner('Viento del bosque','Robas 1 carta más')}
  if(who==='p'&&e==='ventisca'&&every3){F.block=0;f.block=0;run.hp=Math.max(1,run.hp-2);hitFoe(f,2,1);pop(p,'-2','#9ae0ff');banner('Ventisca','Los dos pierden el bloqueo y reciben 2')}
  if(who==='p'&&e==='ceniza'&&every3){F.pburn+=3;f.burn+=3;banner('Lluvia de ceniza','Los dos reciben Quema 3','red')}
  if(who==='e'&&e==='tambores'){f.fury++;pop(fe,'+1 Furia','#ff8c1a')}
  if(who==='p'&&e==='avalancha'){run.hp=Math.max(1,run.hp-3);hitFoe(f,3,1);pop(p,'-3','#9ae0ff');sparks(p,'#e8f4ff',8)}
  if(who==='p'&&e==='erupcion'){F.pburn+=2;f.burn+=2;sparks(fe,'#ff8c1a',8)}
}
function startTurn(){
  if(!F)return;
  F.turn++;if(F.turn>1&&!F.keep)F.block=0;F.keep=0;F.thornsT=0;F.played=0;F.free=0;
  if(iv('costillas'))F.block+=1+2*iv('costillas');
  const p=$('pl');
  if(F.psn){const d=Math.max(0,F.psn-iv('ambar'));run.hp=Math.max(1,run.hp-d);pop(p,'-'+d,'#7dff4a');sparks(p,'#7dff4a',10);sfx.poison();F.psn=Math.max(0,F.psn-1)}
  if(F.pburn){run.hp=Math.max(1,run.hp-F.pburn);pop(p,'-'+F.pburn,'#ffd93d');sparks(p,'#ff8c1a',10);F.pburn--}
  F.racha=iv('colmillos');F.hitT=0;
  F.energy=Math.max(0,(S.lv.totem>=3?4:3)+F.extraE-(F.turn%2||TP('en3')?0:1)+(F.turn===1&&TP('en1')?1:0)+(F.turn===1?(S.lv.totem>=1?1:0)+(iv('sol')>=3?2:iv('sol')?1:0):0)-F.sap);F.sap=0;
  const n=(S.lv.totem>=2?6:5)+(F.turn===1?(TP('en2')?1:0)+iv('plumas')+(iv('sol')>=2?1:0):0)-F.thief;F.thief=0;
  banner('Tu turno','');
  deal(n);envTick('p');refresh();busy=false;checkAuto();
}
function checkAuto(){clearTimeout(F._auto);if(!F||busy)return;if(!playable().length){F._auto=setTimeout(()=>{if(F&&!busy&&!playable().length)$('endt').click()},1100)}}
function rectOf(el){return el.getBoundingClientRect()}
function pop(at,txt,col){const r=rectOf(at);const p=document.createElement('div');p.className='pop';p.style.color=col;p.textContent=txt;p.style.left=(r.left+r.width/2)+'px';p.style.top=(r.top+r.height*.2)+'px';$('fx').appendChild(p);setTimeout(()=>p.remove(),900)}
function sparks(at,col,n=10){const r=rectOf(at);for(let i=0;i<n;i++){const p=document.createElement('div');p.className='spk';const a=Math.random()*Math.PI*2,d=40+Math.random()*70;p.style.background=col;p.style.left=(r.left+r.width/2)+'px';p.style.top=(r.top+r.height*.45)+'px';p.style.setProperty('--dx',Math.cos(a)*d+'px');p.style.setProperty('--dy',Math.sin(a)*d+'px');$('fx').appendChild(p);setTimeout(()=>p.remove(),600)}}
function flash(col){const f=$('flash');f.style.background=col;anim(f,'go')}
async function hitstop(ms=70){$('fight').classList.add('freeze');await wait(ms);$('fight').classList.remove('freeze')}
function flyCard(el,to){
  const r=rectOf(el),t=rectOf(to);const cl=el.cloneNode(true);cl.classList.add('flyc');cl.style.left=r.left+'px';cl.style.top=r.top+'px';cl.style.transform='none';cl.style.transition='none';$('fx').appendChild(cl);
  const dx=t.left+t.width/2-(r.left+r.width/2),dy=t.top+t.height/2-(r.top+r.height/2);
  const a=cl.animate?cl.animate([{transform:'translate(0,-20px) scale(1.1) rotate(0)',opacity:1},{transform:`translate(${dx}px,${dy}px) scale(.35) rotate(${dx>0?25:-25}deg)`,opacity:.2}],{duration:230,easing:'cubic-bezier(.5,0,.9,.6)'}):null;
  return new Promise(res=>{if(a)a.onfinish=()=>{cl.remove();res()};setTimeout(()=>{cl.remove();res()},300)});
}
function hitFoe(f,amt,pierce){
  const el=$('foe');let a=amt;if(f.block&&!pierce){const b=Math.min(f.block,a);f.block-=b;a-=b}
  f.hp-=a;anim(el.querySelector('.spr'),'hit');pop(el,a?'-'+a:'Bloqueó',a?'#ff5a5a':'#3ab0ff');sparks(el,a?'#ffd93d':'#3ab0ff',a>=12?16:9);
  if(amt>=14){sfx.big();anim($('fight'),'shake');flash('#fff');hitstop(90)}else{sfx.hit();if(a)hitstop(45)}
  if(f.hp<0)f.hp=0;
}
async function checkPhase(f){
  const p=f.d.p2;if(!p||f.phase>1||f.hp<=0||f.hp>f.max*p.at)return;
  f.phase=2;f.emax++;f.deck.push(...p.add);shuffle(f.deck);F.env=p.env;drawEnv();banner(p.txt,ENV[p.env].n+': '+ENV[p.env].d,'red');anim($('fight'),'shake');flash('#ff3d4a');await wait(900);
}
async function foeDown(){
  const el=$('foe');sparks(el,'#ff3d4a',18);sparks(el,'#ffd93d',12);el.classList.add('die');sfx.big();flash('#fff');
  await wait(600);
  if(F.cur+1<F.foes.length){F.cur++;drawFoe(true);sfx.card();banner('¡Otro más!',foe().d.n);await wait(450);return false}
  return true;
}
$('hand').addEventListener('pointerover',e=>{const el=e.target.closest('.card');if(!el||!el._t)return;el.classList.add('sel');el.style.transform=el._t+` translateY(-${Math.round(L.cw*.28)}px) scale(1.08)`});
$('hand').addEventListener('pointerout',e=>{const el=e.target.closest('.card');if(!el||!el._t||el.contains(e.relatedTarget))return;el.classList.remove('sel');el.style.transform=el._t});
$('hand').addEventListener('click',async e=>{
  const el=e.target.closest('.card');if(!el||busy||!F)return;
  const i=F.hand.findIndex(c=>c._el===el);if(i<0)return;
  const c=F.hand[i],d=CARDS[c.id],v=c.up?d.u:d.v,cost=costOf(c);
  if(cost>F.energy){anim(el,'shake');anim($('energy'),'no');sfx.no();return}
  busy=true;clearTimeout(F._auto);F.energy-=cost;if(F.free&&d.c>0)F.free=0;sfx.card();
  F.hand.splice(i,1);el.style.visibility='hidden';layHand();
  const tgt=d.t==='atk'||c.id==='incendio'?$('foe'):$('pl');
  await flyCard(el,tgt);el.remove();c._el=null;
  const f=foe(),p=$('pl');
  if(d.t==='atk'){
    anim(p,'lungeU');
    if(c.id==='lanza'&&f.block){f.block=0;f.keep=0;pop($('foe'),'¡Rompe!','#ffd93d')}
    const hits=c.id==='doble'||c.id==='lluvia'?v[1]:1;
    for(let h=0;h<hits;h++){const base=c.id==='embestida'?F.block+v[0]:c.id==='frenesi'?v[0]*(F.played+1):v[0];hitFoe(f,dmgOut(base,c.id));F.hitT=1;drawFoe();if(f.hp<=0)break;if(hits>1)await wait(140)}
    if(c.id==='antorcha')f.burn+=v[1];if(c.id==='boleadora')f.weak+=v[1];if(c.id==='hacha'){F.block+=v[1];sfx.block()}if(c.id==='piedra')deal(v[1]);
  }else{
    if(d.t==='def'){if(c.id!=='trampa'){F.block+=v[0];sfx.block();pop(p,'+'+v[0],'#3ab0ff');sparks(p,'#3ab0ff',8)}if(c.id==='esquiva')deal(v[1]);if(c.id==='contra')F.thornsT+=v[1];if(c.id==='muralla')F.keep=1;if(c.id==='trampa'){F.trap=v[0];pop(p,'Trampa lista','#3ab0ff')}}
    if(c.id==='cardo'){F.thorns+=v[0];pop(p,'Espinas '+F.thorns,'#4ee07a')}
    if(c.id==='grito'||c.id==='rugido'){F.fury+=v[0];pop(p,'+'+v[0]+' Furia','#ff8c1a');sparks(p,'#ff8c1a',10)}
    if(c.id==='asado'||c.id==='hierbas'){run.hp=Math.min(run.max,run.hp+v[0]);sfx.heal();pop(p,'+'+v[0],'#4ee07a');sparks(p,'#4ee07a',10);if(c.id==='hierbas'&&F.psn){F.psn=0;pop(p,'Sin veneno','#7dff4a')}}
    if(c.id==='danza')deal(v[0]);
    if(c.id==='tambor'){F.free=1;pop(p,'Próxima gratis','#ffd93d')}
    if(c.id==='afilar'){F.sharp+=v[0];pop(p,'Garrotazos +'+v[0],'#ffd93d')}
    if(c.id==='ojo'){f.seen=1;deal(v[0]);sfx.flip()}
    if(c.id==='incendio'){f.burn+=v[0];pop($('foe'),'Quema '+v[0],'#ffd93d');sparks($('foe'),'#ff8c1a',14)}
    if(c.id==='totem'){F.extraE+=v[0];pop(p,'+1 energía por turno','#ffd93d')}
    if(c.id==='pintura'){F.racha+=v[0]-1;deal(v[1])}
    if(c.id==='maldicion'){pop(p,'Maldición fuera','#c45aff')}
  }
  F.racha++;F.played++;sfx.combo(F.racha);anim($('racha'),'bump');
  (d.ex?F.exh:F.disc).push(c);
  if(F.free&&c.id==='tambor'){F.hand.forEach(x=>{})}
  refresh();
  await checkPhase(f);
  if(f.hp<=0){const done=await foeDown();if(done)return winFight();refresh()}
  busy=false;checkAuto();
});
async function discardHand(){
  const els=F.hand.map(c=>c._el).filter(Boolean);
  els.forEach(el=>{el.style.transition='transform .3s ease-in,opacity .3s';el.style.transform=`translate(${L.W}px,${L.cw}px) rotate(40deg) scale(.5)`;el.style.opacity='0'});
  F.disc.push(...F.hand.map(c=>{c._el=null;return c}));F.hand=[];await wait(300);els.forEach(el=>el.remove());
}
async function foePlay(f,cid,c,p,el){
  if(c.a){
    const hits=c.x||1,dm=foeDmg(f,c.a);
    for(let h=0;h<hits;h++){
      anim(el,'lungeD');await wait(130);
      if(F.trap){pop(p,'¡Trampa!','#3ab0ff');hitFoe(f,F.trap,1);F.trap=0;drawFoe();if(f.hp<=0)break;continue}
      let a=dm;if(F.block){const b=Math.min(F.block,a);F.block-=b;a-=b}
      run.hp-=a;anim(p.querySelector('.spr'),'hit');pop(p,a?'-'+a:'Bloqueado',a?'#ff5a5a':'#3ab0ff');sparks(p,a?'#ff3d4a':'#3ab0ff',a?12:8);a?sfx.hurt():sfx.block();
      if(a>=10){anim($('fight'),'shake');flash('#ff3d4a')}
      if(c.drain&&a){f.hp=Math.min(f.max,f.hp+a);pop(el,'+'+a,'#4ee07a')}
      const th=F.thorns+F.thornsT;if(th&&run.hp>0){await wait(90);hitFoe(f,th,1);drawFoe();if(f.hp<=0)break}
      drawPl();if(run.hp<=0)break;if(hits>1)await wait(200);
    }
    f.charge=0;
  }
  if(f.hp>0){
    if(c.b){f.block+=c.b;if(c.keep)f.keep=1;sfx.block();pop(el,'+'+c.b,'#3ab0ff')}
    if(c.fu){f.fury+=c.fu;pop(el,'+'+c.fu+' Furia','#ff8c1a');sparks(el,'#ff8c1a',10)}
    if(c.wk){F.weak+=c.wk;pop(p,'Débil','#c45aff');sparks(p,'#c45aff',10)}
    if(c.heal){f.hp=Math.min(f.max,f.hp+c.heal);pop(el,'+'+c.heal,'#4ee07a');sfx.heal()}
    if(c.chg){f.charge=1;pop(el,'¡Carga!','#ff3d4a');sparks(el,'#ff3d4a',10)}
    if(c.psn){F.psn+=c.psn;pop(p,'Veneno '+F.psn,'#7dff4a');sparks(p,'#7dff4a',12);sfx.poison()}
    if(c.brn){F.pburn+=c.brn;pop(p,'Quema '+c.brn,'#ffd93d');sparks(p,'#ff8c1a',12)}
    if(c.sap){F.sap=1;pop(p,'-1 energía','#ffd93d')}
    if(c.thief){F.thief=1;pop(p,'Te roba 1 carta','#ffd93d')}
    if(c.curse){run.deck.push(mkCard('maldicion'));F.disc.push(mkCard('maldicion'));pop(p,'¡Maldición!','#c45aff');sfx.poison()}
    if(f.weak)f.weak--;
    f.disc.push(cid);foeDraw(f);
  }
}
async function showEnemyCard(c,f){const ec=$('ecard');ec.innerHTML=ecHTML(c,f,1);ec.className='ecard on';sfx.flip();await wait(650);ec.className='ecard go';await wait(260);ec.className='ecard';$('elast').innerHTML=`Jugó: <b>${c.n}</b>`}
$('endt').onclick=async()=>{
  if(busy||!F)return;busy=true;clearTimeout(F._auto);
  await discardHand();if(F.weak)F.weak--;refresh();
  banner('Turno rival','');await wait(350);
  const p=$('pl'),f=foe(),el=$('foe');
  if(!f.keep)f.block=0;f.keep=0;envTick('e');
  if(f.burn){hitFoe(f,f.burn,1);f.burn--;drawFoe();await wait(320);if(f.hp<=0){const done=await foeDown();if(done)return winFight();await wait(150);return startTurn()}}
  f.en=Math.min(f.emax+2,f.en+f.emax);let plays=0;
  while(f.hp>0&&run.hp>0&&plays<3&&f.next&&ecCost(EC[f.next])<=f.en){
    const cid=f.next,c=EC[cid];f.en-=ecCost(c);plays++;drawFoe();
    await showEnemyCard(c,f);await foePlay(f,cid,c,p,el);drawFoe();drawPl();
    if(plays>1)pop(el,'¡Combo x'+plays+'!','#ff3d4a');
    await checkPhase(f);await wait(180);
  }
  if(!plays){pop(el,'Junta energía','#ffd93d');await wait(500)}
  drawFoe();drawPl();
  if(run.hp<=0){run.hp=0;drawPl();await wait(600);return loseFight()}
  await checkPhase(f);
  if(f.hp<=0){const done=await foeDown();if(done)return winFight();await wait(150)}
  await wait(200);startTurn();
};
$('eat').onclick=()=>{if(busy||!F||!S.jerky||run.hp>=run.max)return;S.jerky--;save();run.hp=Math.min(run.max,run.hp+12);sfx.heal();pop($('pl'),'+12','#4ee07a');sparks($('pl'),'#4ee07a',12);refresh()};
$('piles').addEventListener('click',e=>{if(e.target.id==='pdraw'&&F)showDeck('Lo que queda en tu mazo',null,[...F.draw].sort((a,b)=>a.id<b.id?-1:1))});
function winFight(){
  clearInterval(window._tick);
  const secs=Math.round((Date.now()-F.t0)/1000),fast=secs<=30,t=TERR[run.t];
  const l={c:0,m:0,p:0,h:0};
  F.foes.forEach(f=>{const d=f.d,mul=d.boss?3:d.el?2:1;if(d.k==='a'){l.c+=(3+R(3))*mul;if(Math.random()<.3||d.el||d.boss)l.h+=d.boss?3:d.el?2:1}else{l.m+=(2+R(3))*mul;l.p+=(2+R(3))*mul;if(d.el||d.boss)l.h+=2}});
  const mult=t.lm*(1+.25*S.lv.despensa)*(fast?1.5:1)*(1+.2*(run.asc||0));RES.forEach(([k])=>l[k]=Math.round(l[k]*mult));addLoot(l);
  if(TP('be1'))l.c=Math.round(l.c*1.25);const heal=(S.lv.choza>=2?6:0)+(iv('ambar')?3+2*iv('ambar'):0)+(TP('su2')?4:0);if(heal)run.hp=Math.min(run.max,run.hp+heal);
  const type=F.type;const it=type==='el'?(Math.random()<.5?dropItem(Math.min(2,run.t+1)):null):type==='boss'?dropItem(2):null;
  F.hand.forEach(c=>c._el&&c._el.remove());clearTimeout(F._auto);F=null;sfx.win();
  const head=`<h2>¡Cacería ganada!</h2><p>Tiempo ${Math.floor(secs/60)}:${String(secs%60).padStart(2,'0')}</p>${fast?'<p class="tag">¡Caza veloz! Botín ×1.5</p>':''}<div class="loot">${resLine(l)}</div>${heal?`<p style="color:#4ee07a">Curas ${heal} de vida</p>`:''}`;
  const after=()=>{if(type==='boss'){const o=ov(head+'<button class="big" id="ok">Volver con la tribu</button>','win');o.onclick=e=>{if(e.target.id==='ok')endRun(true)};return}cardChoice(head,'win',nextStep)};
  it?itemPop(it,after):after();
}
function loseFight(){clearInterval(window._tick);F.hand.forEach(c=>c._el&&c._el.remove());clearTimeout(F._auto);F=null;endRun(false)}

/* ---------- boot ---------- */
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{layout();if($('village').classList.contains('on'))drawVillage();if(F)land($('fland'),TERR[run.t],'fight');if(run&&$('map').classList.contains('on'))drawMap()},120)});
function start(d){
  S=Object.assign(fresh(),(d&&d.save)||load()||{});const f=fresh();S.lv=Object.assign(f.lv,S.lv);S.res=Object.assign(f.res,S.res);S.eq=Object.assign(f.eq,S.eq);
  if(!S.items||!S.items.includes('garrote'))S.items=['garrote',...(S.items||[])];S.ilv=S.ilv||{};S.jerky=S.jerky||0;S.asc=S.asc||0;S.ascMax=S.ascMax||0;
  muted=!!S.mute;layout();show('title');
  drawTitleRes();const t=$('tland');land(t,TERR[0],'vill');$('thero').innerHTML=frontHTML(Math.max(3,Math.min(8,Math.floor(Math.min(innerWidth,innerHeight)*.42/44))));
}
const imgs=Object.keys(ART).map(n=>new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=SRC(n)}));
Promise.race([Promise.all(imgs),wait(4000)]).then(()=>window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{}));
}
