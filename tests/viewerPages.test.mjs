import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { openWindow, canvasContext } from './dom.mjs';
import './browserModules.mjs';

function browser(t, html) {
  const w = openWindow(t, html);
  const globals = {
    location: w.location,
    history: w.history,
    localStorage: w.localStorage,
    sessionStorage: w.sessionStorage,
    FormData: w.FormData,
    addEventListener: w.addEventListener.bind(w),
    removeEventListener: w.removeEventListener.bind(w),
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  };
  for (const [k, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, k);
    Object.defineProperty(globalThis, k, { configurable: true, value });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, k, previous);
      else delete globalThis[k];
    });
  }
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.HTMLCanvasElement.prototype.getContext = (type) => (type === '2d' ? canvasContext() : null);
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  return w;
}

test('viewer persists the theme and marker preference and reports unavailable WebGL', async (t) => {
  browser(t);
  t.mock.method(globalThis, 'fetch', async () => Response.json({ of: {} }));
  const { WebGLUnavailableError } = await import('../src/world3d/map/WebGLUnavailableError.ts');
  const { default: Viewer } = await import('../app/_viewer/Viewer.tsx');
  const { CITY } = await import('../cities/active.ts');
  const root = createRoot(document.querySelector('main'));
  const failure = t.mock.fn();
  const props = { entered: true, onFailure: failure, onEnter: t.mock.fn(), onProgress: t.mock.fn() };
  try {
    await act(async () => root.render(createElement(Viewer, props)));
    const panel = document.querySelector('.cb-overlay');
    assert.equal(panel.hidden, false);
    const toggle = panel.querySelector('.cb-tools button:last-of-type');
    await act(async () => toggle.click());
    assert.equal(localStorage.getItem(CITY.id + '.markers'), '0');
    assert.equal(panel.firstElementChild.hidden, true);
    const settings = panel.querySelector('button[aria-expanded="false"]');
    await act(async () => settings.click());
    assert.equal(settings.getAttribute('aria-expanded'), 'true');
    const choices = panel.querySelectorAll('[role=group] [role=group]');
    await act(async () => choices[1].querySelector('button[aria-pressed=false]').click());
    assert.equal(document.querySelector('.cb-root').dataset.theme, 'dark');
    assert.equal(localStorage.getItem(CITY.id + '.theme'), 'dark');
    for (const frame of requestAnimationFrame.mock.calls.slice())
      await act(async () => frame.arguments[0](100));
    assert.equal(failure.mock.callCount(), 1);
    assert.ok(failure.mock.calls[0].arguments[0] instanceof WebGLUnavailableError);
  } finally {
    await act(async () => root.unmount());
  }
});

