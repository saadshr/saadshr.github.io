// Translate text nodes in place: links, media, user input and dossier nodes stay intact.
(() => {
  'use strict';
  const english = window.PORTFOLIO_EN;
  if (!english) return; // The original French document remains fully usable.
  const sourceText = new WeakMap();
  const sourceAttributes = new WeakMap();
  const normalise = value => value.replace(/\s+/gu, ' ').trim();
  let language = 'fr';

  function text(value) {
    if (language !== 'en') return value;
    const translated = english[normalise(value)];
    return translated ? value.replace(value.trim(), translated) : value;
  }

  function translateDocument() {
    const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.parentElement?.closest('script, style, code, pre, [translate="no"]') ?
          NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!sourceText.has(node)) sourceText.set(node, node.nodeValue);
      const value = language === 'en' && node.parentElement?.dataset.i18nEn ?
        sourceText.get(node).replace(sourceText.get(node).trim(), node.parentElement.dataset.i18nEn) : text(sourceText.get(node));
      if (node.nodeValue !== value) node.nodeValue = value;
    }
    for (const element of document.querySelectorAll('[aria-label], [title], [placeholder], [alt], meta[name="description"], meta[property^="og:"]')) {
      if (element.closest('[translate="no"]')) continue;
      if (!sourceAttributes.has(element)) sourceAttributes.set(element, new Map());
      const originals = sourceAttributes.get(element);
      for (const name of ['aria-label', 'title', 'placeholder', 'alt', 'content']) {
        if (!element.hasAttribute(name)) continue;
        if (!originals.has(name)) originals.set(name, element.getAttribute(name));
        element.setAttribute(name, text(originals.get(name)));
      }
    }
    document.documentElement.lang = language;
    document.querySelector('meta[property="og:locale"]')?.setAttribute('content', language === 'en' ? 'en_GB' : 'fr_FR');
    for (const button of document.querySelectorAll('[data-language]')) {
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    }
  }

  function setLanguage(next, persist = true) {
    if (!['fr', 'en'].includes(next)) return;
    const changed = next !== language;
    language = next;
    translateDocument();
    if (persist) {
      try { localStorage.setItem('portfolio-language', language); } catch { /* Storage may be disabled. */ }
    }
    document.dispatchEvent(new CustomEvent('portfolio:languagechange', { detail: { language } }));
    if (changed && persist) {
      document.querySelector('#language-status').textContent = text(language === 'en' ?
        'Version anglaise affichée.' : 'Version française affichée.');
    }
  }

  window.PortfolioI18n = Object.freeze({ text, get language() { return language; } });
  for (const button of document.querySelectorAll('[data-language]')) {
    button.addEventListener('click', () => setLanguage(button.dataset.language));
  }
  document.querySelector('.language-switch').hidden = false;
  for (const button of document.querySelectorAll('[data-language-toggle]')) {
    button.hidden = false;
    button.addEventListener('click', () => setLanguage(language === 'fr' ? 'en' : 'fr'));
  }
  document.querySelector('.hero-tools').hidden = false;
  let saved;
  try { saved = localStorage.getItem('portfolio-language'); } catch { /* Default to French. */ }
  setLanguage(saved === 'en' ? 'en' : 'fr', false);
})();
