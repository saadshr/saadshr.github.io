// Run on a connected Playwright page served from the portfolio root; no form submission.
async page => {
  const origin = new URL(page.url()).origin;
  const results = [];
  const check = (condition, message) => {
    if (!condition) throw new Error(message);
    results.push(message);
  };
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [[1440, 900], [1280, 640], [1024, 768], [768, 1024], [390, 844], [320, 700]]) {
    await page.setViewportSize({ width, height });
    await page.goto(origin);
    await page.evaluate(() => document.fonts.ready);
    for (const id of ['gripper', 'bi', 'saadrent', 'fraud', 'machineguard', 'glcm']) {
      const trigger = page.locator(`.case-overview a[href="#case-${id}"]`);
      await trigger.click();
      const dialog = page.locator('#case-viewer');
      check(await dialog.evaluate(element => element.open), `${width}/${id}: dossier opens`);
      await dialog.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
      const media = await dialog.evaluate(element => {
        const overflow = element.scrollWidth > element.clientWidth;
        const images = [...element.querySelectorAll('.case-report img')].map(image => {
          const style = getComputedStyle(image);
          const contentWidth = image.getBoundingClientRect().width - parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth);
          const contentHeight = image.getBoundingClientRect().height - parseFloat(style.borderTopWidth) - parseFloat(style.borderBottomWidth);
          return { loaded: image.naturalWidth > 0,
            ratioError: Math.abs(contentHeight - contentWidth * image.naturalHeight / image.naturalWidth),
            fillsFrame: Math.abs(image.getBoundingClientRect().width - image.closest('a').getBoundingClientRect().width) < 2 };
        });
        const drawings = [...element.querySelectorAll('.case-evidence svg')].map(svg => {
          const viewBox = svg.viewBox.baseVal;
          const bounds = svg.getBoundingClientRect();
          return Math.abs(bounds.height - bounds.width * viewBox.height / viewBox.width) < 2;
        });
        return { overflow, images, drawings };
      });
      check(!media.overflow, `${width}/${id}: dossier fits without horizontal overflow`);
      check(media.images.length + media.drawings.length > 0 && media.images.every(image =>
        image.loaded && image.ratioError < 2 && image.fillsFrame) && media.drawings.every(Boolean),
        `${width}/${id}: screenshot and SVG frames match their intrinsic proportions without letterboxing`);
      if (id === 'bi') {
        check(await dialog.locator('.case-report a').getAttribute('href') === 'mockups/maintenance-bi.png',
          `${width}: BI dossier links to the current full-resolution dashboard`);
      }
      await page.keyboard.press('Escape');
      check(await trigger.evaluate(element => document.activeElement === element), `${width}/${id}: closing restores trigger focus`);
    }
  }
  return { assertions: results.length, results, noFormSubmitted: true };
}
