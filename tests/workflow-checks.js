async (page) => {
  let checks = 0;
  const check = (condition, message) => { if (!condition) throw new Error(message); checks++; };
  const workflow = page.locator('.industrial-workflow');
  const toggle = workflow.locator('.workflow-motion-toggle');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  check(await workflow.evaluate(element => !document.querySelector('form').contains(element) &&
    Boolean(document.querySelector('.availability-signature').compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)), 'Workflow follows the signature outside the form');
  await page.locator('#feedback-name').fill('Workflow QA');
  for (const theme of ['dark', 'light']) {
    await page.evaluate(value => {
      if ((document.documentElement.dataset.theme === 'light') !== (value === 'light')) document.querySelector('.theme-toggle').click();
    }, theme);
    for (const language of ['fr', 'en']) {
      await page.locator(`[data-language="${language}"]`).click();
      check(await workflow.locator('h4').textContent() === (language === 'fr' ?
        'De la donnée industrielle au prototype' : 'From industrial data to a prototype'), 'Translated workflow title');
      const labels = await workflow.locator('li strong').allTextContents();
      check(labels.join('|') === (language === 'fr' ? 'Données|Préparation|Modèle|Évaluation|Interface' :
        'Data|Preparation|Model|Evaluation|Interface'), 'Five translated steps in order');
      check(await workflow.evaluate(element => {
        const icon = element.querySelector('.workflow-icon');
        return icon.getBoundingClientRect().width >= 52 &&
          parseFloat(getComputedStyle(icon.querySelector('svg')).width) >= 28 &&
          parseFloat(getComputedStyle(element.querySelector('.workflow-copy strong')).fontSize) >= 16 &&
          parseFloat(getComputedStyle(element.querySelector('.workflow-copy > span')).fontSize) >= 14;
      }), 'Enlarged icons and readable text');
      for (const width of [1440, 1024, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await workflow.scrollIntoViewIfNeeded();
        const layout = await workflow.evaluate(element => {
          const icons = [...element.querySelectorAll('.workflow-icon')].map(icon => icon.getBoundingClientRect());
          const width = element.clientWidth;
          return { horizontal: Math.abs(icons[0].top - icons[1].top) < 1,
            vertical: Math.abs(icons[0].left - icons[1].left) < 1,
            wide: width >= 512,
            fits: [...element.querySelectorAll('*')].every(child => {
              const box = child.getBoundingClientRect(); return box.width === 0 || (box.left >= 0 && box.right <= innerWidth + 1);
            }) };
        });
        check(layout.fits && (layout.wide ? layout.horizontal : layout.vertical), `${theme}/${language}/${width} layout fits`);
        if (width === 1440) {
          check(await workflow.evaluate(element => {
            const panel = document.querySelector('#commentaires');
            const padding = parseFloat(getComputedStyle(panel).paddingBottom);
            return Math.abs(panel.getBoundingClientRect().bottom - element.querySelector('ol').getBoundingClientRect().bottom - padding) < 2;
          }), 'Desktop workflow fills the panel down to its bottom padding');
        }
      }
      if (await page.evaluate(() => Boolean(window.axe))) {
        const violations = await page.evaluate(async () => (await axe.run(document.querySelector('.industrial-workflow'), {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] }
        })).violations.map(item => item.id));
        check(!violations.length, `Workflow accessibility: ${violations.join(', ')}`);
      }
    }
  }
  check(await toggle.isHidden(), 'Animation control hidden with reduced motion');
  check(await workflow.locator('ol').evaluate(element => getComputedStyle(element, '::after').animationName) === 'none', 'Reduced motion disables the signal');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await workflow.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('.industrial-workflow').dataset.motion === 'running');
  check(await workflow.locator('ol').evaluate(element => getComputedStyle(element, '::after').animationName) === 'workflow-flow-vertical', 'Mobile signal follows the vertical path');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await workflow.scrollIntoViewIfNeeded();
  check(await workflow.locator('ol').evaluate(element => getComputedStyle(element, '::after').animationName) === 'workflow-flow-horizontal', 'Desktop signal follows the horizontal path');
  const initialSignal = await workflow.locator('ol').evaluate(element => parseFloat(getComputedStyle(element, '::after').left));
  await page.waitForFunction(initial => Math.abs(parseFloat(getComputedStyle(document.querySelector('.workflow-steps'), '::after').left) - initial) > 1, initialSignal);
  check(true, 'Visible signal actually advances');
  await toggle.focus();
  await page.keyboard.press('Enter');
  check(await toggle.getAttribute('aria-pressed') === 'true' && await workflow.getAttribute('data-motion') === 'paused', 'Keyboard pauses the signal');
  check(await workflow.locator('ol').evaluate(element => getComputedStyle(element, '::after').animationPlayState) === 'paused', 'CSS animation is paused');
  check(await toggle.getAttribute('aria-label') === 'Resume workflow animation', 'Pause action name updates in English');
  await page.locator('[data-language="fr"]').click();
  await workflow.scrollIntoViewIfNeeded();
  check(await toggle.getAttribute('aria-label') === 'Reprendre le schéma animé', 'Paused action translates to French');
  await toggle.click();
  await page.waitForFunction(() => document.querySelector('.industrial-workflow').dataset.motion === 'running');
  await page.locator('#hero').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('.industrial-workflow').dataset.motion === 'paused');
  check(true, 'Signal pauses outside the viewport');
  check(await page.locator('#feedback-name').inputValue() === 'Workflow QA', 'Form state survives theme and language switches');
  await page.locator('form').evaluate(form => form.reset());
  return { checks, passed: true, formSubmitted: false };
}
