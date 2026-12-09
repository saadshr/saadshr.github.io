// Run this function with an existing Playwright page already at the local site.
// No package installation, external navigation or form submission is performed.
async (page, viewports = [[1440, 900], [1280, 800], [1024, 768], [768, 1024], [390, 844], [320, 700]]) => {
  const origin = new URL(page.url()).origin;
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const results = [];
  const errors = [];
  const failedRequests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('requestfailed', request => failedRequests.push({
    url: request.url(), reason: request.failure()?.errorText
  }));
  const check = (condition, message) => {
    if (!condition) throw new Error(message);
    results.push(message);
  };
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    await page.goto(`${origin}/?check=${width}`, { waitUntil: 'networkidle' });
    const structure = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      projects: document.querySelectorAll('#projects-grid > article').length,
      ids: [...document.querySelectorAll('[id]')].map(element => element.id),
      brokenAnchors: [...document.querySelectorAll('a[href^="#"]')]
        .filter(link => !document.getElementById(link.hash.slice(1))).map(link => link.hash)
    }));
    check(!structure.overflow, `${width}: no document overflow`);
    check(structure.projects === 9, `${width}: nine archive entries`);
    check(await page.locator('#project-tree, #project-eda, #project-iot').count() === 0,
      `${width}: retired projects are absent`);
    check(await page.locator('#project-machineguard .proj-actions a').count() === 1 &&
      await page.locator('#project-machineguard .proj-actions a').getAttribute('href') === 'https://github.com/saadshr/machineguard-ai',
      `${width}: MachineGuard has only its verified GitHub resource`);
    check(new Set(structure.ids).size === structure.ids.length, `${width}: unique IDs`);
    check(structure.brokenAnchors.length === 0, `${width}: every internal destination exists`);
    check(await page.locator('.case-overview a[href^="#case-"]').evaluateAll(links =>
      links.every(link => link.textContent.trim() && parseFloat(getComputedStyle(link).fontSize) >= 12)),
      `${width}: dossier actions have visible text labels`);
    check(await page.locator('.case-study').count() === 6, `${width}: six featured cases`);
    check(await page.locator('.case-overview').evaluateAll(cards => cards.every(card =>
      card.scrollWidth <= card.clientWidth + 2 && card.scrollHeight <= card.clientHeight + 2)),
      `${width}: project previews and actions fit inside each card`);
    if (width >= 1024) {
      check(await page.locator('#hero').evaluate(element =>
        element.offsetHeight + document.querySelector('#nav').offsetHeight <= innerHeight + 2),
        `${width}: desktop introduction fits the viewport height`);
      check(await page.locator('.case-preview img').evaluateAll(images => images.every(image =>
        image.getBoundingClientRect().width >= image.closest('.case-preview').clientWidth * .85 &&
        image.getBoundingClientRect().height >= 180)),
        `${width}: project images occupy their preview width with readable height`);
      check(await page.locator('.case-study').evaluateAll(cards => {
        const bounds = cards.map(card => card.getBoundingClientRect());
        return Math.abs(bounds[0].top - bounds[1].top) < 2 &&
          Math.abs(bounds[2].top - bounds[3].top) < 2 && bounds[2].top > bounds[0].bottom;
      }), `${width}: first four featured cases retain their two-by-two grid`);
    }
    await page.locator('#projects').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => [...document.querySelectorAll('.case-preview img')]
      .every(image => image.complete && image.naturalWidth > 0));
    check(await page.locator('.case-preview img').count() === 6,
      `${width}: all six project previews load`);

    // Check the initial gallery too: technology chips must not cover the BI action.
    await page.locator('.case-overview a[href="#case-bi"]').click();
    check(await page.locator('#case-bi').getAttribute('open') !== null,
      `${width}: initial BI action receives pointer input`);
    await page.locator('.case-viewer-close').click();
    await page.waitForFunction(() => !document.querySelector('#case-bi').open);
    check(await page.locator('#case-bi').getAttribute('open') === null,
      `${width}: BI dossier closes and restores its source`);

    for (const [filter, count] of [['ai', 5], ['data', 1], ['web', 2], ['network', 1], ['all', 9]]) {
      await page.locator(`[data-filter="${filter}"]`).click();
      check(await page.locator('#projects-grid > article:visible').count() === count,
        `${width}: ${filter} filter shows ${count}`);
      check(await page.locator(`[data-filter="${filter}"]`).getAttribute('aria-pressed') === 'true',
        `${width}: ${filter} pressed state`);
      check((await page.locator('.project-count').textContent()).startsWith(String(count)),
        `${width}: ${filter} live count`);
      check(await page.locator('.case-study').count() === 6, `${width}: selected cases remain independent`);
    }
    await page.locator('[data-filter="web"]').click();
    // A deep link must reveal a project hidden by the current filter.
    await page.evaluate(() => { location.hash = 'project-glcm'; });
    await page.waitForFunction(() => !document.querySelector('#project-glcm').hidden &&
      document.querySelector('#project-glcm details').open);
    check(await page.locator('#project-glcm').isVisible(), `${width}: filtered deep link is revealed`);
    for (const slug of ['gripper', 'bi', 'saadrent', 'fraud']) {
      const action = page.locator(`.case-overview a[href="#case-${slug}"]`);
      await action.click();
      await page.waitForFunction(id => document.getElementById(id).open, `case-${slug}`);
      check(await page.locator(`#case-${slug}`).getAttribute('open') !== null,
        `${width}: ${slug} case destination opens`);
      check(await page.locator('#case-viewer').evaluate(element =>
        element.open && element.scrollWidth <= element.clientWidth),
        `${width}: ${slug} dossier is modal and does not overflow`);
      await page.keyboard.press('Escape');
      await page.waitForFunction(id => !document.querySelector('#case-viewer').open &&
        !document.getElementById(id).open, `case-${slug}`);
      check(await action.evaluate(element => element === document.activeElement),
        `${width}: ${slug} Escape restores action focus`);
    }
    // Expand every archive entry and inspect both content and artwork at this width.
    await page.evaluate(() => {
      document.querySelector('[data-filter="all"]').click();
      document.querySelectorAll('.archive-details').forEach(details => { details.open = true; });
    });
    check(await page.locator('#projects-grid .project-visual svg').count() === 9,
      `${width}: all nine archive illustrations are present`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      `${width}: expanded archive and cases do not overflow`);

    for (const destination of ['hero', 'about', 'experience', 'projects', 'skills', 'certifications', 'contact']) {
      if (width <= 1200) {
        const toggle = page.locator('.nav-toggle');
        if (await toggle.getAttribute('aria-expanded') !== 'true') await toggle.click();
      }
      await page.locator(`#nav-links a[href="#${destination}"]`).click();
      check(new URL(page.url()).hash === `#${destination}`, `${width}: navigation ${destination}`);
      if (width <= 1200) check(await page.locator('.nav-toggle').getAttribute('aria-expanded') === 'false',
        `${width}: menu closes after ${destination}`);
    }
    if (width <= 1200) {
      await page.locator('.nav-toggle').focus();
      await page.keyboard.press('Enter');
      check(await page.locator('.nav-toggle').getAttribute('aria-expanded') === 'true',
        `${width}: keyboard opens menu`);
      await page.keyboard.press('Escape');
      check(await page.locator('.nav-toggle').evaluate(element => element === document.activeElement),
        `${width}: Escape restores menu focus`);
    }
    await page.locator('.project-motion-toggle').click();
    check(await page.locator('html').getAttribute('data-project-motion') === 'paused',
      `${width}: project motion pauses`);
    await page.locator('.project-motion-toggle').click();
  }

  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForFunction(() => document.querySelector('#nav-links a[href="#contact"]').getAttribute('aria-current') === 'location', null, { timeout: 5000 });
  check(await page.locator('#nav-links a[href="#contact"]').getAttribute('aria-current') === 'location',
    'contact remains active at the document footer');
  const form = page.locator('.feedback-form');
  check(await form.evaluate(element => !element.checkValidity()), 'empty required form is invalid');
  await page.locator('#feedback-name').fill('QA Preview');
  await page.locator('#feedback-email').fill('invalid');
  await page.locator('#feedback-message').fill('short');
  check(await page.locator('#feedback-email').evaluate(element => element.validity.typeMismatch),
    'invalid email is rejected');
  check(await page.locator('#feedback-message').evaluate(element => element.validity.tooShort),
    'short user-entered message is rejected');
  await page.locator('#feedback-email').fill('qa@example.com');
  await page.locator('#feedback-message').fill('Preview only. No submission is performed.');
  check(await form.evaluate(element => element.checkValidity()), 'valid field values satisfy native constraints');
  check(await form.getAttribute('action') === 'https://formsubmit.co/saad20azmm@gmail.com',
    'original form provider destination retained');
  check((await page.locator('#feedback-privacy').textContent()).includes('Votre e-mail me permettra de vous répondre.'),
    'complete reply-purpose privacy explanation retained');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => document.documentElement.dataset.projectMotion === 'paused');
  check(await page.locator('html').getAttribute('data-project-motion') === 'paused',
    'reduced motion pauses illustration behavior');
  const animation = await page.locator('.network-visual .visual-shape').first()
    .evaluate(element => getComputedStyle(element).animationName);
  check(animation === 'none', 'reduced motion removes SVG animations');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForFunction(() => !document.querySelector('.project-motion-toggle').hidden);
  for (const asset of ['saad_sahraoui_cv.pdf', 'saad_sahraoui_cv.tex']) {
    const response = await page.request.get(`${origin}/${asset}`);
    check(response.ok(), `${asset}: downloadable resource returns success`);
  }
  await page.goto(`${origin}/?history-check=1`, { waitUntil: 'networkidle' });
  await page.locator('.case-overview a[href="#case-saadrent"]').click();
  await page.waitForFunction(() => document.querySelector('#case-viewer').open);
  await page.goBack();
  await page.waitForFunction(() => !document.querySelector('#case-viewer').open &&
    !document.querySelector('#case-saadrent').open);
  check(await page.locator('#case-saadrent').getAttribute('open') === null,
    'browser Back closes the dossier when returning to an empty fragment');
  check(errors.length === 0, 'no browser runtime or console errors');
  return { assertions: results.length, results, errors, failedRequests,
    noFormSubmitted: true, viewports: viewports.map(([width, height]) => `${width}x${height}`) };
}
