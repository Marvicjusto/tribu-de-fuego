from pathlib import Path
p=Path('index.html')
s=p.read_text()
s=s.replace('content="v16-cinematica"','content="v17-proporciones"',1)
# Preserve the original layout coordinate system, including background cutouts and tile hitboxes.
s=s.replace("sc.innerHTML=BLD.map(b=>{","sc.innerHTML='<div class=\"v17-sceneComposition\">'+BLD.map(b=>{",1)
s=s.replace("src=\"art/v12/scene_hero.webp\"></div>';","src=\"art/v12/scene_hero.webp\"></div></div>';",1)
assert 'v17-sceneComposition' in s and 'scene_hero.webp"></div></div>' in s
# Cartography: same scale on both axes; paths/nodes stay aligned within map.
a=""" const width=geoZoom?Math.min(W,H*(portrait?.5:.61)):W;
 const height=geoZoom?H:(portrait?Math.max(W*2.37,H*1.74):Math.max(W*1.94,H*1.65));"""
b=""" const ratio=portrait?512/1024:508/1024;
 const width=geoZoom?Math.min(W,H*ratio):Math.max(W,H*ratio);
 const height=width/ratio;"""
assert a in s
s=s.replace(a,b,1).replace("world.style.top=-offset+'px';","world.style.top=(geoZoom?(H-height)/2:-offset)+'px';",1)
s=s.replace("box.style.height=(H/height*100)+'%'","box.style.height=Math.min(100,H/height*100)+'%'",1)
# Draw each background in a single, uniform scale; ground stays anchored.
a="""  const scale=Math.max(W/iw,horizon/cut),sw=W/scale,sh=horizon/scale,sx=(iw-sw)/2;
  c.drawImage(im,sx,cut-sh,sw,sh,0,0,W,horizon);
  // Use the same horizontal crop for the floor, continuous at the edge.
  const floorEnd=cv.id==='vland'?$('scene').getBoundingClientRect().bottom+45:L.free+66;
  const depth=Math.min(H-horizon,Math.max(1,floorEnd-horizon));
  c.fillStyle='#1b111b';c.fillRect(0,horizon,W,H-horizon);
  c.drawImage(im,sx,cut,sw,ih-cut,0,horizon,W,depth);"""
b="""  // Uniform crop: align the ground without stretching the image separately.
  const floorEnd=cv.id==='vland'?$('scene').getBoundingClientRect().bottom+45:L.free+66;
  const depth=Math.min(H-horizon,Math.max(1,floorEnd-horizon));
  const scale=Math.max(W/iw,horizon/cut,depth/(ih-cut));
  c.fillStyle='#1b111b';c.fillRect(0,0,W,H);
  c.save();c.beginPath();c.rect(0,0,W,horizon+depth);c.clip();
  c.drawImage(im,(W-iw*scale)/2,horizon-cut*scale,iw*scale,ih*scale);c.restore();"""
