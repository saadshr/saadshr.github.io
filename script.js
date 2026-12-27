// The navigation stays fully visible when JavaScript is unavailable.
const translate = value => window.PortfolioI18n?.text(value) ?? value;

function setupMobileNavigation() {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('#nav-links');
  const mobile = matchMedia('(max-width: 75rem)');
  let open = false;

  function render() {
    toggle.hidden = !mobile.matches;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', translate(open ? 'Fermer le menu' : 'Ouvrir le menu'));
    links.hidden = mobile.matches && !open;
  }

  toggle.addEventListener('click', () => {
    open = !open;
    render();
    scheduleReadingUpdate();
  });
  links.addEventListener('click', event => {
    if (!event.target.closest('a') || !mobile.matches) return;
    open = false;
    render();
    scheduleReadingUpdate();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !open) return;
    open = false;
    render();
    toggle.focus();
    scheduleReadingUpdate();
  });
  mobile.addEventListener('change', () => {
    open = false;
    render();
  });
  document.addEventListener('portfolio:languagechange', render);
  render();
}

const controls = document.querySelector('.project-controls');
const filters = [...(controls?.querySelectorAll('button[data-filter]') ?? [])];
const projectGrid = document.querySelector('#projects-grid');
const projects = [...(projectGrid?.querySelectorAll('[data-category]') ?? [])];
const projectCount = controls?.querySelector('.project-count');

function showProjects(category) {
  if (!projectGrid || !projectCount) return;
  let count = 0;
  for (const project of projects) {
    project.hidden = category !== 'all' && project.dataset.category !== category;
    if (!project.hidden) count += 1;
  }
  for (const button of filters) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  }
  projectCount.textContent = window.PortfolioI18n?.language === 'en' ?
    `${count} project${count === 1 ? '' : 's'}` : `${count} projet${count === 1 ? '' : 's'}`;
}

for (const button of filters) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    showProjects(button.dataset.filter);
    projectGrid.classList.remove('is-filtered');
    requestAnimationFrame(() => projectGrid.classList.add('is-filtered'));
    scheduleReadingUpdate();
  });
}
showProjects('all');
if (controls) controls.hidden = false;

const navigation = document.querySelector('#nav');
const progress = navigation.querySelector('.reading-progress');
const destinations = [...navigation.querySelectorAll('.nav-links a[href^="#"]')].map(link => ({
  link,
  section: document.querySelector(link.hash)
})).filter(destination => destination.section);

if (projectGrid) destinations.push({ link: navigation.querySelector('a[href="#projects"]'), section: document.querySelector('#project-archive') });

let scheduled = false;
let activeLink;

function updateReadingPosition() {
  scheduled = false;
  const { scrollHeight, clientHeight } = document.documentElement;
  const scrollableHeight = scrollHeight - clientHeight;
  const position = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  progress.style.transform = `scaleX(${Math.max(0, Math.min(position, 1))})`;
  if (!destinations.length) return;

  const line = Math.max(0, navigation.getBoundingClientRect().bottom) + 56;
  let current = destinations[0];
  for (const destination of [...destinations].sort((a, b) =>
    a.section.getBoundingClientRect().top - b.section.getBoundingClientRect().top)) {
    if (destination.section.getBoundingClientRect().top <= line) current = destination;
  }
  if (scrollableHeight > 0 && window.scrollY >= scrollableHeight - 2) {
    current = destinations.find(destination => destination.section.id === 'contact');
  }
  if (activeLink !== current.link) {
    activeLink?.removeAttribute('aria-current');
    current.link.setAttribute('aria-current', 'location');
    activeLink = current.link;
  }
}

function scheduleReadingUpdate() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateReadingPosition);
}

window.addEventListener('scroll', scheduleReadingUpdate, { passive: true });
window.addEventListener('resize', scheduleReadingUpdate);
window.addEventListener('pageshow', scheduleReadingUpdate);
window.addEventListener('load', scheduleReadingUpdate);
updateReadingPosition();


