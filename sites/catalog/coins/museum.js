(() => {
  "use strict";
  const { books } = window.coinStand;
  const languages = window.coinLanguages;
  let periods, types, ui, kinds, byId;
  const $ = id => document.getElementById(id);
  const icon = id => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
  const filter = { period: "", saved: false };
  const reader = $("reader");
  const locale = window.coimbraLocale;
  const provenance = t => ui[t.comparison] || kinds[t.kind];
  const saved = new Set();
  const storageKey = "coimbra.coins.saved";
  let visible = [], sequence = [], current, view = "grid";
  try {
    for (const id of JSON.parse(localStorage.getItem(storageKey) || "[]")) {
      if (window.coinStand.types.some(t => t.id === id)) saved.add(id);
    }
    if (localStorage.getItem("coimbra.coins.view") === "list") view = "list";
  } catch { /* Local file storage can be disabled. Keep this visit in memory. */ }

  $("guilloche").innerHTML = Array.from({length: 72}, (_, i) =>
    `<ellipse rx="358" ry="138" stroke-width=".58" opacity=".48" transform="rotate(${i * 2.5})"/>`).join("");
  const normalize = s => s.toLowerCase().replace(/ё/g,"е").normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"").replace(/[^a-zа-я0-9]+/g," ").trim();
  // A search should keep its results when the language changes.
  const index = new Map();
  for (const lang of Object.values(languages)) {
    for (const t of lang.types) {
      const p = lang.periods.find(p => p.id === t.period);
      const text = [t.name, t.reign, t.scope, lang.ui.metals[t.metal], t.catalog, t.find, t.imageNote,
        t.obverse, t.reverse, p.title, p.short, lang.ui.kinds[t.kind], t.inv && "MNMC " + t.inv, t.inv && "MNMC" + t.inv];
      index.set(t.id, (index.get(t.id) || "") + " " + normalize(text.join(" ")));
    }
  }

  $("step").after(document.querySelector(".languages").cloneNode(true));
  for (const name of new Set(window.coinStand.types.map(t => t.metal))) $("metal").add(new Option(name,name));

  function setLanguage(lang) {
    ({periods, types, ui} = languages[lang]);
    kinds = ui.kinds;
    byId = new Map(types.map(t => [t.id, t]));
    document.documentElement.lang = lang === "pt" ? "pt-PT" : lang;
    document.title = ui.title + " · " + ui.museumTitle;
    const labels = {
      ".brand span":"city", "nav a:first-child span":"atlas", "nav a:nth-child(2) span":"log",
      "#saved span":"saved", ".kicker span":"collection", "h1":"title", ".stats>span:last-of-type":"range",
      ".caption span":"caption", "#reset span":"reset", "#collection":"sources", "footer a":"top"
    };
    for (const [selector,key] of Object.entries(labels)) document.querySelector(selector).textContent = ui[key];
    const accessible = {
      "nav":"navigation", "nav a:first-child":"atlas", "nav a:nth-child(2)":"journal",
      ".languages":"language", "#about":"about", ".feature":"cover", "#periods":"periods",
      "#q":"search", "#metal":"metal", "#kind":"image", ".toggle":"view",
      "[data-view=grid]":"grid", "[data-view=list]":"list", "#prev":"previous",
      "#next":"next", "#close-reader":"close"
    };
    for (const [selector,key] of Object.entries(accessible)) {
      for (const el of document.querySelectorAll(selector)) {
        el.setAttribute("aria-label",ui[key]);
        if (el.title) el.title = ui[key];
      }
    }
    for (const b of document.querySelectorAll("[data-lang]")) b.setAttribute("aria-pressed",b.dataset.lang === lang);
    $("q").placeholder = ui.hint;
    const plural = new Intl.PluralRules(document.documentElement.lang);
    const count = (n,forms) => n + " " + forms[plural.select(n)];
    $("summary").innerHTML = count(types.length,ui.coinCount) + " <i></i> " + count(periods.length,ui.periodCount);
    $("periods").innerHTML = [{id:"",short:ui.allPeriods}, ...periods].map(p =>
      `<button data-period="${p.id}">${p.short}<span>${types.filter(t => !p.id || t.period === p.id).length}</span></button>`).join("");
    for (const option of $("metal").options) option.text = option.value ? ui.metals[option.value] : ui.allMetals;
    for (const option of $("kind").options) option.text = ui.choices[option.value];
    render();
    if (reader.open) {
      if (current) {
        const second = reader.querySelector('[data-variant="1"][aria-pressed="true"]');
        sequence = sequence.map(t => byId.get(t.id));
        show(byId.get(current.id));
        if (second) reader.querySelector('[data-variant="1"]').click();
      } else about();
    }
  }

  function filtered() {
    const terms = normalize($("q").value).split(" ");
    const metal = $("metal").value, kind = $("kind").value;
    return types.filter(t => (!filter.saved || saved.has(t.id))
      && (!filter.period || t.period === filter.period)
      && (!metal || metal === t.metal)
      && (!kind || (kind === "shown" ? t.image : t.kind === kind))
      && terms.every(term => index.get(t.id).includes(term)));
  }

  const tag = t => `<span class="tag" data-metal="${t.metal}">${ui.metals[t.metal]}</span>`;
  const bookmark = t => `<button class="bookmark" data-save="${t.id}">${icon("mark")}</button>`;
  function refreshBookmarks() {
    $("total").textContent = saved.size;
    $("saved").setAttribute("aria-label", ui.saved + ", " + saved.size);
    for (const b of document.querySelectorAll("[data-save]")) {
      const t = byId.get(b.dataset.save);
      const marked = saved.has(t.id);
      b.setAttribute("aria-pressed", marked);
      b.title = marked ? ui.unsave : ui.save;
      b.setAttribute("aria-label", b.title + " · " + t.name + " · " + t.reign);
    }
  }

  // Thumbnail windows leave a margin around the rim. The viewer keeps the
  // scales and background of the comparison photographs in the original frame.
  const windows = {
    "gloria-exercitus": [[960,586,"132 22 816 422"]],
    "afonso-v-ceitil": [[960,720,"260 48 510 510"],[960,720,"244 60 510 510"]],
    "vis-emerita": [[392,376,"6 6 364 364"]],
    "joao-i-real": [[960,960,"8 8 944 944"]],
    "afonso-v-cruzado": [[960,960,"4 0 952 952"]]
  };
  function illustration(t, large = false, variant = 0) {
    if (!t.image) return `<span class="plate missing">${icon("book")}${ui.missing}</span>`;
    let art;
    if (t.row) {
      // The book prints two rows, each with a portrait and a mint legend.
      // Keep the entire artwork and the margins around both rims.
      const views = t.row === 1 ? ["150 55 510 510","890 55 510 510"] : ["95 730 570 570","875 730 570 570"];
      art = views.map((view,i) => `<svg role="img" aria-label="${t.name}, ${t.reign}, ${kinds.drawing} ${i+1}" viewBox="${view}">
        <image href="${t.image}" width="1575" height="1318"/></svg>`).join("");
    } else if (!large && windows[t.id]) {
      art = windows[t.id].map(([width,height,view],i) =>
        `<svg role="img" aria-label="${t.name}, ${t.reign}" viewBox="${view}" class="${t.id === "gloria-exercitus" ? "wide" : ""}">
          <image href="${i ? t.image2 : t.image}" width="${width}" height="${height}"/></svg>`).join("");
    } else {
      const srcs = [t.image, t.image2].filter(Boolean);
      const show = t.captions ? [srcs[variant]] : srcs;
      art = show.map((src,i) => {
        const label = t.captions ? t.captions[variant] : show.length === 2 && t.id !== "calagurris-bull"
          ? [ui.obverse,ui.reverse][i] : provenance(t);
        return `<img ${large ? "" : 'loading="lazy"'} src="${src}" alt="${t.name}, ${t.reign} · ${label}">`;
      }).join("");
    }
    return `<span class="plate">${art}</span>`;
  }

  function card(t) {
    return `<article>
      ${tag(t)}
      <button class="open" data-open="${t.id}" aria-haspopup="dialog" aria-label="${t.name} · ${t.reign} · ${ui.metals[t.metal]} · ${provenance(t)}">
        <span class="mount">${illustration(t)}</span>
        <span class="description">
          <span class="title">${t.name}</span>
          <span class="reign">${t.reign}</span>
          <span class="provenance" data-kind="${t.kind}">${provenance(t)}${t.captions ? " · " + ui.variants : t.scope === "Коимбра" && t.kind !== "example" ? " · " + ui.city : ""}</span>
          ${icon("arr")}
        </span>
      </button>
      ${bookmark(t)}
    </article>`;
  }

  function layout() {
    document.querySelectorAll(".grid").forEach(el => el.classList.toggle("list", view === "list"));
    for (const b of document.querySelectorAll("[data-view]")) b.setAttribute("aria-pressed", b.dataset.view === view);
  }
  function render() {
    const matches = filtered();
    const active = Boolean(filter.saved || filter.period || $("metal").value || $("kind").value || $("q").value);
    for (const b of document.querySelectorAll("[data-period]")) b.setAttribute("aria-pressed", b.dataset.period === filter.period);
    for (const el of [$("metal"), $("kind")]) el.classList.toggle("active", Boolean(el.value));
    $("saved").setAttribute("aria-pressed", filter.saved);
    $("status").textContent = active ? (filter.saved ? ui.saved + " · " : "") + ui.results(matches.length,types.length) : "";
    $("reset").hidden = !active;
    $("heading").innerHTML = `<div class="group-heading"><h2>${filter.saved ? ui.saved : ui.empty}</h2></div>`;
    visible = [];
    const sections = [];
    for (const p of periods) {
      const group = matches.filter(t => t.period === p.id).sort((a,b) => Number(!a.image) - Number(!b.image));
      if (!group.length) continue;
      const heading = `<div class="group-heading"><h2 id="period-${p.id}">${p.title}</h2><span class="years">${p.years}</span></div>`;
      if (!sections.length) $("heading").innerHTML = heading;
      sections.push(`<section aria-labelledby="period-${p.id}">${sections.length ? heading : ""}
        <div class="grid">${group.map(card).join("")}</div></section>`);
      visible.push(...group);
    }
    const empty = filter.saved && !saved.size ? ui.bookmarkHint : ui.emptyHint;
    $("stand").innerHTML = sections.join("") || `<p class="empty">${empty}</p>`;
    layout();
    refreshBookmarks();
  }
  function clearFilters() {
    filter.saved = false;
    filter.period = $("q").value = $("metal").value = $("kind").value = "";
    render();
  }

  function sources(t) {
    const link = (href, label) => `<a class="source" href="${href}" target="_blank" rel="noopener">${label} ${icon("out")}</a>`;
    const links = [];
    if (t.page) links.push(link(books.mnmc + "#page=" + t.page, ui.mnmc + " · PDF " + t.page));
    if (t.photoSource) links.push(link(t.photoSource,t.photoCredit));
    if (t.id === "vis-liuwa") links.push(link("https://creativecommons.org/licenses/by-sa/3.0/","CC BY-SA 3.0"));
    if (t.photoPage) links.push(link(books.mnmc + "#page=" + t.photoPage, ui.image + " · PDF " + t.photoPage));
    if (t.id === "fernando-pilart") links.push(link(books.mnmc + "#page=384", ui.second + " · PDF 384"));
    if (t.period === "visigoth" && !t.commons) links.push(link(books.alarcao + "#page=71", ui.figure));
    t.commons?.forEach((title,i) => links.push(link("https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(title.replaceAll(" ","_")),
      "Wikimedia Commons" + (t.commons.length > 1 ? " · " + (t.captions || [ui.obverse,ui.reverse])[i] : ""))));
    return links.join("");
  }

  function viewer(t) {
    const variants = t.captions ? `<div class="variant">${t.captions.map((s,i) =>
      `<button data-variant="${i}" aria-pressed="${i === 0}">${s}</button>`).join("")}</div>` : "";
    const caption = !t.image ? "" : t.row ? ui.drawing : ui.original;
    const originals = t.image2 && !t.captions
      ? [t.image,t.image2].map((src,i) => `<a href="${src}" target="_blank" rel="noopener">${t.id === "calagurris-bull" ? ui.photo + " " + (i+1) : [ui.obverse,ui.reverse][i]}</a>`).join("　·　")
      : t.image ? `<a id="original" href="${t.image}" target="_blank" rel="noopener">${caption}</a>` : "";
    return `<figure class="viewer">
      ${t.image ? `<button class="zoom" id="zoom" aria-label="${ui.zoomIn}" aria-pressed="false">${icon("plus")}</button>` : ""}
      <div id="stage" class="stage ${!t.image ? "no-image" : ""}">${illustration(t,true)}</div>
      ${variants}<figcaption>${originals}</figcaption>
    </figure>`;
  }
  function zoom(enabled, horizontal) {
    const stage = $("stage");
    const single = ["vis-emerita", "joao-i-real", "afonso-v-cruzado"].includes(current.id);
    const center = horizontal ?? (single ? .5 : 0);
    stage.classList.toggle("enlarged",enabled);
    $("zoom").setAttribute("aria-pressed",enabled);
    $("zoom").setAttribute("aria-label",enabled ? ui.zoomOut : ui.zoomIn);
    $("zoom").innerHTML = icon(enabled ? "minus" : "plus");
    stage.scrollLeft = center * stage.scrollWidth - stage.clientWidth/2;
    stage.scrollTop = (stage.scrollHeight - stage.clientHeight)/2;
  }
  function show(t) {
    current = t;
    const pos = sequence.indexOf(t);
    $("step").hidden = sequence.length < 2;
    $("counter").textContent = (pos+1) + " / " + sequence.length;
    const p = periods.find(p => p.id === t.period);
    $("content").innerHTML = `<div class="detail">${viewer(t)}
      <div class="sheet" aria-live="polite">
        <div class="reader-label">${tag(t)}${provenance(t)}${bookmark(t)}</div>
        <h2 id="title">${t.name}</h2><p class="reign">${t.reign}</p>
        ${t.inv ? `<div class="measure"><span>MNMC ${t.inv}</span><span>${t.size} ${ui.unit[0]}</span><span>${t.weight} ${ui.unit[1]}</span></div>` : ""}
        <dl>
          <dt>${ui.period}</dt><dd>${p.title} · ${p.years}</dd>
          <dt>${ui.obverse}</dt><dd>${t.obverse}</dd>
          <dt>${ui.reverse}</dt><dd>${t.reverse}</dd>
          <dt>${ui.context}</dt><dd>${t.find}</dd>
          <dt>${ui.catalogue}</dt><dd>${t.catalog}</dd>
        </dl>
        ${t.imageNote ? `<p class="note">${t.imageNote}</p>` : ""}
        ${sources(t)}
      </div></div>`;
    refreshBookmarks();
    if (!reader.open) reader.showModal();
    // Paging replaces the focused zoom, variant or bookmark control.
    if (!reader.contains(document.activeElement)) $("close-reader").focus({preventScroll:true});
    reader.scrollTop = 0;
  }
  function step(delta) {
    if (!current || sequence.length < 2) return;
    show(sequence[(sequence.indexOf(current) + delta + sequence.length) % sequence.length]);
  }
  function about() {
    current = null;
    $("step").hidden = true;
    const link = (text, href) => text.replace("<a>",`<a href="${href}" target="_blank" rel="noopener">`);
    $("content").innerHTML = `<div class="about">
      <h2 id="title">${ui.about}</h2><p>${ui.note}</p>
      <p>${link(ui.book,books.mnmc)}</p>
      <p>${link(ui.comparison,books.alarcao + "#page=71")}</p>
      <p>${ui.inventory}</p>
      <p>${ui.credits} <a href="../usage.html?q=монет">${ui.journal}</a></p>
      </div>`;
    if (!reader.open) reader.showModal();
    reader.scrollTop = 0;
  }

  $("periods").onclick = e => {
    const button = e.target.closest("[data-period]");
    if (button) { filter.period = button.dataset.period; render(); }
  };
  $("q").oninput = $("metal").onchange = $("kind").onchange = render;
  $("saved").onclick = () => { filter.saved = !filter.saved; render(); };
  $("reset").onclick = clearFilters;
  $("collection").onclick = $("about").onclick = about;
  $("prev").onclick = () => step(-1);
  $("next").onclick = () => step(1);
  $("close-reader").onclick = () => reader.close();
  let drag;
  reader.addEventListener("pointerdown", e => {
    drag = null;
    const stage = e.target.closest(".stage.enlarged");
    if (!stage || e.pointerType !== "mouse" || e.button !== 0) return;
    stage.setPointerCapture(e.pointerId);
    drag = {stage, x:e.clientX, y:e.clientY, left:stage.scrollLeft, top:stage.scrollTop};
  });
  reader.addEventListener("pointermove", e => {
    if (!drag || !drag.stage.hasPointerCapture(e.pointerId)) return;
    const dx = drag.x - e.clientX, dy = drag.y - e.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    if (drag.moved) drag.stage.scrollTo(drag.left + dx,drag.top + dy);
  });
  reader.onclick = e => {
    if (e.target === reader) {
      const r = reader.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) reader.close();
    }
  };
  reader.onkeydown = e => {
    if (e.target.closest(".enlarged")) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      step(e.key === "ArrowLeft" ? -1 : 1);
    }
  };
  document.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (b?.dataset.lang) {
      locale.set(b.dataset.lang);
      setLanguage(locale.lang);
    } else if (b?.dataset.open) {
      const t = byId.get(b.dataset.open);
      sequence = visible.includes(t) ? visible : [t];
      show(t);
    } else if (b?.dataset.save) {
      const id = b.dataset.save;
      if (saved.has(id)) saved.delete(id); else saved.add(id);
      try { localStorage.setItem(storageKey,JSON.stringify([...saved])); } catch {}
      if (filter.saved) render(); else refreshBookmarks();
    } else if (b?.dataset.view) {
      view = b.dataset.view;
      try { localStorage.setItem("coimbra.coins.view",view); } catch {}
      layout();
    } else if (b?.dataset.variant) {
      const i = Number(b.dataset.variant);
      $("stage").innerHTML = illustration(current,true,i);
      $("original").href = i ? current.image2 : current.image;
      for (const el of reader.querySelectorAll("[data-variant]")) el.setAttribute("aria-pressed", el === b);
      zoom(false);
    } else if (b?.id === "zoom") {
      zoom(!$("stage").classList.contains("enlarged"));
    } else if (!drag?.moved && e.target.closest(".stage:not(.no-image)")) {
      const bounds = $("stage").getBoundingClientRect();
      zoom(!$("stage").classList.contains("enlarged"), (e.clientX - bounds.left) / bounds.width);
    }
  });
  document.addEventListener("error", e => {
    const plate = e.target.closest?.(".plate");
    if (plate) {
      plate.classList.add("missing");
      plate.innerHTML = icon("book") + ui.failed;
    }
  },true);
  setLanguage(locale.lang);
})();
