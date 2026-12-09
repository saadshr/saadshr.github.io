// Invoke on a fresh Playwright context served from the portfolio root.
async page => {
  const origin = new URL(page.url()).origin;
  const results = [];
  for (const width of [1440, 390]) {
    await page.setViewportSize({width, height: 900});
    await page.goto(origin);
    await page.waitForFunction(() => document.documentElement.dataset.caseViewer === 'ready');
    await page.locator('#project-glcm .glcm-preview').evaluate(image => image.decode());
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
    results.push({width, glcmImages: media.length, modal: 'ok', otherDossier: 'ok'});
  }
  return results;
};
