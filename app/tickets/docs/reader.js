const find = (selector) => document.querySelector(selector);
const input = find('input[type="search"]');
const tree = find('#tree');
const results = find('#results');
const caption = find('.library .caption');
const defaults = Array.from(caption.children, (el) => el.textContent);
const active = tree.querySelector('[aria-current]');
if (active && active.offsetTop + active.offsetHeight > tree.clientHeight)
  tree.scrollTop = active.offsetTop - tree.clientHeight / 2;
let timer, controller;
function lookup() {
  clearTimeout(timer);
  controller?.abort();
  const q = input.value.trim();
  tree.hidden = Boolean(q);
  results.hidden = !q;
  caption.firstElementChild.textContent = q ? 'Результаты' : defaults[0];
  caption.lastElementChild.textContent = q ? '…' : defaults[1];
  if (!q) return;
  results.textContent = '';
  controller = new AbortController();
  const { signal } = controller;
  timer = setTimeout(async () => {
    try {
      const response = await fetch('/tickets/docs?q=' + encodeURIComponent(q), { signal });
      if (response.redirected) {
        location.reload();
        return;
      }
      const rows = await response.json();
      if (signal.aborted) return;
      caption.lastElementChild.textContent = String(rows.length);
      results.replaceChildren(
        ...rows.map((row) => {
          const link = document.createElement('a');
          link.href = '/tickets/docs?page=' + encodeURIComponent(row.path);
          link.textContent = row.title;
          const path = document.createElement('small');
          path.textContent = row.path;
          link.append(path);
          return link;
        }),
      );
      results.scrollTop = 0;
      if (!rows.length) results.textContent = 'Совпадений нет. Попробуйте другое слово или номер дома.';
    } catch (error) {
      if (!signal.aborted) results.textContent = 'Не удалось выполнить поиск. Обновите страницу.';
    }
  }, 150);
}
input.addEventListener('input', lookup);
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement !== input && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    input.focus();
  } else if (e.key === 'Escape') {
    input.value = '';
    lookup();
    input.blur();
  } else if (e.key === 'Enter' && document.activeElement === input && !results.hidden) {
    results.querySelector('a')?.click();
  }
});

const links = Array.from(document.querySelectorAll('.contents nav a'));
const headings = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
let last;
function highlight() {
  let index = 0;
  for (let i = 0; i < headings.length; i++) {
    if (headings[i]?.getBoundingClientRect().top > 115) break;
    index = i;
  }
  if (last === links[index]) return;
  last?.removeAttribute('aria-current');
  last = links[index];
  last.setAttribute('aria-current', 'location');
  const nav = last.parentElement;
  if (last.offsetTop < nav.scrollTop || last.offsetTop + last.offsetHeight > nav.scrollTop + nav.clientHeight)
    nav.scrollTop = last.offsetTop - nav.clientHeight / 2;
}
window.addEventListener('scroll', highlight, { passive: true });
highlight();
find('#copy').onclick = async () => {
  const text = find('#copy span');
  try {
    await navigator.clipboard.writeText(location.href);
    text.textContent = 'Ссылка скопирована';
    setTimeout(() => (text.textContent = 'Скопировать ссылку'), 1800);
  } catch {
    window.prompt('Скопируйте ссылку', location.href);
  }
};
