// Run with an existing connected Playwright page on the local HTTP server.
// This supplements browser-checks.js; it never submits forms or publishes files.
async (page, viewports = [[1440, 900], [1280, 800], [1024, 768], [768, 1024], [390, 844], [375, 812]]) => {
  const origin = new URL(page.url()).origin;
  const results = [];
  const errors = [];
  const failedLocalResponses = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', response => {
    if (response.url().startsWith(origin) && response.status() >= 400) {
      failedLocalResponses.push({ url: response.url(), status: response.status() });
    }
  });
  const check = (condition, message) => {
    if (!condition) throw new Error(message);
    results.push(message);
  };
  await page.addInitScript(() => {
    window.qaReveals = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      window.qaReveals.push(this.className);
      return animate.apply(this, args);
    };
  });
  const inspectPage = async label => {
    const state = await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(image => {
        image.loading = 'eager';
        return image.decode().catch(() => {});
      }));
      const ids = [...document.querySelectorAll('[id]')].map(element => element.id);
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        idsUnique: ids.length === new Set(ids).size,
        h1: document.querySelectorAll('h1').length,
        badAnchors: [...document.querySelectorAll('a[href^="#"]')]
          .filter(link => !document.getElementById(link.hash.slice(1))).map(link => link.hash),
        badImages: [...document.images].filter(image => !image.complete || !image.naturalWidth)
          .map(image => image.getAttribute('src')),
        navOverflow: document.querySelector('.nav-inner').scrollWidth > document.querySelector('.nav-inner').clientWidth
      };
    });
    check(!state.overflow && !state.navOverflow, `${label}: document and navigation fit`);
    check(state.h1 === 1 && state.idsUnique, `${label}: one main heading and unique IDs`);
    check(state.badAnchors.length === 0, `${label}: internal anchors resolve`);
    check(state.badImages.length === 0, `${label}: every image decodes`);
  };

  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(`${origin}/?refinement=${width}`, { waitUntil: 'networkidle' });
    await inspectPage(`${width} home`);
    const resources = await page.locator('#projects-grid > article').evaluateAll(cards => cards.map(card => ({
      id: card.id,
      links: [...card.querySelectorAll('.proj-actions a')].map(link => ({
        href: link.href,
        label: link.getAttribute('aria-label'),
        icon: getComputedStyle(link, '::before').maskImage,
        classes: link.className,
        target: link.target,
        safe: link.relList.contains('noopener') && link.relList.contains('noreferrer')
      }))
    })));
    check(resources.length === 11, `${width}: all eleven projects inspected individually`);
    for (const project of resources) {
      for (const link of project.links) {
        check(Boolean(link.label) && link.icon.includes('data:image/svg+xml') && link.safe && link.target === '_blank',
          `${width}: ${project.id} resource has icon, accessible name and safe destination`);
        const pdf = link.href.endsWith('.pdf');
        const presentation = /presentation/i.test(link.href);
        check(pdf ? link.classes.includes(presentation ? 'icon-presentation' : 'icon-report') :
          link.classes.includes(link.href.includes('github.com') ? 'icon-github' : 'icon-external'),
          `${width}: ${project.id} resource icon matches its destination`);
      }
    }
    check(resources.filter(project => !project.links.length).map(project => project.id).join(',') ===
      'project-tree,project-eda,project-iot', `${width}: absent resources have no invented actions`);
    check(await page.locator('.hero-content a[href="https://www.kaggle.com/saadsahraoui"]').count() === 1 &&
      await page.locator('.contact-links a[href="https://www.kaggle.com/saadsahraoui"]').count() === 1,
      `${width}: Kaggle appears beside professional profiles`);
    check(await page.locator('.hero-footer .institution-logo').evaluateAll(images =>
      images.length === 2 && images.every(image => getComputedStyle(image).objectFit === 'contain' && image.alt)),
      `${width}: ENSAM and UM5 retain their proportions and alternatives`);

    check(await page.locator('.case-study:not(.case-study--gripper) .preview-open').evaluateAll(links =>
      links.length === 3 && links.every(link => link.getAttribute('href').startsWith('mockups/') &&
        link.getAttribute('href').endsWith('.png') && link.getAttribute('aria-label'))),
      `${width}: all real screenshots link to a named full-resolution PNG`);
    check(await page.locator('.case-study:not(.case-study--gripper) .case-preview img').evaluateAll(images => images.every(image =>
      image.clientHeight >= 140 && image.clientWidth >= image.closest('.case-study').clientWidth * .85)),
      `${width}: application screenshots have readable dimensions rather than compressed banners`);
    check(await page.locator('.case-study--gripper .case-preview img').evaluate(image => image.clientHeight >= 140),
      `${width}: the technical diagram has a sufficiently tall plate`);
    if (width >= 768) {
      const lowerCards = await page.locator('.case-study--saadrent, .case-study--fraud').evaluateAll(cards =>
        cards.map(card => ['.preview-open', '.case-preview figcaption', '.case-identity', '.case-overview > .button']
          .map(selector => {
            const { top, height } = card.querySelector(selector).getBoundingClientRect();
            return { top, height };
          })));
      check(lowerCards[0].every((rect, i) => Math.abs(rect.top - lowerCards[1][i].top) < 2),
        `${width}: lower previews, captions, headings and actions are aligned`);
      check(Math.abs(lowerCards[0][0].height - lowerCards[1][0].height) < 2,
        `${width}: SaadRent and Fraud Detection previews have equal heights`);
    }

    if (width <= 1200) await page.locator('.nav-toggle').click();
    await page.locator('#nav-links a[href="#parcours"]').click();
    await page.waitForFunction(() => location.hash === '#parcours');
    await inspectPage(`${width} integrated parcours`);
    await page.waitForFunction(() => document.querySelector('#nav-links a[href="#parcours"]').getAttribute('aria-current') === 'location');
    check(await page.locator('main > #parcours').count() === 1 && new URL(page.url()).pathname === '/',
      `${width}: parcours remains in the main document with correct active navigation`);
    if (width <= 1200) check(await page.locator('.nav-toggle').getAttribute('aria-expanded') === 'false',
      `${width}: parcours navigation closes the mobile menu`);
    check(await page.locator('.domain-module').count() === 7 && await page.locator('.gripper-types li').count() === 5 &&
      await page.locator('.process-step').count() === 7, `${width}: academic and engineering case content complete`);
    check((await page.locator('.prototype-boundary').textContent()).includes('pas d’un système industriel déployé'),
      `${width}: prototype boundary is explicit`);
    check(await page.locator('.institution-heading .institution-logo, .employer-heading .company-logo').evaluateAll(images =>
      images.length === 3 && images.every(image => image.naturalWidth && image.alt && getComputedStyle(image).objectFit === 'contain')),
      `${width}: institutional and employer logos load without distortion`);
    await page.locator('.career-jump-nav a[href="#approche"]').click();
    await page.waitForFunction(() => window.qaReveals.some(name => String(name).includes('process-step')));
    check(true, `${width}: scroll triggers actual section and process reveals`);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => document.getAnimations().every(animation => animation.playState !== 'running'));
    check(await page.locator('.career-intro-content').evaluate(element => getComputedStyle(element).animationName) === 'none',
      `${width}: reduced motion cancels entrances and active animations`);
    await page.locator('.skip-link').focus();
    await page.keyboard.press('Enter');
    check(await page.locator('#hero').evaluate(element => document.activeElement === element),
      `${width}: keyboard skip link reaches the main portfolio content`);
    if (width <= 1200) {
      await page.locator('.nav-toggle').focus();
      await page.keyboard.press('Enter');
      await page.keyboard.press('Escape');
      check(await page.locator('.nav-toggle').evaluate(element => document.activeElement === element),
        `${width}: Escape restores mobile menu focus in the integrated portfolio`);
    }
    if (width <= 1200) await page.locator('.nav-toggle').click();
    await page.locator('#nav-links a[href="#projects"]').click();
    await page.waitForFunction(() => location.hash === '#projects');
    check(await page.locator('.case-study').count() === 4, `${width}: return to projects within the same document works`);
  }
  const [zoom] = await Promise.all([
    page.waitForEvent('popup'),
    page.locator('.case-study--saadrent .preview-open').click()
  ]);
  await zoom.waitForLoadState('domcontentloaded');
  await zoom.waitForFunction(() => document.images[0]?.naturalWidth > 0);
  check(zoom.url().endsWith('/mockups/saadrent.png') && await zoom.locator('img').evaluate(image =>
    image.naturalWidth === 3298 && image.naturalHeight === 4070), 'click opens the full-resolution 2x PNG');
  await zoom.close();
  await page.goto(`${origin}/parcours.html`);
  await page.waitForURL('**/index.html#parcours');
  check(await page.locator('main > #parcours').count() === 1, 'old parcours URL redirects to the main portfolio section');
  check(failedLocalResponses.length === 0, 'no missing local assets or documents');
  check(errors.length === 0, 'no JavaScript or console errors in the integrated portfolio');
  return { assertions: results.length, results, errors, failedLocalResponses,
    viewports: viewports.map(([width, height]) => `${width}x${height}`), noFormSubmitted: true };
}
