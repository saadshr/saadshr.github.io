// The original theme is always the default; the light theme requires an explicit click.
(() => {
  'use strict';
  const button = document.querySelector('.theme-toggle');
  if (!button) return;
  const label = button.querySelector('span');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  let light = false;
  function render() {
    if (light) document.documentElement.dataset.theme = 'light';
    else delete document.documentElement.dataset.theme;
    button.setAttribute('aria-pressed', String(light));
    const translate = value => window.PortfolioI18n?.text(value) ?? value;
    label.textContent = translate(light ? 'Thème sombre' : 'Thème clair');
    button.setAttribute('aria-label', translate(light ? 'Activer le thème sombre' : 'Activer le thème clair bleu'));
    button.title = button.getAttribute('aria-label');
    themeColor?.setAttribute('content', light ? '#f4f8ff' : '#111b20');
  }
  button.addEventListener('click', () => { light = !light; render(); });
  document.addEventListener('portfolio:languagechange', render);
  button.hidden = false;
  render();
})();
