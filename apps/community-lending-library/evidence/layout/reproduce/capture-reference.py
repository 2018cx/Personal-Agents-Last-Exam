import asyncio, json, os, pathlib, sys
from playwright.async_api import async_playwright
sys.path.insert(0,os.environ['PALE_LAYOUT_DIR'])
from layout_facts import FACTS, shoot
urls={'catalog-browse':'https://kdla.myturn.com/library/inventory/browse','item-availability':'https://kdla.myturn.com/library/inventory/show/1284319'}
async def main():
  out=pathlib.Path(os.getenv('PALE_LENDING_LAYOUT_DIR', pathlib.Path(__file__).resolve().parent.parent))
  out.mkdir(exist_ok=True,parents=True)
  facts={}
  async with async_playwright() as p:
    browser=await p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],proxy=({'server':os.environ['HTTPS_PROXY']} if os.environ.get('HTTPS_PROXY') else None),chromium_sandbox=True)
    print(browser.version)
    for key,url in urls.items():
      pg=await browser.new_page(viewport={'width':1280,'height':850},device_scale_factor=1,ignore_https_errors=True)
      try:
        r=await pg.goto(url,wait_until='domcontentloaded',timeout=25000)
        print(key,r.status,pg.url,await pg.title(),flush=True)
        assert r.status==200 and 'Kentucky Department' in await pg.title(),await pg.title()
        if key=='catalog-browse':
          await pg.locator('#search-within-field').wait_for(timeout=10000)
          assert await pg.locator('.grid-view').count()>=3
        else:
          await pg.get_by_text('1776 : regular print book discussion kit', exact=False).first.wait_for(timeout=10000)
          await pg.get_by_text('Availability', exact=True).first.wait_for(timeout=10000)
        try: await pg.wait_for_load_state('networkidle',timeout=5000)
        except Exception: pass
        await pg.evaluate('document.fonts.ready')
        await pg.wait_for_timeout(950)
        state=await pg.evaluate(FACTS)
        assert state['viewport']==1280 and state['facts_version']==9
        shot=f'reference-{key}.jpg'
        await shoot(pg,str(out/shot),state)
        state['shot']=shot
        facts[key]=state
      except Exception as e:
        print(type(e).__name__,str(e)[:200],flush=True)
        facts[key]={'facts_version':9,'url':url,'measurement_error':str(e).splitlines()[0][:200]}
      finally: await pg.close()
    await browser.close()
  (out/'reference.json').write_text(json.dumps(facts,ensure_ascii=False,indent=2)+'\n')
asyncio.run(main())
