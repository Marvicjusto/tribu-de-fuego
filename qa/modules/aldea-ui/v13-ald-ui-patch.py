"""Composable scope: title and village overlays only; never copies a base over other modules."""
from pathlib import Path
import argparse
arg=argparse.ArgumentParser();arg.add_argument('index',nargs='?',type=Path,default=Path(__file__).resolve().parents[1]/'index.html');arg.add_argument('--output',type=Path);args=arg.parse_args()
src=args.index.read_text();css=(Path(__file__).parent/'v13-ald-ui.css').read_text()
assert 'V13_ALD_UI_BEGIN' not in src,'already patched'
def exactly(s,a,b):
 assert s.count(a)==1,(a,s.count(a))
 return s.replace(a,b,1)
def block(s,start,end,fn):
 a=s.index(start);b=s.index(end,a+len(start));return s[:a]+fn(s[a:b])+s[b:]
src=exactly(src,'<section class="scr" id="title">','<section class="scr v13-title" id="title">')
src=exactly(src,'function drawTitleRes(){document.querySelector(\'#title .tplay\').textContent=S.active?\'CONTINUAR\':\'JUGAR\';const r=$(\'tres\');if(r)r.innerHTML=resLine(Object.fromEntries(RES.map(([k])=>[k,S.res[k]||\'0\'])))}',
'''function drawTitleRes(){const b=document.querySelector('#title .tplay');b.textContent=S.active?'CONTINUAR':'JUGAR';b.dataset.resume=String(!!S.active);const r=$('tres');if(r){r.innerHTML=resLine(Object.fromEntries(RES.map(([k])=>[k,S.res[k]||'0'])));r.querySelectorAll('span').forEach((e,i)=>{e.dataset.digits=Math.min(4,String(S.res[RES[i][0]]||0).length);e.setAttribute('aria-label',(S.res[RES[i][0]]||0)+' '+RES[i][2])})}}''')
def equipment(s):
 s=exactly(s,'<div class="inv"><div class="pan"><div class="doll">','<div class="inv"><div class="pan v13-doll"><div class="doll">')
 return exactly(s,'id="ovx">Listo</button>`);','id="ovx">Listo</button>`,\'v13-ald-ui v13-equipment\');')
src=block(src,'function equipScreen(open,after){','function itemPop(',equipment)
def tree(s):
 s=exactly(s,'const o=ov(`<div class="tabs">','const o=ov(`<h2 class="v13-tree-title">Árbol de la tribu</h2><div class="tabs">')
 return exactly(s,'id="ovx">Volver</button></div></div>`);','id="ovx">Volver</button></div></div>`,\'v13-ald-ui v13-tree\');')
src=block(src,'function treeScreen(after,active=false','const AM=()=>',tree)
# Tree header is portrait only. Do not alter horizontal.
css+='\nbody.land #ov.v13-tree>.v13-tree-title{display:none}\n'
src=block(src,'function matScreen(){','const uxResNames=',lambda s: exactly(s,'id="backMat" class="btn cy">Volver</button>\');','id="backMat" class="btn cy">Volver</button>\',\'v13-ald-ui v13-mats\');'))
src=block(src,'function uxVillageIntro(force=false){','function uxToast(',lambda s: exactly(s,'¡Entendido!</button></div>\');','¡Entendido!</button></div>\',\'v13-ald-ui v13-intro\');'))
src=block(src,"$('settings').onclick=()=>","/* ---------- equipment ---------- */",lambda s: exactly(s,'id="ovx">Cerrar</button></div>\');','id="ovx">Cerrar</button></div>\',\'v13-ald-ui v13-settings\');'))
src=block(src,'function resetAll(){','function drawTitleRes()',lambda s: exactly(s,",\'lose\');",",\'lose v13-ald-ui v13-reset\');"))
src=src.replace('</style>',css+'\n</style>',1)
(args.output or args.index).write_text(src)
print('V13 ALD UI patch OK:',args.output or args.index)
