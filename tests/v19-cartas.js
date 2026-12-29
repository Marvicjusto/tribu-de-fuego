// Pruebas de las reglas propias de la rama. Ejecutar: node tests/v19-cartas.js
// Lee funciones reales del código, sin depender de index.html compilado.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require('node:path').join(__dirname,'../src/game.js'),'utf8');
const chunk=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const ctx=vm.createContext({console,Math,document:{body:null},setTimeout(){},SRC:n=>n,save(){},newCardsUnlocked:()=>[],RES:[['c'],['m'],['p'],['h']]});
vm.runInContext(chunk('const CARDS=','// enemy cards:')+'\nlet S={col:null,lv:{taller:0},res:{h:12}},run=null;\n'+chunk('function v19favor(','function addLoot('),ctx);
const test=s=>vm.runInContext(s,ctx);
assert.equal(test('v19deck().length'),10);
assert.equal(test('v19validDeck(V19_BASE)'),true);
assert.equal(test('S.col.garrote=99; v19col().garrote'),3);
assert.equal(test('v19validDeck(["garrote","garrote","garrote","garrote",...V19_BASE.slice(4)])'),false);
assert.equal(test('v19learnable("v19quemar")'),false);
assert.equal(test('v19learnable("v19rastrear")'),true);
test('run={deck:[{id:"lanza"},{id:"v19rastrear"}]};v19sweep()');
assert.equal(test('S.col.v19rastrear'),undefined,'migración V18 no concede cartas');
test('run.deck.push({id:"v19rastrear"});v19sweep();v19sweep()');
assert.equal(test('S.col.v19rastrear'),1,'premio idempotente');
test('run.deck.push(...Array.from({length:5},()=>({id:"v19quemar"})));v19sweep()');
assert.equal(test('S.col.v19quemar'),2,'tope de raras');
test('run.nodeRes="p"; var loot={c:10,m:10,p:10,h:10};v19favor(loot);v19favor(loot)');
assert.equal(test('loot.p'),20,'recurso favorecido una sola vez');
assert.equal(test('loot.c+loot.m+loot.p+loot.h'),41,'conserva total salvo el +1 previsto');
vm.runInContext(`let F={lastT:'atk',draw:[],hand:[],disc:[],block:0,energy:1};
const EC={mord:{n:'Mordisco'}},sfx=new Proxy({},{get:()=>()=>{}}),
pop=()=>{},sparks=()=>{},drawFoe=()=>{},drawPl=()=>{},lawBurn=()=>{},vfxSpark=()=>{},$=()=>null;
const foeQ=f=>f.queue,foeTake=f=>f.deck.pop();let dealt=[];
const deal=(n,tag)=>dealt.push([n,tag]);`+chunk('function v19play(','async function discardHand('),ctx);
test('var f={hp:12,burn:0,queue:["mord"],deck:[],disc:[]};v19play({id:"v19quemar"},[2],f,null,[])');
assert.equal(test('f.exh[0]'),'mord');assert.equal(test('f.disc.length'),0);assert.equal(test('f.burn'),2);
test('run={deck:[{id:"v19cicuta"}]};v19play({id:"v19rastrear"},[2],f,null,[])');
assert.equal(test('dealt[0][1]'),'veneno');
console.log('V19 cartas: colección, límites, migración, economía, quemar y rastrear OK');