test('planner search, board navigation and conflict handling use only a local test fixture', async (t) => {
  const w = browser(t, readFileSync(new URL('../app/tickets/board.html', import.meta.url), 'utf8'));
  const tickets = [
    {
      id: 1,
      title: 'Conceição',
      phase: 'tools',
      priority: 'medium',
      state: 1,
      owner: 'Team',
      type: 'feature',
      note: '<b>pending</b>',
      comments: [],
    },
    {
      id: 2,
      title: 'Street',
      phase: 'check',
      priority: 'high',
      state: 0,
      owner: '',
      type: 'fix',
      note: '',
      houses: [123, 124],
      comments: [],
    },
    { id: 3, title: 'Part', phase: 'model', parent: 1, state: 2, owner: 'Team', type: 'fix', note: '', comments: [] },
  ];
  const data = document.createElement('script');
  data.type = 'application/json';
  data.id = 'data';
  data.textContent = JSON.stringify({ tickets, libraryVersion: 1 });
  document.body.append(data);
  document.body.setAttribute('data-edit-tickets', '');
  const fetcher = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 409 }));
  // The page puts the statistics tab inside board.js, tests/ticketStats.test.mjs checks its counts.
  const shown = t.mock.fn();
  globalThis.stats = { show: shown, hide() {} };
  t.after(() => delete globalThis.stats);
  location.hash = 'tree';
  await import('../app/tickets/board.js');
  const el = (id) => document.getElementById(id);
  // The organiser (1) is not counted.
  assert.equal(el('resultCount').textContent, '2');
  // A closed branch keeps its tickets out of the page and lays them out when it is opened.
  const open = (key) => {
    const branch = el('tree').querySelector(`[data-key="${key}"]`);
    branch.open = true;
    branch.dispatchEvent(new w.Event('toggle'));
    return branch;
  };
  const family = open('ticket-1');
  assert.ok(family.querySelector('.children a[href="#ticket-3"]'));
  assert.equal(el('tree').querySelectorAll('a[href="#ticket-3"]').length, 1);
  assert.ok(el('detail').querySelector('.related[href="#ticket-3"]'));
  const search = el('ticketQuery');
  search.value = 'conceicao';
  search.dispatchEvent(new w.Event('input'));
  assert.equal(el('resultCount').textContent, '0');
  assert.ok(el('detail').textContent.includes('<b>pending</b>'));
  el('reset').click();
  assert.equal(el('resultCount').textContent, '2');
  location.hash = 'board-1';
  w.dispatchEvent(new w.Event('hashchange'));
  assert.equal(el('lanes').hidden, false);
  assert.ok(el('drawer').open);
  el('comment').click();
  const form = el('ticketForm');
  assert.equal(document.activeElement, form.elements.namedItem('comment'));
  form.elements.namedItem('owner').value = ' ';
  await form.onsubmit(new w.Event('submit'));
  assert.match(el('ticketError').textContent, /чат/);
  assert.equal(fetcher.mock.callCount(), 0);
  form.elements.namedItem('owner').value = 'Team';
  form.elements.namedItem('comment').value = 'Follow up';
  await form.onsubmit(new w.Event('submit'));
  assert.equal(fetcher.mock.callCount(), 1);
  const [url, request] = fetcher.mock.calls[0].arguments;
  assert.equal(url, '/tickets');
  assert.deepEqual(JSON.parse(request.body).before, tickets[0]);
  assert.match(el('ticketError').textContent, /измен/);
  assert.equal(el('ticketSave').disabled, false);
  assert.ok(el('ticketDialog').open);
  location.hash = 'stats';
  w.dispatchEvent(new w.Event('hashchange'));
  assert.ok(shown.mock.callCount());
  assert.deepEqual([el('stats').hidden, el('lanes').hidden, el('split').hidden], [false, true, true]);
});
test('planner board hides cancelled tickets and adds cards by a hundred as a lane is scrolled', async (t) => {
  const w = browser(t, readFileSync(new URL('../app/tickets/board.html', import.meta.url), 'utf8'));
  const ticket = (id, state) => ({ id, title: 'Task ' + id, state, owner: '', type: 'feature', note: '' });
  const tickets = [...Array.from({ length: 250 }, (_, i) => ticket(i + 1, 0)), ticket(251, 3)];
  const data = document.createElement('script');
  data.type = 'application/json';
  data.id = 'data';
  data.textContent = JSON.stringify({ tickets, libraryVersion: 1 });
  document.body.append(data);
  globalThis.stats = { show() {}, hide() {} };
  t.after(() => delete globalThis.stats);
  // Without a hash the planner opens on the board.
  assert.equal(location.hash, '');
  await import('../app/tickets/board.js?lanes');
  const lanes = document.getElementById('lanes');
  assert.deepEqual([lanes.hidden, document.getElementById('split').hidden], [false, true]);
  const headings = () => Array.from(lanes.children, (lane) => lane.querySelector('h3').textContent);
  const cards = () => lanes.children[0].querySelectorAll('.card');
  const scroll = () => lanes.children[0].lastElementChild.dispatchEvent(new w.Event('scroll'));
  assert.deepEqual(headings(), ['Не взятые250', 'В работе0', 'Ждёт ревью0', 'На доработке0', 'Готовые0']);
  const shown = [cards().length];
  for (let i = 0; i < 3; i++) {
    scroll();
    shown.push(cards().length);
  }
  assert.deepEqual(shown, [100, 200, 250, 250]);
  assert.equal(new Set(Array.from(cards(), (card) => card.hash)).size, 250);
  const state = document.getElementById('ticketState');
  state.value = '3';
  state.dispatchEvent(new w.Event('input'));
  assert.equal(headings().at(-1), 'Отменённые1');
  assert.ok(lanes.querySelector('a[href="#board-251"]'));
  document.getElementById('reset').click();
  assert.equal(headings().length, 5);
});
test('catalogue paginates results, reapplies filters and closes its search worker', async (t) => {
  const w = browser(t);
  const { default: Catalogue } = await import('../app/catalog/Catalogue.tsx');
  const { catalogueIndex } = await import('../app/catalog/search.ts');
  const search = catalogueIndex(
    Array.from({ length: 53 }, (_, id) => ({
      group: id % 2,
      title: 'Record ' + id,
      info: ['Coimbra'],
      objects: ['Rua'],
      copy: id === 52,
      extracts: id % 3,
      citations: 1,
    })),
  );
  const terminate = t.mock.fn();
  let worker;
  globalThis.Worker = class {
    constructor() {
      worker = this;
    }
    postMessage(request) {
      // answers as search.worker.ts does: with the number of the request and where its rows begin
      this.onmessage({ data: { ...search(request), revision: request.revision, offset: request.offset ?? 0 } });
    }
    terminate() {
      terminate();
    }
  };
  t.after(() => {
    delete globalThis.Worker;
  });
  const root = createRoot(document.querySelector('main'));
  const count = () => document.querySelectorAll('article').length;
  try {
    await act(async () => root.render(createElement(Catalogue)));
    assert.equal(count(), 50);
    const more = [...document.querySelectorAll('button')].find((button) => button.textContent.includes('3'));
    await act(async () => more.click());
    assert.equal(count(), 53);
    const group = document.querySelector('select');
    await act(async () => {
      group.value = '0';
      group.dispatchEvent(new w.Event('change', { bubbles: true }));
    });
    assert.equal(count(), 27);
    await act(async () => document.querySelector('input[type=checkbox]').click());
    assert.equal(count(), 1);
    assert.ok(document.querySelector('article').textContent.includes('Record 52'));
    await act(async () => document.querySelector('[role=status] + button').click());
    assert.equal(count(), 50);
    await act(async () => worker.onerror());
    assert.equal(count(), 0);
    assert.doesNotMatch(document.querySelector('[role=status]').textContent, /53/);
  } finally {
    await act(async () => root.unmount());
  }
  assert.equal(terminate.mock.callCount(), 1);
});
