(() => {
  const $ = (q, parent = document) => parent.querySelector(q);
  const all = (q, parent = document) => Array.from(parent.querySelectorAll(q));
  const menu = $('.menu');
  function openMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    $('.mast').classList.toggle('open', open);
  }
  menu.addEventListener('click', () => openMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) openMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      openMenu(false);
      menu.focus();
    }
  });
  const clock = $('#clock');
  if (clock) {
    const time = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Dhaka', hour:'2-digit', minute:'2-digit'});
    function tick() {clock.textContent = time.format(new Date()) + ' · UTC+6';}
    tick();
    setInterval(tick, 30000);
  }

  // Expose a single state to the graphic, the comparison text and assistive technology.
  all('[data-map], [data-swap]').forEach(panel => {
    const selectors = all('button', panel);
    selectors.forEach(button => button.addEventListener('click', () => {
      const state = button.dataset.choice || button.dataset.switch;
      panel.dataset.state = state;
      selectors.forEach(el => el.setAttribute('aria-pressed', String(el === button)));
      const caption = $('[data-map-caption]', panel);
      if (caption) caption.textContent = (state === 'after' ? '0' : '46') + ' orphan pages';
      all('[data-version]', panel).forEach(el => el.hidden = el.dataset.version !== state);
    }));
  });

  const search = $('#case-search');
  if (!search) return;
  const filters = all('[data-case-filter]');
  const projects = all('[data-case-category]');
  let selected;
  function apply(updateURL = true) {
    const query = search.value.trim().toLowerCase();
    const terms = query.split(/\s+/).filter(Boolean);
    let count = 0;
    projects.forEach(project => {
      const description = (project.textContent + ' ' + project.dataset.keywords).toLowerCase();
      project.hidden = (selected !== 'all' && project.dataset.caseCategory !== selected)
        || !terms.every(term => description.includes(term));
      if (!project.hidden) count++;
    });
    filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.caseFilter === selected)));
    $('#case-empty').hidden = count > 0;
    $('#case-count').textContent = count + ' of ' + projects.length + ' projects';
    if (updateURL && location.protocol !== 'file:') {
      const url = new URL(location.href);
      if (selected === 'all') url.searchParams.delete('category');
      else url.searchParams.set('category', selected);
      if (query) url.searchParams.set('q', search.value.trim());
      else url.searchParams.delete('q');
      history.replaceState(null, '', url);
    }
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    selected = filters.some(b => b.dataset.caseFilter === params.get('category')) ? params.get('category') : 'all';
    search.value = params.get('q') || '';
    apply(false);
  }
  filters.forEach(b => b.addEventListener('click', () => { selected = b.dataset.caseFilter; apply(); }));
  $('#case-clear').addEventListener('click', () => { selected = 'all'; search.value = ''; apply(); search.focus(); });
  search.addEventListener('input', () => apply());
  window.addEventListener('popstate', restore);
  restore();
})();
