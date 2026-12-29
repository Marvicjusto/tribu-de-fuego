from playwright.sync_api import sync_playwright
from pathlib import Path
from pruebas import url,h,PROFILE
import json
chrome=Path(__file__).resolve().parents[4]/'qa-v5-tools/chrome';out=Path('mechanics');out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(chrome),args=['--disable-gpu']);p=b.new_page(viewport={'width':360,'height':740},is_mobile=True,has_touch=True)
 p.goto(url);p.evaluate("s=>localStorage.tribu_fuego_v1=JSON.stringify(s)",PROFILE['bosque']);p.reload();p.locator('.tplay').tap();p.wait_for_selector('[data-mentor]');p.screenshot(path=out/'mentor-360.png');p.locator('[data-mentor=rastreadora]').tap();p.locator('#v15start').tap();p.wait_for_selector('#mapw .now .disc');s=p.evaluate("JSON.parse(localStorage.tribu_fuego_v1)");r=s['active']['run'];r['step']=len(r['map'])-1;r['path']=[0]*(r['step']);p.evaluate("s=>localStorage.tribu_fuego_v1=JSON.stringify(s)",s);p.reload();p.locator('.tplay').tap();p.wait_for_selector('#mapw .now .disc');p.wait_for_timeout(400);p.screenshot(path=out/'boss-map-360.png');print(p.locator('.v13Dest').inner_text());print(p.locator('.v13Dest').get_attribute('aria-label'));assert p.locator('.v13Dest .v15MapRule').is_visible()
 p.locator('.v13Dest').tap();p.wait_for_selector('#hand .card');p.wait_for_timeout(750);p.screenshot(path=out/'boss-hud-360.png');assert p.locator('#v15rule').is_visible();p.locator('#v15rule').tap();p.wait_for_selector('#v15ruleClose');p.screenshot(path=out/'boss-rule-360.png');b.close()
h.shutdown()
