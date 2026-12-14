// Usage: node tests/theme-checks.cjs <existing-playwright-module> <temporary-output-folder>
const {chromium} = require(process.argv[2]);
const fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert/strict');
const root = path.resolve(__dirname, '..');
const output = path.resolve(root, process.argv[3] || 'outputs/theme-qa');
assert(output.startsWith(root + path.sep)); fs.mkdirSync(output, {recursive:true});
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf','.pdf':'application/pdf'};
const server = http.createServer((req,res) => {
  let file;
  try {file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url,'http://localhost').pathname));}
  catch {res.writeHead(400).end();return;}
  if (file === root) file = path.join(root,'index.html');
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {res.writeHead(404).end();return;}
  res.writeHead(200, {'Content-Type':mime[path.extname(file)] || 'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
(async () => {
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  const browser = await chromium.launch({channel:'chrome',headless:true});
  let checks = 0;
  const check = (pass,label) => {assert(pass,label);checks++;};
  try {
    const url = `http://127.0.0.1:${server.address().port}`;
    const page = await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',colorScheme:'light'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>errors.push(r.url()));
    await page.goto(url);await page.evaluate(()=>document.fonts.ready);
    await page.locator('img').evaluateAll(images=>Promise.all(images.map(i=>{i.loading='eager';return i.decode();})));
    const controls=page.locator('.theme-toggle');
    const state=()=>page.evaluate(()=>({theme:document.documentElement.dataset.theme??'dark',background:getComputedStyle(document.querySelector('#hero')).backgroundColor}));
    const resources=()=>page.evaluate(()=>({media:[...document.querySelectorAll('img,source')].map(i=>[i.getAttribute('src'),i.getAttribute('srcset')]),links:[...document.querySelectorAll('a')].map(a=>a.getAttribute('href')),form:document.querySelector('form').action}));
    const baseline=await resources();
    check((await state()).theme==='dark' && (await state()).background==='rgb(11, 25, 30)','Original dark theme even when OS prefers light');
    await controls.click();check((await state()).theme==='light' && (await state()).background==='rgb(244, 248, 255)','Explicit click activates README light palette');
    check(await controls.getAttribute('aria-pressed')==='true','Theme selected state');
    check(await page.locator('meta[name="theme-color"]').getAttribute('content')==='#f4f8ff','Light browser chrome metadata');
    await page.locator('#feedback-name').fill('Theme QA');await page.locator('[data-filter="ai"]').click();
    await page.locator('[data-language="en"]').click();
    check((await state()).theme==='light' && await controls.locator('span').textContent()==='Dark theme','Theme survives language change; translated action');
    await controls.click();
    check((await state()).background==='rgb(11, 25, 30)' && await page.locator('#feedback-name').inputValue()==='Theme QA' && await page.locator('[data-filter="ai"]').getAttribute('aria-pressed')==='true','Dark restoration preserves form and filter');
    await page.locator('form').evaluate(f=>f.reset());await page.locator('[data-filter="all"]').click();
    for (const theme of ['dark','light']) {
      if ((await state()).theme!==theme) await controls.click();
      for (const language of ['fr','en']) {
        await page.locator(`[data-language="${language}"]`).click();
        for (const [width,height] of [[1920,1080],[1440,900],[1280,800],[1024,768],[768,1024],[390,844],[320,700]]) {
          await page.setViewportSize({width,height});
          check(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth || document.querySelector('.nav-inner').scrollWidth>document.querySelector('.nav-inner').clientWidth),`${theme}/${language}/${width} no overflow`);
          await controls.scrollIntoViewIfNeeded();
          const rect=await controls.boundingBox();check(rect.width>=44 && rect.height>=44 && rect.x>=0 && rect.x+rect.width<=width+1,'Accessible theme control '+width);
          if ((width===1440 && language==='en') || (width===390 && language==='fr')) {
            await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(output,`${theme}-${language}-${width}.png`)});
          }
        }
      }
    }
    await page.setViewportSize({width:1440,height:900});
    const axe=require.resolve('axe-core/axe.min.js',{paths:[path.dirname(process.argv[2])]});await page.addScriptTag({path:axe});
    for (const theme of ['dark','light']) {
      if ((await state()).theme!==theme) await controls.click();
      for (const width of [1440,390]) {
        await page.setViewportSize({width,height:900});
        const violations=await page.evaluate(async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})));
        check(!violations.length,`${theme}/${width} accessibility: ${JSON.stringify(violations)}`);
      }
    }
    await page.setViewportSize({width:1440,height:900});
    if ((await state()).theme!=='light') await controls.click();
    for (const [name,selector] of [['projects','#projects'],['skills','#skills'],['career','#parcours'],['contact','.linkedin-preview']]) {
      await page.locator(selector).scrollIntoViewIfNeeded();
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      await page.screenshot({path:path.join(output,`light-${name}-final.png`),animations:'disabled'});
    }
    await page.locator('.case-overview a[href="#case-machineguard"]').click();
    check(await page.locator('#case-viewer').evaluate(d=>d.open) && await page.locator('#case-viewer').evaluate(d=>getComputedStyle(d).backgroundColor)==='rgb(255, 255, 255)','Light dossier readable');
    await page.keyboard.press('Escape');
    check(JSON.stringify(await resources())===JSON.stringify(baseline),'Images, destinations and form endpoint unchanged');
    await controls.focus();await page.keyboard.press('Enter');check((await state()).theme==='dark','Keyboard switch');
    await controls.click();await page.reload();check((await state()).theme==='dark','Every new page load starts in dark mode');
    check(!errors.length,'No runtime/resource errors: '+errors.join('; '));
    console.log(JSON.stringify({checks,passed:true,themes:2,languages:2,viewportsPerCombination:7,formSubmitted:false}));
  } finally {await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