function setupProjectMotion() {
  if (!controls || !projectGrid) return;
  const visuals = [...document.querySelectorAll('.project-visual')];
  const toggle = controls.querySelector('.project-motion-toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = true;

  function syncMotion() {
    const enabled = active && !reducedMotion.matches;
    const state = enabled && !document.hidden ? 'running' : 'paused';
    projectGrid.dataset.motion = state;
    document.documentElement.dataset.projectMotion = state;
    toggle.hidden = reducedMotion.matches;
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.textContent = translate(enabled ? 'Animations : actives' : 'Animations : en pause');
  }

  // Avoid animating illustrations outside the viewport or hidden by a filter.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('is-animating', entry.isIntersecting);
      }
    });
    visuals.forEach(visual => observer.observe(visual));
  } else {
    visuals.forEach(visual => visual.classList.add('is-animating'));
  }

  toggle.addEventListener('click', () => {
    active = !active;
    syncMotion();
  });
  reducedMotion.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  document.addEventListener('portfolio:languagechange', syncMotion);
  syncMotion();
}

setupProjectMotion();
setupMobileNavigation();

// Keep the four project previews stable while their complete dossiers are read.
function setupCaseViewer() {
  const dialog = document.querySelector('#case-viewer');
  if (!dialog || typeof dialog.showModal !== 'function') return null;
  const body = dialog.querySelector('.case-viewer-body');
  const title = dialog.querySelector('#case-viewer-title');
  const closeButton = dialog.querySelector('.case-viewer-close');
  const locations = new Map();
  let active;
  let opener;
  let openerScroll;

  for (const dossier of document.querySelectorAll('.case-dossier, #project-glcm > .archive-details')) {
    const marker = document.createComment('Dossier location');
    dossier.before(marker);
    locations.set(dossier, {
      marker,
      heading: dossier.closest('.case-study, .proj-card').querySelector('h3')
    });
  }

  function restore() {
    if (!active) return;
    const { marker } = locations.get(active);
    marker.after(active);
    active.open = false;
    active = null;
    document.documentElement.classList.remove('case-viewer-open');
    if (openerScroll) window.scrollTo({ ...openerScroll, behavior: 'instant' });
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    scheduleReadingUpdate();
  }

  function open(dossier, trigger) {
    if (!locations.has(dossier) || (dialog.open && active === dossier)) return;
    if (active) restore();
    opener = trigger instanceof HTMLElement && trigger !== document.body ? trigger :
      document.querySelector(`.case-overview a[href="#${dossier.id}"]`);
    openerScroll = opener?.closest('.hero-domains') ? { left: window.scrollX, top: window.scrollY } : null;
    active = dossier;
    title.textContent = locations.get(dossier).heading.textContent;
    body.append(dossier);
    dossier.open = true;
    document.querySelector('#projects').scrollIntoView({ block: 'start' });
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    document.documentElement.classList.add('case-viewer-open');
    closeButton.focus({ preventScroll: true });
    // Initial fragment navigation can move focus after the deferred script runs.
    requestAnimationFrame(() => {
      if (dialog.open) {
        dialog.scrollTop = 0;
        closeButton.focus({ preventScroll: true });
      }
    });
  }

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', restore);
  document.addEventListener('portfolio:languagechange', () => {
    if (active) title.textContent = locations.get(active).heading.textContent;
  });
  const glcm = document.querySelector('#project-glcm > .archive-details');
  glcm?.querySelector('summary').addEventListener('click', event => {
    event.preventDefault();
    open(glcm, event.currentTarget);
  });
  document.documentElement.dataset.caseViewer = 'ready';
  return { open, close: () => { if (dialog.open) dialog.close(); } };
}

const caseViewer = setupCaseViewer();

