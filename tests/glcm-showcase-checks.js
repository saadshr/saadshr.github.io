// Invoke on a fresh Playwright context served from the portfolio root.
async page => {
  const origin = new URL(page.url()).origin;
  const results = [];
  for (const width of [1440, 390]) {
    await page.setViewportSize({width, height: 900});
    await page.goto(origin);
    await page.waitForFunction(() => document.documentElement.dataset.caseViewer === 'ready');
    const alignment = await page.locator('.case-study--machineguard, .case-study--glcm').evaluateAll(cards =>
      cards.map(card => { const r = card.getBoundingClientRect(); return {top: r.top, left: r.left, width: r.width}; }));
    if (width === 1440 && (Math.abs(alignment[0].top - alignment[1].top) > 2 || alignment[0].left >= alignment[1].left))
      throw Error('GLCM doit être à côté de MachineGuard');
    await page.locator('.case-overview a[href="#case-glcm"]').click();
    const featuredDialog = page.locator('#case-viewer');
    await featuredDialog.waitFor({state: 'visible'});
    await featuredDialog.locator('#case-glcm img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
    if (await featuredDialog.evaluate(element => element.scrollWidth > element.clientWidth + 1)) throw Error('Débordement du dossier GLCM');
    await page.keyboard.press('Escape');
    await page.locator('.case-study--glcm > #case-glcm').waitFor({state: 'attached'});
    await page.locator('#project-glcm .project-visual svg').scrollIntoViewIfNeeded();
    if (!await page.locator('#project-glcm .project-visual svg').isVisible()) throw Error('Illustration GLCM absente');
    await page.locator('#project-glcm summary').click();
    const dialog = page.locator('#case-viewer');
    await dialog.waitFor({state: 'visible'});
    const media = await dialog.locator('.glcm-gallery img').evaluateAll(async images => {
      await Promise.all(images.map(image => image.decode()));
      return images.map(image => ({loaded: image.naturalWidth === 1920,
        ratio: Math.abs(image.getBoundingClientRect().height - image.getBoundingClientRect().width * 9 / 16) < 2}));
    });
    if (media.length !== 2 || media.some(image => !image.loaded || !image.ratio)) throw Error('Images GLCM incorrectes');
    if (await dialog.evaluate(element => element.scrollWidth > element.clientWidth + 1)) throw Error('Débordement du modal');
    await page.keyboard.press('Escape');
    await page.locator('#project-glcm > details').waitFor({state: 'attached'});
    // The other dossiers continue to use the same existing reader.
    await page.locator('.case-overview a[href="#case-machineguard"]').click();
    await dialog.waitFor({state: 'visible'});
    await page.keyboard.press('Escape');
    results.push({width, glcmImages: media.length, featuredCase: 'ok', modal: 'ok', otherDossier: 'ok'});
  }
  return results;
};
