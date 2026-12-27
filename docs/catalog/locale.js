(() => {
  const key = "coimbra.coins.language";
  const languages = ["ru", "en", "pt"];
  const root = new URL(".", document.currentScript.src || location.href);
  const pages = ["index.html", "usage.html", "coins/index.html", "", "coins/", "status.html", "loureiro-i.html", "loureiro-ii.html", "guide.html",
    "early-coimbra/index.html", "early-coimbra/kingdom.html", "early-coimbra/medieval.html", "forum-650/index.html",
    "cmc/index.html", "../architecture/cards/index.html", "../architecture/sevelha/tomo-i.html",
    "../architecture/photos/index.html", "../coimbra-timeline/images/index.html"].map(path => new URL(path, root).pathname);
  let lang = new URLSearchParams(location.search).get("lang");
  if (!languages.includes(lang)) {
    try { lang = localStorage.getItem(key); } catch {}
  }

  // Local files may have separate storage. Pass the language along with existing filters.
  function localized(href) {
    if (!href || href.startsWith("#")) return href;
    const url = new URL(href, location.href);
    if (url.origin !== root.origin || (!pages.includes(url.pathname) && url.pathname !== location.pathname)) return href;
    url.searchParams.set("lang", lang);
    return url.href;
  }
  function set(value) {
    lang = languages.includes(value) ? value : "ru";
    document.documentElement.lang = lang === "pt" ? "pt-PT" : lang;
    try { localStorage.setItem(key, lang); } catch {}
    try { history.replaceState(history.state, "", localized(location.href)); } catch {}
    document.querySelectorAll('a[href]:not([href^="#"])').forEach(a => {
      const dest = localized(a.href);
      if (dest !== a.href) a.href = dest;
    });
    document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === lang));
  }
  function bar() {
    return `<nav class="topbar" aria-label="Разделы">
    <a class="home" href="${new URL("index.html",root).href}">
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="24" cy="24" r="22.5"/><circle cx="24" cy="24" r="19.5" stroke-dasharray=".1 3.12" stroke-linecap="round" stroke-width="1.8"/>
        ${[[20,7],[20,18],[20,29],[10,18],[30,18]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M1 1h6v5q0 3-3 4-3-1-3-4zM3 4h2M4 6v1"/>`).join("")}
      </svg>Коимбра</a>
    <a href="${new URL("index.html",root).href}">Атлас источников</a><a href="${new URL("usage.html",root).href}">Журнал</a><a href="${new URL("coins/index.html",root).href}">Монеты</a>
    <div class="languages" role="group" aria-label="Язык">
      <button type="button" lang="ru" data-lang="ru" title="Русский">RU</button>
      <button type="button" lang="en" data-lang="en" title="English">EN</button>
      <button type="button" lang="pt-PT" data-lang="pt" title="Português">PT</button>
    </div></nav>`;
  }
  set(lang);
  window.coimbraLocale = {get lang() { return lang; }, localized, set, bar, root};
})();
