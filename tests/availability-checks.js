async (page) => {
  let checks = 0;
  const check = (value, label) => { if (!value) throw Error(label); checks++; };
  const note = page.locator('.availability-note');
  check(await note.evaluate(el => !document.querySelector('form').contains(el) && Boolean(document.querySelector('form').compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)), 'Availability sits after, outside the form');
  await page.locator('#feedback-name').fill('Availability QA');
  for (const theme of ['dark', 'light']) {
    if (await page.locator('html').getAttribute('data-theme') !== (theme === 'light' ? 'light' : null)) await page.locator('.theme-toggle').click();
    for (const language of ['fr', 'en']) {
      await page.locator(`[data-language="${language}"]`).click();
      const title = await note.locator('h3').innerText();
      check(title === (language === 'fr' ? 'Disponible pour un stage PFA de 2 mois en IA / Data Science' : 'Available for a 2-month PFA internship in AI / Data Science'), `${theme}/${language} translated availability`);
      check((await note.locator('.availability-signature').innerText()).includes(language === 'fr' ? 'Étudiant ingénieur — ENSAM Rabat' : 'Engineering student — ENSAM Rabat'), 'Translated signature');
      check(await note.evaluate(el => parseFloat(getComputedStyle(el.querySelector('h3')).fontSize) >= 16 && parseFloat(getComputedStyle(el.querySelector(':scope > p')).fontSize) >= 16 && parseFloat(getComputedStyle(el.querySelector('.availability-signature strong')).fontSize) >= 16 && parseFloat(getComputedStyle(el.querySelector('.availability-signature > span > span')).fontSize) >= 14), 'Readable availability and signature type sizes');
      for (const width of [1440, 768, 390, 320]) {
        await page.setViewportSize({width, height:900}); await note.scrollIntoViewIfNeeded();
        const box = await note.boundingBox();
        check(box.x >= 0 && box.x + box.width <= width + 1 && !await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), `${theme}/${language}/${width} fits`);
      }
      if (await page.evaluate(() => Boolean(window.axe))) {
        const violations = await page.evaluate(async () => (await axe.run(document.querySelector('#commentaires'), {runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v => ({id:v.id,targets:v.nodes.map(n => n.target)})));
        check(!violations.length, `${theme}/${language} accessible contact: ${JSON.stringify(violations)}`);
      }
    }
  }
  check(await page.locator('#feedback-name').inputValue() === 'Availability QA', 'Form value survives theme and language switches');
  await page.locator('form').evaluate(form => form.reset());
  check(await note.locator('.availability-note-domains li').count() === 3, 'Three areas of interest');
  return {checks, passed:true, formSubmitted:false};
}
