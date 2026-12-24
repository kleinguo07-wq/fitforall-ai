(() => {
  const root = document.querySelector('.req');
  const bar = root.querySelector('.bar');
  const search = bar.querySelector('input');
  const module = bar.querySelector('#module');
  const platform = bar.querySelector('#platform');
  const reset = bar.querySelector('#clear');
  const total = bar.querySelector('#total');
  const empty = root.querySelector('#empty');
  const normalize = value => value.toLowerCase().replace(/\s+/g, '');
  const rows = Array.from(root.querySelectorAll('tbody tr'), row => ({
    row,
    module: row.querySelector('.module span').textContent,
    platform: row.querySelector('.module small').textContent,
    text: normalize(row.textContent)
  }));
  for (const field of [module, platform]) {
    const options = new Set(rows.map(item => item[field.id]));
    for (const name of options) field.add(new Option(name, name));
  }
  function filter(scroll = true) {
    const words = search.value.trim().toLowerCase().split(/\s+/);
    let count = 0;
    for (const item of rows) {
      item.row.hidden = Boolean(
        (module.value && module.value !== item.module) ||
        (platform.value && platform.value !== item.platform) ||
        !words.every(word => item.text.includes(word))
      );
      if (!item.row.hidden) count++;
    }
    reset.hidden = !module.value && !platform.value && !search.value;
    total.textContent = reset.hidden ? '共 ' + count + ' 项功能' : count + ' / ' + rows.length + ' 项';
    empty.hidden = count > 0;
    root.querySelector('table').hidden = !count;
    bar.querySelector('#print').disabled = !count;
    if (scroll) {
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      if (bar.getBoundingClientRect().top <= 0) {
        window.scrollTo({top: root.querySelector('.scope').getBoundingClientRect().bottom + window.scrollY});
      }
    }
  }
  function clear() {
    search.value = module.value = platform.value = '';
    filter();
  }
  search.addEventListener('input', () => filter());
  module.addEventListener('change', () => filter());
  platform.addEventListener('change', () => filter());
  reset.addEventListener('click', clear);
  empty.querySelector('button').addEventListener('click', clear);
  bar.querySelector('#print').addEventListener('click', () => window.print());
  bar.hidden = false;
  const setOffset = () => root.style.setProperty('--bar-height', bar.offsetHeight + 'px');
  setOffset();
  new ResizeObserver(setOffset).observe(bar);
  filter(false);

  // A shared row link must reveal the target even after a previous filter.
  function reveal() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('.req tbody tr') && target.hidden) {
      search.value = module.value = platform.value = '';
      filter(false);
      target.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', reveal);
  reveal();

  const dialog = document.querySelector('#preview');
  if (!dialog.showModal) return;
  const image = dialog.querySelector('img');
  const title = dialog.querySelector('strong');
  const original = dialog.querySelector('#original');
  const controls = dialog.querySelector('footer');
  let shots, index;
  function show(offset) {
    index = (index + offset + shots.length) % shots.length;
    const link = shots[index];
    image.src = original.href = link.href;
    image.alt = link.querySelector('img').alt;
    title.textContent = link.closest('tr').querySelector('strong').textContent + ' · ' + image.alt;
    controls.hidden = shots.length === 1;
    controls.querySelector('span').textContent = (index + 1) + ' / ' + shots.length;
  }
  root.querySelector('table').addEventListener('click', event => {
    const link = event.target.closest('.shot');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    shots = Array.from(link.parentNode.querySelectorAll('.shot'));
    index = shots.indexOf(link);
    show(0);
    dialog.showModal();
  });
  dialog.querySelector('header button').addEventListener('click', () => dialog.close());
  dialog.querySelector('#prev').addEventListener('click', () => show(-1));
  dialog.querySelector('#next').addEventListener('click', () => show(1));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(-1);
    if (event.key === 'ArrowRight') show(1);
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
})();
