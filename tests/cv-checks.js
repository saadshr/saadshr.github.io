// Run on a connected Playwright page served from the portfolio root.
// Checks native PDF navigation and downloading without submitting any forms.
async page => {
  const origin = new URL(page.url()).origin;
  const results = [];
  const check = (condition, message) => {
    if (!condition) throw new Error(message);
    results.push(message);
  };
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [[1440, 900], [1280, 640], [1024, 768], [768, 1024], [390, 844], [375, 812], [320, 700]]) {
    await page.setViewportSize({ width, height });
    await page.goto(origin);
    await page.evaluate(() => document.fonts.ready);
    const links = page.locator('.hero-cv-actions a');
    check(await links.count() === 2, `${width}: both CV actions are present`);
    const boxes = await links.evaluateAll(elements => elements.map(element => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height };
    }));
    check(Math.abs(boxes[0].y - boxes[1].y) < 2 && boxes[0].x + boxes[0].width <= boxes[1].x,
      `${width}: CV actions are side by side without overlap`);
    check(boxes.every(box => box.x >= 0 && box.x + box.width <= width && box.height >= 44),
      `${width}: CV actions fit and have accessible target sizes`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}: no horizontal overflow`);
    if (width >= 768) {
      check(await page.locator('#hero').evaluate(element => element.getBoundingClientRect().bottom <= innerHeight + 1),
        `${width}: desktop and tablet hero fits the first screen`);
    }
  }
  const view = page.locator('.hero-cv-actions a').first();
  const download = page.locator('.hero-cv-actions a').last();
  check(await view.getAttribute('href') === 'saad_sahraoui_cv.pdf' && await view.getAttribute('target') === '_blank'
    && (await view.getAttribute('rel')).split(' ').includes('noopener') && await view.getAttribute('download') === null,
    'preview opens the existing PDF safely in a new tab');
  check(await download.getAttribute('href') === 'saad_sahraoui_cv.pdf' && await download.getAttribute('download') !== null,
    'download uses the native download attribute for the same PDF');
  const pdf = await page.request.get(`${origin}/saad_sahraoui_cv.pdf`);
  check(pdf.ok() && pdf.headers()['content-type'].includes('application/pdf') && (await pdf.body()).subarray(0, 4).toString() === '%PDF',
    'CV resource is an available, valid PDF');
  const [popup] = await Promise.all([page.waitForEvent('popup'), view.click()]);
  await popup.waitForLoadState('domcontentloaded');
  check(popup.url().endsWith('/saad_sahraoui_cv.pdf'), 'preview click opens the PDF in a new tab');
  await popup.close();
  const [file] = await Promise.all([page.waitForEvent('download'), download.click()]);
  check(file.suggestedFilename() === 'saad_sahraoui_cv.pdf' && await file.failure() === null,
    'download click successfully saves the expected CV filename');
  return { assertions: results.length, results, noFormSubmitted: true };
}
