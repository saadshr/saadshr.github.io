/* Three rolling calendar months. Static snapshot first, daily remote refresh second. */
(() => {
  'use strict';
  const root = document.querySelector('#github-activity');
  if (!root) return;
  const grid = root.querySelector('.contribution-days');
  const months = root.querySelector('.contribution-months');
  const detail = root.querySelector('.contribution-detail');
  let snapshot;
  let selectedDate;
  const en = () => document.documentElement.lang === 'en';
  const date = value => new Date(`${value}T12:00:00Z`);
  const format = (value, options) => new Intl.DateTimeFormat(en() ? 'en-GB' : 'fr-FR', {timeZone:'UTC', ...options}).format(date(value));
  const description = day => `${format(day.date, {dateStyle:'full'})} · ${day.count} contribution${day.count === 1 ? '' : 's'}`;

  function valid(data) {
    if (data?.login !== 'saadshr' || !Array.isArray(data.days) || data.days.length < 89 || data.days.length > 93) return false;
    return data.days.every((day, index) => /^\d{4}-\d{2}-\d{2}$/.test(day.date) &&
      Number.isFinite(date(day.date).getTime()) && Number.isInteger(day.count) && day.count >= 0 &&
      Number.isInteger(day.level) && day.level >= 0 && day.level <= 4 &&
      (!index || date(day.date) - date(data.days[index-1].date) === 86400000)) &&
      data.from === data.days[0].date && data.to === data.days.at(-1).date &&
      data.total === data.days.reduce((sum, day) => sum + day.count, 0) &&
      Number.isFinite(Date.parse(data.updatedAt));
  }

  function select(button, focus = false) {
    grid.querySelector('[tabindex="0"]')?.setAttribute('tabindex', '-1');
    button.tabIndex = 0;
    selectedDate = button.dataset.date;
    detail.textContent = button.getAttribute('aria-label');
    if (focus) button.focus();
  }

  function render() {
    if (!snapshot) return;
    root.querySelectorAll('[data-fr]').forEach(node => { node.textContent = en() ? node.dataset.en : node.dataset.fr; });
    grid.setAttribute('aria-label', en() ? 'Daily contributions' : 'Contributions quotidiennes');
    // Do not move focus during FR/EN switching or a background refresh.
    const focused = grid.contains(document.activeElement);
    grid.replaceChildren();
    months.replaceChildren();
    const offset = date(snapshot.from).getUTCDay();
    const columns = Math.ceil((offset + snapshot.days.length) / 7);
    root.style.setProperty('--contribution-weeks', columns);
    let previousMonth;
    snapshot.days.forEach((day, index) => {
      const column = Math.floor((offset + index) / 7) + 1;
      const month = day.date.slice(0, 7);
      if (month !== previousMonth) {
        const label = document.createElement('span');
        label.textContent = format(day.date, {month:'short'});
        label.style.gridColumn = String(column);
        if (column >= columns - 1) label.style.justifySelf = 'end';
        months.append(label);
        previousMonth = month;
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'contribution-day';
      button.dataset.level = String(day.level);
      button.dataset.date = day.date;
      button.style.gridColumn = String(column);
      button.style.gridRow = String(date(day.date).getUTCDay() + 1);
      button.tabIndex = -1;
      button.setAttribute('aria-label', description(day));
      button.title = description(day);
      grid.append(button);
    });
    const buttons = [...grid.children];
    select(buttons.find(button => button.dataset.date === selectedDate) || buttons.at(-1), focused);
    root.querySelector('.contribution-total').textContent = `${snapshot.total.toLocaleString(en() ? 'en-GB' : 'fr-FR')} contributions`;
    root.querySelector('.contribution-range').textContent = `${format(snapshot.from, {day:'numeric',month:'short'})} — ${format(snapshot.to, {day:'numeric',month:'short',year:'numeric'})}`;
    const updated = snapshot.updatedAt.slice(0, 10);
    root.querySelector('.contribution-updated').textContent = `${en() ? 'Updated' : 'Mis à jour le'} ${format(updated, {dateStyle:'medium'})}`;
    root.querySelector('.contribution-content').hidden = false;
    root.querySelector('.contribution-fallback').hidden = true;
  }

  grid.addEventListener('focusin', event => { if (event.target.matches('button')) select(event.target); });
  grid.addEventListener('pointerover', event => { if (event.target.matches('button')) detail.textContent = event.target.getAttribute('aria-label'); });
  grid.addEventListener('pointerleave', () => { detail.textContent = grid.querySelector('[tabindex="0"]').getAttribute('aria-label'); });
  grid.addEventListener('click', event => { if (event.target.matches('button')) select(event.target); });
  grid.addEventListener('keydown', event => {
    const buttons = [...grid.children];
    const index = buttons.indexOf(event.target);
    const moves = {ArrowRight:7,ArrowLeft:-7,ArrowDown:1,ArrowUp:-1};
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : index + moves[event.key];
    if (index < 0 || !Number.isFinite(next)) return;
    event.preventDefault();
    select(buttons[Math.max(0, Math.min(buttons.length - 1, next))], true);
  });
  document.addEventListener('portfolio:languagechange', render);
  if (valid(window.PORTFOLIO_CONTRIBUTIONS)) { snapshot = window.PORTFOLIO_CONTRIBUTIONS; render(); }
  // Local file previews use the bundled snapshot; no CORS error or credential needed.
  if (location.protocol === 'https:' || location.protocol === 'http:') {
    fetch('https://raw.githubusercontent.com/saadshr/saadshr.github.io/main/assets/data/github-contributions.json', {
      cache:'no-cache', credentials:'omit', signal:AbortSignal.timeout(8000)
    }).then(response => { if (!response.ok) throw new Error('Snapshot unavailable'); return response.json(); })
      .then(data => {
        if (valid(data) && (!snapshot || data.updatedAt > snapshot.updatedAt)) { snapshot = data; render(); }
      }).catch(() => { /* Keep the last verified snapshot and its visible update date. */ });
  }
})();
