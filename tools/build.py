#!/usr/bin/env python3
"""Arma index.html metiendo src/game.css y src/game.js dentro del HTML (el juego es un solo archivo).
uso: python3 tools/build.py   (desde la raíz del repo)"""
import os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s=open(os.path.join(R,'index.html')).read()
css=open(os.path.join(R,'src/game.css')).read();js=open(os.path.join(R,'src/game.js')).read()
a=s.index('<style>')+7;b=s.index('</style>');s=s[:a]+'\n'+css+'\n'+s[b:]
a=s.rindex('<script>')+8;b=s.rindex('</script>');s=s[:a]+'\n'+js+'\n'+s[b:]
open(os.path.join(R,'index.html'),'w').write(s);print('index.html listo')