// Hash destinations remain useful inside native disclosures and filtered entries.
function revealDestination() {
  let id;
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch {
    return;
  }
  const target = id && document.getElementById(id);
  if (!target) {
    caseViewer?.close();
    return;
  }
  const dossier = target.closest('details');
  if (caseViewer && dossier?.classList.contains('case-dossier')) {
    caseViewer.open(dossier, document.activeElement);
    return;
  }
  caseViewer?.close();
  const project = target.closest('#projects-grid > article');
  if (project) {
    if (project.hidden) showProjects('all');
    project.querySelector('details').open = true;
  }
  if (dossier) dossier.open = true;
  requestAnimationFrame(() => {
    target.scrollIntoView({ block: 'start' });
    scheduleReadingUpdate();
  });
}
window.addEventListener('hashchange', revealDestination);
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  const dossier = link && document.getElementById(link.hash.slice(1));
  if (caseViewer && dossier?.classList.contains('case-dossier')) {
    event.preventDefault();
    if (link.hash !== location.hash) history.pushState(null, '', link.hash);
    caseViewer.open(dossier, link);
    return;
  }
  if (link && link.hash === location.hash) revealDestination();
});
for (const details of document.querySelectorAll('details')) {
  details.addEventListener('toggle', scheduleReadingUpdate);
}
revealDestination();

// One bounded reveal per specimen; content remains visible without JS or motion.
function setupEditorialReveals() {
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const running = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (preference.matches) continue;
      const distance = entry.target.matches('h2, .section-heading, .cases-heading, .skills-heading') ? 6 : 10;
      const animation = entry.target.animate([
        { opacity: .65, transform: `translateY(${distance}px)` },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 440, easing: 'cubic-bezier(.2,.7,.3,1)' });
      running.add(animation);
      animation.finished.catch(() => {}).finally(() => running.delete(animation));
    }
  }, { threshold: .08 });
  document.querySelectorAll('.case-study, .skill-card, .experience-card, .section-heading, .cases-heading, .skills-heading, .contact-title, .career-intro-content, .study-content, .career-case-header, .domain-module, .process-step, .career-deliverable').forEach(element => observer.observe(element));
  preference.addEventListener('change', () => {
    if (preference.matches) running.forEach(animation => animation.cancel());
  });
}
setupEditorialReveals();

document.addEventListener('portfolio:languagechange', () => {
  showProjects(filters.find(button => button.getAttribute('aria-pressed') === 'true')?.dataset.filter ?? 'all');
  scheduleReadingUpdate();
});

// Lightweight, decorative data paths; pause off-screen, in background tabs or on request.
function setupHeroSignal() {
  const hero = document.querySelector('#hero');
  const toggle = hero.querySelector('.hero-motion-toggle');
  hero.querySelector('.hero-tools').hidden = false;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  let visible = true;
  function render() {
    hero.dataset.signalMotion = paused || preference.matches || !visible || document.hidden ? 'paused' : 'running';
    toggle.hidden = preference.matches;
    toggle.setAttribute('aria-pressed', String(paused));
    const label = translate(paused ? 'Reprendre le fond animé' : 'Mettre le fond animé en pause');
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }
  toggle.addEventListener('click', () => { paused = !paused; render(); });
  preference.addEventListener('change', render);
  document.addEventListener('visibilitychange', render);
  document.addEventListener('portfolio:languagechange', render);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; render(); }).observe(hero);
  }
  render();
}
setupHeroSignal();

// Pause the decorative workflow when it is off-screen, in a background tab or on request.
function setupIndustrialWorkflow() {
  const workflow = document.querySelector('.industrial-workflow');
  if (!workflow) return;
  const toggle = workflow.querySelector('.workflow-motion-toggle');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  let visible = false;
  function render() {
    workflow.dataset.motion = paused || preference.matches || !visible || document.hidden ? 'paused' : 'running';
    toggle.hidden = preference.matches;
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.setAttribute('aria-label', translate(paused ? 'Reprendre le schéma animé' : 'Mettre le schéma en pause'));
  }
  toggle.addEventListener('click', () => { paused = !paused; render(); });
  preference.addEventListener('change', render);
  document.addEventListener('visibilitychange', render);
  document.addEventListener('portfolio:languagechange', render);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; render(); }).observe(workflow);
  } else {
    visible = true;
  }
  render();
}
setupIndustrialWorkflow();
