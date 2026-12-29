from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from PIL import Image
import threading,io,math
class S(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory='visual-v11',**k)
 def log_message(self,*a):pass
 def copyfile(self,*a):
  try:super().copyfile(*a)
  except(BrokenPipeError,ConnectionResetError):pass
h=ThreadingHTTPServer(('127.0.0.1',0),S);threading.Thread(target=h.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{h.server_port}/';out=Path('capturas-v11')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(Path('../qa-v5-tools/chrome').resolve()),args=['--disable-gpu'])
 p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='no-preference')
 err=[];p.on('pageerror',lambda e:err.append(str(e)))
 p.add_init_script("""window.audios=[];const A=window.Audio;window.Audio=function(src){let a=new A(src);audios.push(a);return a};window.Audio.prototype=A.prototype""")
 p.goto(url);p.locator('.tplay').tap();p.locator('#uxIntroOk').tap();p.wait_for_timeout(650)
 assert p.evaluate("audios.some(a=>a.src.endsWith('aldea.ogg')&&!a.paused&&a.currentTime>0)")
 p.locator('#go').tap();p.wait_for_timeout(650);assert p.evaluate("audios.some(a=>a.src.endsWith('bosque.ogg')&&!a.paused&&a.currentTime>0)")
 cards=['brasa','avivar','lanza_ignea','ascendente','rugido_cazador','torbellino','guardia','pua','fortaleza','martillo_esquirlas']
 p.evaluate("cards=>{let s=JSON.parse(localStorage.tribu_fuego_v1);s.active.run.deck=cards.map(id=>({id,up:false}));localStorage.tribu_fuego_v1=JSON.stringify(s)}",cards)
 p.reload();p.locator('.tplay').tap();p.locator('#mdeck').tap();p.set_viewport_size({'width':1000,'height':900});p.wait_for_timeout(800)
 assert p.locator('.grid .card').count()==10
 p.screenshot(path=out/'V11-catalogo-10-artes.jpg',quality=93)
 p.locator('#ovx').tap();p.set_viewport_size({'width':390,'height':844});p.wait_for_timeout(300)
 p.locator('#mapw .now .disc').first.tap();p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(900)
 p.evaluate("""()=>{let s=JSON.parse(localStorage.tribu_fuego_v1);s.active.fight.hand=[{id:'garrote',up:false},{id:'cuero',up:false},{id:'lanza_ignea',up:false},{id:'brasa',up:false},{id:'piedra',up:false}];s.active.fight.energy=3;s.active.fight.foes[0].hp=45;s.active.fight.foes[0].max=45;localStorage.tribu_fuego_v1=JSON.stringify(s)}""")
 p.reload();p.locator('.tplay').tap();p.wait_for_selector('#hand .card.ok');p.wait_for_timeout(1000)
 def current():return p.evaluate("JSON.parse(localStorage.tribu_fuego_v1).active.fight")
 original=current()
 card=p.locator('#hand .card').nth(2)
 pt=card.evaluate("""el=>{let r=el.getBoundingClientRect();for(let x=r.left+r.width*.32;x<r.right-5;x+=5){let y=r.top+r.height*.56;if(document.elementFromPoint(x,y)?.closest('.card')===el)return [x,y]}}""")
 assert pt
 x,y=pt;frames=[]
 def take():frames.append(Image.open(io.BytesIO(p.screenshot())).convert('RGB').resize((320,692),Image.Resampling.LANCZOS))
 take();p.touchscreen.tap(x,y);p.wait_for_timeout(200)
 assert current()['energy']==original['energy'] and current()['hand']==original['hand']
 take()
 card=p.locator('#hand .sel');r=card.bounding_box();x=r['x']+r['width']*.5;y=r['y']+r['height']*.58
 cd=p.context.new_cdp_session(p);cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
 for j in range(14):
  xx=x+math.sin(j*.4)*32;yy=y-(j+1)*24
  cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':xx,'y':yy}]});p.wait_for_timeout(65);take()
 assert p.locator('.moving.aim').count()==1
 cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 for _ in range(9):p.wait_for_timeout(80);take()
 p.wait_for_function("()=>JSON.parse(localStorage.tribu_fuego_v1).active.fight.played===1");assert current()['energy']==1
 frames[0].save(out/'V11-movimiento-y-ataque.gif',save_all=True,append_images=frames[1:],duration=120,loop=0,optimize=True)
 p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(600)
 a=p.locator('#plinfo').bounding_box();z=p.locator('#foeinfo').bounding_box();assert abs(a['y']-z['y'])<1
 assert not err,err
 print('Catálogo, audio, toque sin jugar, arrastre único, rotación PASS',flush=True)
 b.close()
h.shutdown()
