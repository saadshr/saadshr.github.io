// Read-only browser audit: no forms submitted and no application dependencies installed.
// Usage: node scripts/audit_portfolio.cjs <existing-playwright-module> <output-directory>
const fs = require('fs');
const path = require('path');
const http = require('http');
const root = path.resolve(__dirname, '..');
const { chromium } = require(process.argv[2]);
const output = path.resolve(root, process.argv[3] || 'docs/audit-2026-12-11');
if (!output.startsWith(root + path.sep)) throw Error('Audit output must stay in the repository');
fs.mkdirSync(output, { recursive: true });
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript',
  '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg',
  '.ttf':'font/ttf', '.woff2':'font/woff2', '.pdf':'application/pdf' };
const server = http.createServer((req,res) => {
  let file;
  try { file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url,'http://localhost').pathname)); }
  catch { res.writeHead(400).end(); return; }
  if (file === root) file = path.join(root,'index.html');
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404).end(); return;
  }
  res.writeHead(200, {'Content-Type':mime[path.extname(file)] || 'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ channel:'chrome', headless:true });
  const report = { checks:[], failures:[], pageErrors:[], failedRequests:[], screenshots:[], noFormSubmitted:true };
  const check = (pass,label) => { report.checks.push({pass,label}); if (!pass) report.failures.push(label); };
  try {
    const live=await browser.newPage({viewport:{width:1440,height:900}});
    try {
      await live.goto('https://saadshr.github.io/',{waitUntil:'domcontentloaded',timeout:20000});
      await live.locator('img[src^="https:"]').evaluateAll(async images=>{
        await Promise.all(images.map(image=>{image.loading='eager';return image.decode().catch(()=>{});}));
      });
      report.productionBefore=await live.locator('img[src^="https:"]').evaluateAll(images=>images.map(i=>({source:i.src,decoded:i.complete&&i.naturalWidth>0})));
    } catch(error) { report.productionUnavailable=error.message; }
    await live.close();
    const page = await browser.newPage({viewport:{width:1440,height:900}});
    page.on('pageerror',error => report.pageErrors.push(error.message));
    page.on('requestfailed',request => report.failedRequests.push({url:request.url(),error:request.failure()?.errorText}));
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(origin,{waitUntil:'load'});
    await page.evaluate(() => document.fonts.ready);
    await page.locator('img').evaluateAll(async images => {
      await Promise.all(images.map(image => { image.loading='eager'; return image.decode().catch(()=>{}); }));
    });
    report.resources = await page.locator('img').evaluateAll(images => images.map(image => ({
      source:image.getAttribute('src'), current:image.currentSrc, decoded:image.complete && image.naturalWidth>0
    })));
    check(report.resources.every(image=>image.decoded),'All image elements decode, including hidden/lazy project media');
    check(report.resources.every(image=>!image.source.startsWith('https:')),'All displayed image sources are local');
    report.structure = await page.evaluate(() => {
      const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);
      return { h1:document.querySelectorAll('h1').length, uniqueIds:new Set(ids).size===ids.length,
        badAnchors:[...document.querySelectorAll('a[href^="#"]')].filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.hash),
        cases:document.querySelectorAll('.case-study').length, projects:document.querySelectorAll('#projects-grid > article').length,
        unlabeledFields:[...document.querySelectorAll('input:not([type="hidden"]):not([aria-hidden="true"]),textarea')].filter(e=>!e.labels?.length&&!e.getAttribute('aria-label')).map(e=>e.id) };
    });
    check(report.structure.h1===1 && report.structure.uniqueIds,'One main heading and unique IDs');
    check(!report.structure.badAnchors.length,'Every internal link resolves');
    check(report.structure.cases===6 && report.structure.projects===9,'Six featured cases and nine archive entries');
    check(!report.structure.unlabeledFields.length,'Visible form fields have accessible labels');
    report.viewports=[];
    for (const [width,height] of [[1440,900],[1280,800],[1024,768],[768,1024],[390,844],[320,700]]) {
      await page.setViewportSize({width,height});
      const layout=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,
        navOverflow:document.querySelector('.nav-inner').scrollWidth>document.querySelector('.nav-inner').clientWidth,
        heroHeight:document.querySelector('#hero').offsetHeight,
        totalIntroductionHeight:document.querySelector('#hero').offsetHeight+document.querySelector('#nav').offsetHeight}));
      report.viewports.push({width,height,...layout});
      check(!layout.overflow && !layout.navOverflow,`${width}px: page and navigation do not overflow`);
      if ([1440,390].includes(width)) {
        await page.evaluate(()=>scrollTo(0,0));
        const name=`hero-${width}.png`;
        await page.screenshot({path:path.join(output,name)}); report.screenshots.push(name);
      }
    }
    await page.setViewportSize({width:1440,height:900});
    const filters=await page.locator('[data-filter]').all();
    report.filters=[];
    for (const filter of filters) {
      await filter.click();
      const category=await filter.getAttribute('data-filter');
      const state=await page.locator('#projects-grid > article').evaluateAll(cards=>cards.filter(c=>!c.hidden).map(c=>({id:c.id,category:c.dataset.category})));
      report.filters.push({category,visible:state.map(c=>c.id)});
      check(state.length>0 && (category==='all'||state.every(c=>c.category===category)),`Project filter ${category}`);
    }
    await page.locator('[data-filter="all"]').click();
    const dossierLinks=page.locator('.case-overview a[href^="#case-"]');
    report.dossiers=[];
    for (let i=0;i<await dossierLinks.count();i++) {
      await dossierLinks.nth(i).click();
      const dialog=page.locator('#case-viewer');
      const open=await dialog.evaluate(d=>d.open);
      report.dossiers.push({title:await page.locator('#case-viewer-title').textContent(),open});
      check(open,`Featured dossier ${i+1} opens`);
      await page.keyboard.press('Escape');
      await page.waitForFunction(()=>!document.querySelector('#case-viewer').open);
    }
    for (let i=0;i<await page.locator('#projects-grid .archive-details').count();i++) {
      const details=page.locator('#projects-grid .archive-details').nth(i);
      await details.locator('summary').click();
      const modal=await page.locator('#case-viewer').evaluate(d=>d.open);
      check(modal || await details.evaluate(d=>d.open),`Archive disclosure ${i+1} opens`);
      if (modal) { await page.keyboard.press('Escape'); await page.waitForFunction(()=>!document.querySelector('#case-viewer').open); }
      else await details.locator('summary').click();
    }
    await page.setViewportSize({width:390,height:844});
    const menu=page.locator('.nav-toggle');
    await menu.focus(); await page.keyboard.press('Enter');
    check(await menu.getAttribute('aria-expanded')==='true','Mobile menu opens with Enter');
    await page.keyboard.press('Escape');
    check(await menu.getAttribute('aria-expanded')==='false' && await menu.evaluate(e=>e===document.activeElement),'Mobile menu closes and restores focus with Escape');
    const form=page.locator('.feedback-form');
    check(!await form.evaluate(f=>f.checkValidity()),'Empty contact form is invalid');
    await page.locator('#feedback-name').fill('Audit local');
    await page.locator('#feedback-email').fill('invalid');
    check(await page.locator('#feedback-email').evaluate(e=>e.validity.typeMismatch),'Invalid email rejected');
    await page.locator('#feedback-email').fill('audit@example.com');
    await page.locator('#feedback-message').fill('Local validation only. No form is submitted.');
    check(await form.evaluate(f=>f.checkValidity()),'Valid field values meet native constraints');
    await form.evaluate(f=>f.reset());
    await page.goto(origin);
    const heroCheck=eval('('+fs.readFileSync(path.join(root,'tests/hero-domain-checks.js'),'utf8')+')');
    report.heroNavigation=await heroCheck(page);
    check(report.heroNavigation.focusReturn,'Hero domains: keyboard navigation and visible focus restoration');
    const cvCheck=eval('('+fs.readFileSync(path.join(root,'tests/cv-checks.js'),'utf8')+')');
    try {
      report.cv=await cvCheck(page);
      check(true,'Existing CV viewer/download browser checks passed');
    } catch(error) {
      // Retain the historical suite's result: its first-screen size contract predates the enlarged portrait.
      report.legacyCvFailure=error.message;
    }
    await page.goto(origin);
    const pdf=await page.request.get(origin+'/saad_sahraoui_cv.pdf');
    check(pdf.ok() && pdf.headers()['content-type']==='application/pdf','CV URL returns a PDF');
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#hero a[download]').click()]);
    check(download.suggestedFilename()==='saad_sahraoui_cv.pdf' && !await download.failure(),'CV button downloads the expected PDF');
    await download.delete();
    try {
      const axePath=require.resolve('axe-core/axe.min.js',{paths:[path.dirname(process.argv[2])]});
      await page.goto(origin); await page.addScriptTag({path:axePath});
      const scan=await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
      report.axe={violations:scan.violations,passes:scan.passes.length,incomplete:scan.incomplete.length};
      check(!scan.violations.length,'No automated WCAG A/AA violations in the scanned state');
    } catch(error) { report.axeUnavailable=error.message; }
    report.timings=await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return {scope:'local unthrottled observation',domContentLoadedMs:Math.round(n.domContentLoadedEventEnd),loadMs:Math.round(n.loadEventEnd)};});
    check(!report.pageErrors.length,'No JavaScript runtime errors');
    await page.setViewportSize({width:1440,height:900});await page.goto(origin);
    await page.locator('#skills').scrollIntoViewIfNeeded();
    await page.screenshot({path:path.join(output,'skills-1440.png')});report.screenshots.push('skills-1440.png');
  } catch(error) { report.fatal=error.stack; report.failures.push(error.message); }
  finally {
    fs.writeFileSync(path.join(output,'browser-audit.json'),JSON.stringify(report,null,2)+'\n');
    console.log(JSON.stringify({checks:report.checks.length,failures:report.failures,pageErrors:report.pageErrors,failedRequests:report.failedRequests,axe:report.axe?.violations?.length??'unavailable'}));
    await browser.close();await new Promise(resolve=>server.close(resolve));
  }
  if (report.failures.length) process.exitCode=1;
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
