// Field Test: task tabs, the check inspector, and entrances. The page reads fully without this file.
(() => {
  const data = JSON.parse(document.getElementById('field-test-data').textContent);
  const label = data.conditions;

  // Tabs: roving tabindex with arrow keys, Home and End.
  const tabs = [...document.querySelectorAll('[role=tab]')];
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    clear();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      select(tabs[(n + tabs.length) % tabs.length], true);
    });
  });

  // Inspector: what the grader saw for one check in one run.
  const ins = document.querySelector('.inspector');
  const empty = ins.querySelector('.ins-empty');
  const body = ins.querySelector('.ins-body');
  let active = null;
  function clear() {
    if (active) active.setAttribute('aria-pressed', 'false');
    active = null; body.hidden = true; empty.hidden = false;
  }
  function describe(detail) {
    if (detail === undefined || detail === null) return '';
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) return detail.length ? detail.map((d) => (typeof d === 'string' ? d : JSON.stringify(d))).join('\n') : '';
    return Object.entries(detail).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join('\n');
  }
  document.querySelectorAll('.cell').forEach((cell) => {
    cell.setAttribute('aria-pressed', 'false');
    cell.addEventListener('click', () => {
      const task = data.tasks[cell.dataset.task];
      const [condition, trial] = cell.dataset.run.split('-');
      const run = task.runs.find((r) => r.condition === condition && String(r.trial) === trial);
      const check = task.checks.find((c) => c.id === cell.dataset.check);
      const res = run.checks[check.id] || { pass: false };
      if (active) active.setAttribute('aria-pressed', 'false');
      active = cell; cell.setAttribute('aria-pressed', 'true');
      ins.querySelector('.ins-run').textContent = `${task.short}  /  ${label[condition]}, run ${trial}  /  ${run.passed} of ${run.total} checks`;
      ins.querySelector('.ins-name').textContent = check.name;
      const result = ins.querySelector('.ins-result');
      result.textContent = res.pass ? 'Passed' : 'Failed';
      result.classList.toggle('is-fail', !res.pass);
      ins.querySelector('.ins-detail').textContent = describe(res.detail);
      empty.hidden = true; body.hidden = false;
    });
  });

  // Entrances: rise once into view; bars draw as their section arrives.
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches || !('IntersectionObserver' in window)) return;
  const groups = [['.lib-head', 0], ['.collections li', 50], ['.split-head', 0], ['.trow', 70], ['.head-row', 0], ['.matrix-wrap', 0],
    ['.task-head', 0], ['.defects', 0], ['.t1-shots .shot', 80], ['.gallery .shot', 60], ['.ledger-row', 70], ['.skills li', 30],
    ['.method > div', 90], ['.cta-in', 0]];
  const score = document.querySelector('.score');
  requestAnimationFrame(() => requestAnimationFrame(() => score.classList.add('in')));
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  groups.forEach(([sel, step]) => document.querySelectorAll(sel).forEach((el, i) => {
    el.classList.add('reveal');
    el.style.setProperty('--d', `${Math.min(i * step, 480)}ms`);
    io.observe(el);
  }));
})();
