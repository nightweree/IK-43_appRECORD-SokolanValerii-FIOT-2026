// Звітний HTML-документ: навігація між лабораторними та розділами,
// завантаження програмного коду з репозиторіїв GitHub
// Соколан Валерій, ІК-43

const panels = document.querySelectorAll('.panel');
const menus = document.querySelectorAll('.lab-menu');
const labTabs = document.querySelectorAll('.lab-tab');

function showPanel(id) {
  let panel = document.getElementById(id);
  if (!panel || !panel.classList.contains('panel')) panel = document.getElementById('l1-topic');
  const lab = panel.dataset.lab;

  panels.forEach((p) => p.classList.toggle('active', p === panel));
  menus.forEach((m) => m.classList.toggle('active', m.dataset.lab === lab));
  labTabs.forEach((t) => t.classList.toggle('active', t.dataset.lab === lab));
  document.querySelectorAll('.lab-menu a').forEach((a) =>
    a.classList.toggle('current', a.getAttribute('href') === `#${panel.id}`));
  document.querySelectorAll('.lab-extra').forEach((e) => { e.hidden = e.dataset.lab !== lab; });

  panel.querySelectorAll('pre[data-src]:not([data-loaded])').forEach(loadCode);
  panel.querySelectorAll('iframe[data-src]').forEach((f) => {
    if (!f.src) f.src = f.dataset.src;
  });
}

const cache = {};

async function loadCode(pre) {
  pre.dataset.loaded = '1';
  const url = pre.dataset.src;
  pre.textContent = 'Завантаження коду…';
  try {
    if (!cache[url]) cache[url] = fetch(url).then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    });
    let text = await cache[url];
    const from = pre.dataset.from;
    const to = pre.dataset.to;
    if (from) {
      const start = text.indexOf(from);
      if (start !== -1) {
        let end = to ? text.indexOf(to, start + from.length) : -1;
        if (end === -1) end = text.length;
        text = text.slice(start, end);
        // прибираємо «шапку» коментаря наступного блоку, якщо вона потрапила в кінець
        text = text.replace(/\n\/\/ -{10,}\s*$/, '').replace(/\n\/\/ ={10,}\s*$/, '');
      }
    }
    pre.textContent = text.trimEnd();
  } catch (error) {
    pre.innerHTML = `Не вдалося завантажити код. <a href="${url}" target="_blank">Відкрити файл</a>`;
  }
}

window.addEventListener('hashchange', () => showPanel(location.hash.slice(1)));
showPanel(location.hash.slice(1) || 'l1-topic');
