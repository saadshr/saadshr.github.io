// Use the existing Playwright module; no installation or form submission.
// node tests/contribution-checks.cjs <playwright-module>
const {chromium} = require(process.argv[2]);
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const snapshot = JSON.parse(fs.readFileSync(path.join(root,'assets/data/github-contributions.json')));
(async () => {
  const browser = await chromium.launch({channel:'chrome', headless:true});
  let checks = 0;
  const check = (value,message) => { assert(value,message); checks++; };
  try {
    const page = await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('file:///' + path.join(root,'index.html').replaceAll('\\','/'));
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js',{paths:[process.argv[2]]})});
    const activity = page.locator('#github-activity');
    await activity.scrollIntoViewIfNeeded();
    check(await activity.locator('.contribution-day').count() === snapshot.days.length, 'Exact rolling period');
    check(await activity.locator('.contribution-total').textContent() === `${snapshot.total} contributions`, 'Real total');
    for (const theme of ['dark','light']) {
      await page.evaluate(value => {
        const button = document.querySelector('.theme-toggle');
        if ((document.documentElement.dataset.theme === 'light') !== (value === 'light')) button.click();
      }, theme);
      for (const language of ['fr','en']) {
        await page.locator(`[data-language="${language}"]`).click();
        await activity.scrollIntoViewIfNeeded();
        check(await activity.locator('h2').textContent() === (language === 'en' ? 'My GitHub activity' : 'Mon activité GitHub'), 'Translated heading');
        check((await activity.locator('.contribution-help').textContent()).includes(language === 'en' ? 'arrow keys' : 'flèches'), 'Translated chart guidance');
        const violations = await page.evaluate(async () => (await axe.run(document.querySelector('#github-activity'), {
          runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}
        })).violations.map(item => item.id));
        check(violations.length === 0, `${theme}/${language} scoped axe scan: ${violations.join(', ')}`);
        for (const width of [1440,768,390,320]) {
          await page.setViewportSize({width,height:900});
          await activity.scrollIntoViewIfNeeded();
          check(await activity.evaluate(node => [...node.querySelectorAll('*')].every(child => {
            const box = child.getBoundingClientRect(); return box.left >= -1 && box.right <= innerWidth + 1;
          })) && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${language}/${width} fits`);
        }
      }
    }
    const first = activity.locator('.contribution-day').first();
    await first.focus();
    await page.keyboard.press('ArrowRight');
    check(await page.evaluate(() => document.activeElement.dataset.date) === snapshot.days[7].date,'Keyboard moves one week');
    await page.keyboard.press('End');
    check(await page.evaluate(() => document.activeElement.dataset.date) === snapshot.to,'End selects latest date');
    check((await activity.locator('.contribution-detail').textContent()).includes(String(snapshot.days.at(-1).count)), 'Detail reflects keyboard selection');
    check(await activity.locator('[tabindex="0"]').count() === 1, 'One calendar tab stop');
    fs.mkdirSync(path.join(root,'outputs/contribution-qa'),{recursive:true});
    await page.setViewportSize({width:390,height:844});
    await activity.screenshot({path:path.join(root,'outputs/contribution-qa/light-en.png')});
    await page.locator('[data-language="fr"]').click();
    await page.locator('.theme-toggle').click();
    await page.setViewportSize({width:1440,height:900});
    await activity.screenshot({path:path.join(root,'outputs/contribution-qa/dark-fr.png')});
    check(errors.length === 0, `No JavaScript errors: ${errors.join(', ')}`);
    const endpoint = 'https://raw.githubusercontent.com/saadshr/saadshr.github.io/main/assets/data/github-contributions.json';
    // Isolated mock responses verify refresh/failure states; production data stays untouched.
    for (const state of ['fresh','invalid','offline']) {
      const remote = await browser.newPage();
      const updated = structuredClone(snapshot);
      updated.updatedAt = '2099-01-01T00:00:00Z';
      updated.days[0].count++;
      updated.total++;
      if (state === 'invalid') updated.days.pop();
      await remote.route('http://portfolio.test/**', route => {
        const pathname = new URL(route.request().url()).pathname;
        const file = path.resolve(root, '.' + decodeURIComponent(pathname === '/' ? '/index.html' : pathname));
        if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return route.fulfill({status:404,body:''});
        const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.svg':'image/svg+xml'};
        return route.fulfill({body:fs.readFileSync(file),contentType:mime[path.extname(file)] || 'application/octet-stream'});
      });
      await remote.route(endpoint, route => state === 'offline' ? route.abort() : route.fulfill({json:updated}));
      await remote.goto('http://portfolio.test/');
      await remote.waitForLoadState('networkidle');
      check(await remote.locator('.contribution-total').textContent() === `${snapshot.total + (state === 'fresh' ? 1 : 0)} contributions`, `${state} refresh handling`);
      await remote.close();
    }
    console.log(JSON.stringify({checks,passed:true,days:snapshot.days.length,formSubmitted:false}));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
