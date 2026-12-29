const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),src=fs.readFileSync(path.join(root,'src/game.js'),'utf8');
const a=src.indexOf('const V19_PIXEL_FX'),b=src.indexOf('function drawFoe(enter)',a);
assert(a>=0&&b>a);
const {v19FxBounds,v19FxStatusDiff,V19_PIXEL_FX}=new Function(src.slice(a,b)+';return {v19FxBounds,v19FxStatusDiff,V19_PIXEL_FX}')();
const base={hp:48,poison:0,burn:0,fury:0,charge:0};
assert.equal(v19FxStatusDiff(null,base),null);
for(const [stat,key] of [['poison','poison'],['burn','burn'],['fury','fury'],['charge','fury'],['hp','gold']]){
 assert.equal(v19FxStatusDiff(base,{...base,[stat]:base[stat]+1}),key);
}
assert.equal(v19FxStatusDiff(base,base),null);
assert.equal(v19FxStatusDiff(base,{...base,hp:42}),null);
assert.equal(v19FxStatusDiff({...base,poison:2},{...base,poison:1}),null);
for(const width of [320,360,390,430]){
 for(const ratio of [.38,.42]){
  const r={left:12,top:220,bottom:410,width:width*ratio,height:190};
  const f=v19FxBounds(r);assert(f.size<=96&&f.y-f.size/2>=r.top+r.height*.54&&f.y+f.size/2<=r.bottom);
  assert(f.x-f.size/2>=r.left&&f.x+f.size/2<=r.left+r.width);
 }
}
for(const k of [...V19_PIXEL_FX,'ice'])assert(fs.existsSync(path.join(root,'art/v19/fx-'+k+'.webp')));
assert.equal(v19FxBounds({width:0,height:0}),null);
assert(!V19_PIXEL_FX.includes('mud'));
console.log('V19 efectos: estados, disparadores, caja inferior segura, 6 recursos, lodo excluido; sin navegador.');
