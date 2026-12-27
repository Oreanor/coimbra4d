(() => {
  const section = document.currentScript.dataset.section;
  const locale = window.coimbraLocale;
  const labels = window.sectionLabels;
  const root = document.body;
  root.dataset.section = section;
  const bar = document.createElement('div');
  bar.className = 'site-head';
  bar.innerHTML = locale.bar();
  root.prepend(bar);
  if (section === 'status' && root.classList.contains('online')) {
    // The standalone /status route has no local atlas files.
    const [home, ...local] = bar.querySelectorAll('a');
    home.href = '/';
    local.forEach(a => a.remove());
    root.querySelector('header .brand').style.display = 'flex';
  }
  const clean = s => s.trim().replace(/\s+/g,' ');
  const original = new WeakMap();
  const attrs = ['title','placeholder','aria-label','label'];
  function translate(s) {
    if (locale.lang === 'ru' || !s || !/[а-яё]/i.test(s)) return s;
    const i = locale.lang === 'en' ? 0 : 1;
    const key = clean(s);
    const word = k => labels[k]?.[i] ?? k;
    let result = labels[key]?.[i];
    if (!result) {
      // Variable counts and captions share the same source labels as their controls.
      result = key.split(' · ').map(word).join(' · ');
      for (const [pattern,en,pt] of window.sectionPatterns) {
        result = result.replace(pattern, i ? pt : en);
      }
    }
    return result === key ? s : s.replace(s.trim(),result);
  }

  // Keep the original value alongside each rendered label. Controls, data IDs,
  // query parameters, and the text used by the search indexes stay unchanged.
  function update(node,attr) {
    const value = attr ? node.getAttribute(attr) : node.data;
    if (!value) return;
    let saved = original.get(node);
    if (!saved) { saved = new Map(); original.set(node,saved); }
    const last = saved.get(attr);
    const source = last?.output === value ? last.source : value;
    const output = translate(source);
    if (output === value) return;
    saved.set(attr,{source,output});
    if (attr) node.setAttribute(attr,output);
    else node.data = output;
  }
  function visit(node) {
    if (node.nodeType === 3) {
      if (node.parentElement && !node.parentElement.matches('script,style,noscript,code,pre,textarea')) update(node);
      return;
    }
    if (node.nodeType !== 1 || node.matches('script,style,noscript,pre,code,textarea,canvas')) return;
    if (node.matches('option:not([value])')) node.value=node.text;
    if (node instanceof HTMLAnchorElement && node.matches('a[href]:not([href^="#"])')) {
      const url = locale.localized(node.href);
      if (url !== node.href) node.href = url;
    }
    for (const attr of attrs) if (node.hasAttribute(attr)) update(node,attr);
    for (const child of node.childNodes) visit(child);
  }
  function select(lang) {
    locale.set(lang);
    if (section === 'status') {
      const stamp = generated; // UTC snapshot time from status/report.js
      const date = new Date(stamp).toLocaleDateString(document.documentElement.lang,
        {day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
      document.getElementById('date').textContent = 'Обходы · '+date+' · '+stamp.slice(11,16)+' UTC';
    }
    visit(document.querySelector('title'));
    visit(root);
    for (const label of document.querySelectorAll('h1 span[lang],.result small[lang]')) label.lang = document.documentElement.lang;
    if (section === 'reader') {
      const h = bar.offsetHeight + root.querySelector('header').offsetHeight;
      document.documentElement.style.setProperty('--header',h+'px');
    }
    document.dispatchEvent(new CustomEvent('coimbra-language'));
  }
  bar.addEventListener('click',event=>{
    const button=event.target.closest('[data-lang]');
    if (button) select(button.dataset.lang);
  });
  select(locale.lang);
  // Readers and maps replace text when paging, changing years or zooming.
  const observer = new MutationObserver(records=>{
    for (const record of records) {
      if (record.type==='attributes') update(record.target,record.attributeName);
      else if (record.type==='characterData') visit(record.target);
      else for(const child of record.addedNodes) if(child.isConnected) visit(child);
    }
  });
  observer.observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attrs});
  if (section === 'reader') observer.observe(document.querySelector('title'),{childList:true});
})();
