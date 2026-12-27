// Usage: node tests/i18n-checks.cjs <existing-playwright-module> <temporary-output-folder>
const { chromium } = require(process.argv[2]);
const fs = require('fs');
const path = require('path');
const http = require('http');
const assert = require('assert/strict');
const root = path.resolve(__dirname, '..');
const output = path.resolve(root, process.argv[3] || 'outputs/i18n-qa');
assert(output.startsWith(root + path.sep));
fs.mkdirSync(output, { recursive: true });
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ttf': 'font/ttf', '.pdf': 'application/pdf' };
const server = http.createServer((req, res) => {
  let file;
  try { file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname)); }
  catch { res.writeHead(400).end(); return; }
  if (file === root) file = path.join(root, 'index.html');
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  let checks = 0;
  const check = (condition, message) => { assert(condition, message); checks++; };
  try {
    const origin = `http://127.0.0.1:${server.address().port}`;
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', request => errors.push(request.url()));
    await page.goto(origin);
    await page.evaluate(() => document.fonts.ready);
    const snapshot = () => page.evaluate(() => ({
      media: [...document.querySelectorAll('img, source')].map(e => [e.getAttribute('src'), e.getAttribute('srcset')]),
      links: [...document.querySelectorAll('a')].map(e => e.getAttribute('href')),
      action: document.querySelector('.feedback-form').action
    }));
    const original = await snapshot();
    const stableText = () => page.evaluate(() => {
      const main = document.querySelector('main').cloneNode(true);
      main.querySelector('#language-status').textContent = '';
      return main.textContent;
    });
    const french = await stableText();
    const select = async language => {
      await page.locator(`[data-language="${language}"]`).click();
      await page.waitForFunction(lang => document.documentElement.lang === lang, language);
    };
    check(await page.locator('html').getAttribute('lang') === 'fr', 'French default');
    await select('en');
    check((await page.title()).includes('Engineering Student'), 'Translated title');
    check(await page.locator('.skills-heading h2').innerText() === 'Technical\nskills', 'Contextual heading');
    check(await page.locator('meta[property="og:locale"]').getAttribute('content') === 'en_GB', 'English locale metadata');
    check(await page.locator('#feedback-message').getAttribute('placeholder') === 'Share your feedback, an idea or a suggestion…', 'Form placeholder');
    check(await page.locator('.linkedin-preview').getAttribute('href') === 'https://www.linkedin.com/in/saad-sahraoui/' && await page.locator('.linkedin-preview').getAttribute('target') === '_blank', 'LinkedIn preview opens the real profile in a new tab');
    check(await page.locator('.linkedin-preview strong').textContent() === 'My LinkedIn profile', 'LinkedIn caption translated');
    const leftovers = await page.evaluate(() => {
      const result = [];
      const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const n = walker.currentNode;
        if (n.parentElement?.closest('script, style, code, pre')) continue;
        const value = n.nodeValue.replace(/\s+/g, ' ').trim();
        if (window.PORTFOLIO_EN[value] && window.PORTFOLIO_EN[value] !== value) result.push(value);
      }
      for (const el of document.querySelectorAll('[aria-label], [title], [placeholder], [alt]')) {
        for (const name of ['aria-label', 'title', 'placeholder', 'alt']) {
          const value = el.getAttribute(name);
          if (window.PORTFOLIO_EN[value] && window.PORTFOLIO_EN[value] !== value) result.push(`${name}: ${value}`);
        }
      }
      return result;
    });
    check(!leftovers.length, 'No untranslated French copy: ' + leftovers.join('; '));
    await select('fr');
    check(await stableText() === french, 'Lossless return to French');
    await select('en');
    await page.reload();
    check(await page.locator('html').getAttribute('lang') === 'en', 'Preference survives reload');
    await page.locator('[data-filter="ai"]').click();
    check(await page.locator('.project-count').textContent() === '5 projects', 'English filter counter');
    await page.locator('#feedback-name').fill('Local QA');
    await page.locator('#feedback-email').fill('qa@example.com');
    await page.locator('#feedback-message').fill('Local verification only; this form will not be submitted.');
    await select('fr');
    check(await page.locator('[data-filter="ai"]').getAttribute('aria-pressed') === 'true', 'Active filter preserved');
    check(await page.locator('.project-count').textContent() === '5 projets', 'French filter counter');
    check(await page.locator('#feedback-name').inputValue() === 'Local QA' && (await page.locator('#feedback-message').inputValue()).startsWith('Local verification'), 'Form input preserved');
    await page.locator('.feedback-form').evaluate(f => f.reset());
    await select('en');
    for (const id of ['gripper', 'bi', 'saadrent', 'fraud', 'machineguard', 'glcm']) {
      await page.locator(`.case-overview a[href="#case-${id}"]`).click();
      check(await page.locator('#case-viewer').evaluate(d => d.open), id + ' dossier opens in English');
      check((await page.locator('.case-viewer-close').textContent()).includes('Close case study'), 'English dossier control');
      await page.keyboard.press('Escape');
    }
    // The language controls sit outside the modal; exercise the same control event in place.
    await page.locator('.case-overview a[href="#case-machineguard"]').click();
    await page.locator('[data-language="fr"]').evaluate(button => button.click());
    check((await page.locator('#case-viewer').innerText()).includes('Projet académique terminé'), 'Open dossier switches language');
    await page.keyboard.press('Escape');
    await page.locator('[data-filter="all"]').click();
    for (const language of ['fr', 'en']) {
      await select(language);
      for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 800], [1024, 768], [768, 1024], [390, 844], [320, 700]]) {
        await page.setViewportSize({ width, height });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.querySelector('.nav-inner').scrollWidth > document.querySelector('.nav-inner').clientWidth);
        check(!overflow, language + ' layout without overflow at ' + width);
        if ([1440, 390].includes(width)) {
          await page.evaluate(() => scrollTo(0, 0));
          await page.screenshot({ path: path.join(output, `${language}-${width}.png`) });
        }
        const linkedIn = page.locator('.linkedin-preview');
        await linkedIn.scrollIntoViewIfNeeded();
        await linkedIn.locator('img').evaluate(image => image.decode());
        const box = await linkedIn.boundingBox();
        check(box.width <= 385 && box.x >= 0 && box.x + box.width <= width + 1, language + ' medium LinkedIn preview fits ' + width);
        if ([1440, 390].includes(width)) {
          await page.screenshot({ path: path.join(output, `contact-${language}-${width}.png`) });
        }
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('.nav-toggle').click();
    check(await page.locator('.nav-toggle').getAttribute('aria-label') === 'Close menu', 'Dynamic menu label in English');
    await page.keyboard.press('Escape');
    await page.locator('[data-language="fr"]').focus();
    await page.keyboard.press('Enter');
    check(await page.locator('html').getAttribute('lang') === 'fr', 'Keyboard language control');
    await page.locator('.hero-motion-toggle').click();
    check(await page.locator('#hero').getAttribute('data-signal-motion') === 'paused', 'Pause background');
    check(await page.locator('.signal-flow path').first().evaluate(e => getComputedStyle(e).animationPlayState) === 'paused', 'CSS animation actually pauses');
    await page.locator('.hero-motion-toggle').click();
    await page.waitForFunction(() => document.querySelector('#hero').dataset.signalMotion === 'running');
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('#hero').dataset.signalMotion === 'paused');
    check(true, 'Background pauses off-screen');
    await page.locator('.hero-tools').scrollIntoViewIfNeeded();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => document.querySelector('.hero-motion-toggle').hidden);
    check(await page.locator('.hero-motion-toggle').isHidden(), 'No motion control needed with reduced motion');
    check(await page.locator('.signal-flow path').first().evaluate(e => getComputedStyle(e).animationName) === 'none', 'Reduced motion is static');
    check(JSON.stringify(await snapshot()) === JSON.stringify(original), 'Media, links and form endpoint unchanged');
    const noStorage = await browser.newContext();
    await noStorage.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('Disabled storage'); } }));
    const fallback = await noStorage.newPage();
    await fallback.goto(origin); await fallback.locator('[data-language="en"]').click();
    check(await fallback.locator('html').getAttribute('lang') === 'en', 'Switch works without storage');
    await noStorage.close();
    const noJS = await browser.newContext({ javaScriptEnabled: false });
    const plain = await noJS.newPage(); await plain.goto(origin);
    check(await plain.locator('.language-switch').isHidden() && (await plain.locator('.hero-intro').innerText()).startsWith('Je développe des modèles'), 'Usable French fallback without JavaScript');
    check(await plain.locator('.signal-flow path').first().evaluate(e => getComputedStyle(e).animationName) === 'none', 'Decorative background is static without JavaScript');
    await noJS.close();
    const axe = require.resolve('axe-core/axe.min.js', { paths: [path.dirname(process.argv[2])] });
    await page.addScriptTag({ path: axe });
    for (const language of ['fr', 'en']) {
      await select(language);
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 900 });
        const violations = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })).violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) })));
        check(!violations.length, `Automated accessibility ${language}/${width}: ${JSON.stringify(violations)}`);
      }
    }
    check(!errors.length, 'No browser errors: ' + errors.join('; '));
    console.log(JSON.stringify({ checks, passed: true, viewportsPerLanguage: 7, formSubmitted: false }));
  } finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error.stack); process.exitCode = 1; });
