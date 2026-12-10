async (page) => {
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const initialViewport = page.viewportSize();
  const targets = ['#case-machineguard', '#case-gripper', '#case-bi'];
  const titles = ['MachineGuard AI', 'Gripper Vision AI', 'Smart Industrial Maintenance BI'];
  const links = page.locator('.hero-domain');
  assert(await links.count() === targets.length, 'Expected three domain links');
  const layouts = [];
  for (const width of [1920, 1440, 1280, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const layout = await page.evaluate(() => {
      const nav = document.querySelector('.hero-domains').getBoundingClientRect();
      const photo = document.querySelector('.hero-photo-wrap').getBoundingClientRect();
      return { overflow: document.documentElement.scrollWidth > innerWidth,
        below: nav.top >= photo.bottom, right: nav.left >= photo.right };
    });
    assert(!layout.overflow, `Page overflow at ${width}px`);
    assert(width > 1120 ? layout.right : layout.below, `Incorrect domain placement at ${width}px`);
    layouts.push({ width, ...layout });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (let index = 0; index < targets.length; index++) {
    const link = links.nth(index);
    assert(await link.getAttribute('href') === targets[index], 'Incorrect project destination');
    await link.focus();
    await page.keyboard.press('Enter');
    assert(await page.locator('#case-viewer').evaluate(dialog => dialog.open), 'Dossier did not open');
    assert((await page.locator('#case-viewer-title').textContent()).trim() === titles[index], 'Incorrect dossier opened');
    await page.keyboard.press('Escape');
    // Native dialog.close restores focus before its asynchronous close event runs.
    await page.waitForFunction(() => {
      const target = document.activeElement;
      if (document.documentElement.classList.contains('case-viewer-open') || !target?.classList.contains('hero-domain')) return false;
      const rect = target.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= innerHeight;
    });
    const focused = await link.evaluate(element => {
      const rect = element.getBoundingClientRect();
      return { active: document.activeElement === element, top: rect.top, bottom: rect.bottom, viewport: innerHeight };
    });
    assert(focused.active && focused.top >= 0 && focused.bottom <= focused.viewport,
      `Closing dossier ${index} must restore visible focus: ${JSON.stringify(focused)}`);
  }
  const reducedAnimation = await page.locator('.hero-domains ol').evaluate(element =>
    getComputedStyle(element, '::before').animationName);
  assert(reducedAnimation === 'none', 'Domain motion must stop with reduced motion');
  if (initialViewport) await page.setViewportSize(initialViewport);
  return { layouts, keyboardDestinations: targets.length, focusReturn: true, reducedAnimation };
}
