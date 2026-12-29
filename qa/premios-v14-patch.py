from pathlib import Path
import sys
p=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'index.html'
s=p.read_text()
def rep(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
rep("""+'</button></div></div>','detail');""","""+'</button></div></div>','detail'+(back?' v14p-reward-detail':''));""")
a='</p>${fast?'
rep(a,'</p><div class="v14p-stage">Etapa ${run.step+1} · ${turns} ${turns===1?\'turno\':\'turnos\'} · ${Math.floor(secs/60)}:${String(secs%60).padStart(2,\'0\')}</div>${fast?')
css=Path(__file__).with_name('premios-v14.css').read_text()
rep('</head>','<style id="v14-premios">\n'+css+'\n</style></head>')
p.write_text(s)