assert a in s;s=s.replace(a,b,1)
# Replace the generic web controls by existing illustrated fantasy plaques.
a="""#introV16 .introSkip,#introV16 .introStart{position:absolute;z-index:2;font-family:inherit;text-transform:uppercase;color:#fff1d0;font-weight:800;border:1px solid #be935f;border-radius:8px;background:rgba(27,17,10,.8);box-shadow:0 2px 14px #0008;text-shadow:0 1px 2px #000;padding:12px 20px;cursor:pointer;letter-spacing:.06em}
#introV16 .introSkip{right:max(14px,env(safe-area-inset-right));top:max(14px,env(safe-area-inset-top));font-size:12px}
#introV16 .introStart{left:50%;top:75%;transform:translate(-50%,-50%);font-size:15px;white-space:nowrap}"""
b="""#introV16 .introSkip,#introV16 .introStart{position:absolute;z-index:2;font:900 14px/1 V12Nunito,sans-serif;text-transform:uppercase;color:#ffedbd;border:0;border-radius:0;background-color:transparent;background-position:center;background-size:contain;background-repeat:no-repeat;box-shadow:none;filter:drop-shadow(0 3px 4px #100a0b);padding:0;cursor:pointer;letter-spacing:0;text-shadow:0 2px #422018;touch-action:manipulation}
#introV16 .introSkip{right:max(10px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top));width:126px;height:44px;background-image:url(art/u_brown.webp);font-size:12px}
#introV16 .introStart{left:50%;bottom:max(22px,calc(env(safe-area-inset-bottom) + 18px));transform:translateX(-50%);width:min(76vw,272px);height:77px;background-image:url(art/ui_gold_n.webp);color:#51240f;text-shadow:0 1px #ffe6a4;font-size:clamp(15px,4.5vw,20px);white-space:nowrap}
#introV16 .introStart:active,#introV16 .introSkip:active{filter:brightness(1.16) drop-shadow(0 2px 3px #100a0b)}"""
assert a in s;s=s.replace(a,b,1)
s=s.replace('TOCA PARA COMENZAR','VER CINEMÁTICA').replace('Toca para comenzar</button>','Ver cinemática</button>',1)
# Fix aspect-preserving compositing of photographs, without altering gameplay logic.
css="""
<style id="v17-proportions">
/* All scene tiles use the exact source aspect. Their positions are kept together. */
#village.v12-village #scene{container-type:size;background:linear-gradient(#20171c66,#20171c99),url(art/bg_aldea_vertical_nuevo.webp) center/cover no-repeat}
#village.v12-village #scene .v17-sceneComposition{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(100cqw,113.86cqh);aspect-ratio:879/772;background:url(art/v12/scene.webp) center/contain no-repeat;container-type:inline-size}
#village.v12-village .v12-building .v12-art,#village.v12-village .v12-hero img{object-fit:contain;object-position:center}
#village.v12-village #terrs button[data-t="0"],#village.v12-village #terrs button:disabled{background-size:contain}
#village.v12-village #go,#village.v12-village .vnav button,#village.v12-village .top h1,#village.v12-village #settings{background-size:contain}
/* Arena and reward illustration never stretch to fill arbitrary aspect boxes. */
body:not(.land) #fight.v13-combat[data-v13-zone="bosque"]::before{background-size:cover;background-position:center bottom}
body:not(.land) #fight.v13-combat #bot::before{background-color:#382018;background-size:contain;background-position:center bottom}
body:not(.land) #fight.v13-combat #bot #endt,body:not(.land) #fight.v13-combat #bot #endt:not(.glow),body:not(.land) #fight.v13-combat #bot #endt.ready,body:not(.land) #fight.v13-combat #pauseFight{background-size:contain}
#ov.altarReward.on,#ov.v14p-reward-detail.on,#ov.rewardFinish.on,#ov.runSummary.on{background-size:cover;background-position:center}
#ov.altarReward .altarPick::after{background-size:contain;background-position:center}
#ov.immersiveStory .immersiveFrame.hasSpots .sceneVisual,#ov.immersiveStory .immersiveFrame.hasSpots:not(:has(.sceneChoice:not(:empty))) .sceneVisual,#ov.immersiveStory .immersiveFrame.sceneResolved .sceneVisual{height:auto;aspect-ratio:1;max-height:none}
#ov.immersiveStory .immersiveFrame[data-scene=e0] .sceneVisual{aspect-ratio:618/531}
#ov.immersiveStory .immersiveFrame.hasSpots .sceneVisual>.storyArt,#ov.immersiveStory .immersiveFrame.hasSpots:not(:has(.sceneChoice:not(:empty))) .sceneVisual>.storyArt{object-fit:contain;object-position:center}
#ov .v15select .v15mentorHeader{width:100%;object-fit:contain}
#ov.v15mentorView .v15select{background:linear-gradient(180deg,#140e1a00,#150e195c)}
#ov .v15select .v15mentorText b{background-size:100% 100%;min-height:29px;padding:6px 8px;font-size:clamp(13px,3.8vw,18px);overflow-wrap:normal}
.v15hunt{background-size:contain}
#mapw.geoMap .geoWorld{background-size:100% 100%}
#mapw.geoMap .miniTerrain{width:auto;max-width:100%;aspect-ratio:1/2;margin:auto}
#mapw.geoMap .miniTerrain{width:clamp(41.5px,6vh,55px);height:auto}
body:not(.land) #map.v13-map .miniTerrain{width:clamp(41.5px,6vh,55px);height:auto;aspect-ratio:1/2}
@media (orientation:portrait){
 #ov.immersiveStory .immersiveFrame[data-scene=e0] .sceneVisual{aspect-ratio:618/531;height:auto}
 #ov.immersiveStory .sceneVisual>.storyArt{object-fit:contain;object-position:center}
}
</style>
"""
s=s.replace('</head>',css+'</head>',1)
p.write_text(s)
