// Reuse the existing portfolio regression workflows; never submit the form.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const [modules,executable,base,reportFile,evidenceDir,targetOnly]=process.argv.slice(2);
const {chromium}=require(require.resolve('playwright',{paths:[modules]}));
const run='showcase-sentinel-2026-12-09';
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:executable});
  const previous=targetOnly==='--target-only'?JSON.parse(fs.readFileSync(reportFile,'utf8')):null;
  const report=previous?{media:previous.media,regression:previous.regression,previewAllocation:previous.previewAllocation}:{};
  if(previous) assert.ok(report.media?.assertions && report.regression?.assertions,'Run the full suites before targeted asset checks');
  fs.mkdirSync(evidenceDir,{recursive:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    await page.goto(base);
    report.previewAllocation=await page.locator('.case-preview img').evaluateAll(images=>images.map(img=>({
      project:img.closest('.case-study').className, image:img.getBoundingClientRect().width,
      preview:img.closest('.case-preview').clientWidth,card:img.closest('.case-study').clientWidth,
    })));
    if(!previous){
      const media=vm.runInThisContext(fs.readFileSync('tests/case-media-checks.js','utf8'));
      report.media=await media(page);
      console.log('PASS media: '+report.media.assertions+' assertions');
      const regression=vm.runInThisContext(fs.readFileSync('tests/browser-checks.js','utf8'));
      report.regression=await regression(page);
      console.log('PASS regression: '+report.regression.assertions+' assertions');
    }
    for(const [width,height] of [[1440,1000],[390,844],[320,800]]){
      await page.setViewportSize({width,height});
      await page.goto(base);
      await page.evaluate(()=>document.fonts.ready);
      const card=page.locator('.case-study--fraud');
      await card.scrollIntoViewIfNeeded();
      await card.locator('.case-preview img').evaluate(img=>img.decode());
      const link=card.locator('.preview-open');
      assert.equal(await link.getAttribute('href'),`mockups/${run}/sentinel-overview.png`);
      const image=card.locator('.case-preview img');
      for(const [selector,fit,position] of [
        ['.case-study--fraud .case-preview img','contain','50% 50%'],
        ['.case-study--saadrent .case-preview img','cover','50% 0%'],
      ]){
        const preview=page.locator(selector);
        await preview.evaluate(img=>img.decode());
        assert.equal(await preview.evaluate(img=>getComputedStyle(img).objectFit),fit);
        assert.equal(await preview.evaluate(img=>getComputedStyle(img).objectPosition),position);
      }
      const proportions=await image.evaluate(img=>({
        actual:img.getBoundingClientRect().width/img.getBoundingClientRect().height,
        natural:img.naturalWidth/img.naturalHeight,
        preview:img.currentSrc,
      }));
      assert.ok(Math.abs(proportions.actual-16/9)<.01);
      assert.ok(Math.abs(proportions.actual-proportions.natural)<.01);
      const peer=await page.locator('.case-study--saadrent .preview-open').boundingBox();
      const frame=await link.boundingBox();
      const enlarged=await image.boundingBox();
      assert.ok(Math.abs(enlarged.width/frame.width-1.13)<.001);
      // Original 3840x2160 capture occupies (320,211) in the 4480x2520 mockup.
      const source={left:enlarged.x+enlarged.width*320/4480,
        right:enlarged.x+enlarged.width*4160/4480,
        top:enlarged.y+enlarged.height*211/2520,
        bottom:enlarged.y+enlarged.height*2371/2520};
      assert.ok(source.left>=frame.x && source.right<=frame.x+frame.width &&
        source.top>=frame.y && source.bottom<=frame.y+frame.height,'Complete Sentinel capture stays visible');
      assert.ok(Math.abs(frame.width-peer.width)<1 && Math.abs(frame.height-peer.height)<1);
      if(width>=768) assert.ok(Math.abs(frame.y-peer.y)<1);
      assert.ok(proportions.preview.endsWith('sentinel-overview-preview.webp'));
      await page.screenshot({path:path.join(evidenceDir,`${width}-fraud-card.png`)});
      const trigger=card.locator('a[href="#case-fraud"]');
      await trigger.click();
      const modal=page.locator('#case-viewer');
      await modal.locator('img').evaluateAll(xs=>Promise.all(xs.map(x=>x.decode())));
      assert.equal(await modal.locator('.case-report a').getAttribute('href'),`mockups/${run}/sentinel-performance.png`);
      assert.ok((await modal.locator('.case-report img').evaluate(img=>img.currentSrc)).endsWith('sentinel-performance-preview.webp'));
      const popupPromise=page.waitForEvent('popup');
      await modal.locator('.case-report a').click();
      const popup=await popupPromise; await popup.waitForLoadState();
      assert.ok(popup.url().endsWith('sentinel-performance.png'));
      await popup.close();
      await page.screenshot({path:path.join(evidenceDir,`${width}-fraud-dossier.png`)});
      await page.keyboard.press('Escape');
      assert.ok(await trigger.evaluate(el=>el===document.activeElement));
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      console.log(`PASS Sentinel and SaadRent equal preview frames, popup, focus: ${width}`);
    }
    report.sentinelViewports=[1440,390,320]; report.passed=true; report.noFormSubmitted=true;
  }catch(error){report.passed=false;report.failure=error.stack;throw error;}
  finally{
    fs.mkdirSync(path.dirname(reportFile),{recursive:true});
    fs.writeFileSync(reportFile,JSON.stringify(report,null,2)+'\n');
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
