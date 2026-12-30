import { JSDOM } from 'jsdom';

// Each test owns a window. Keep animation frames under test control so no
// background render can outlive a closed window.
export function openWindow(t, html = '<main></main>') {
  const { window } = new JSDOM(html, { url: 'http://localhost/', pretendToBeVisual: true });
  const globals = {
    window,
    document: window.document,
    Element: window.Element,
    HTMLElement: window.HTMLElement,
    HTMLSelectElement: window.HTMLSelectElement,
    AbortController: window.AbortController,
    IS_REACT_ACT_ENVIRONMENT: true,
    HTMLInputElement: window.HTMLInputElement,
    HTMLTextAreaElement: window.HTMLTextAreaElement,
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
    requestAnimationFrame: t.mock.fn(() => 1),
    cancelAnimationFrame: t.mock.fn(),
  };
  const saved = new Map(
    Object.keys(globals).map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]),
  );
  Object.assign(globalThis, globals);
  t.after(() => {
    window.close();
    for (const [key, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  });
  return window;
}

export function canvasContext() {
  return {
    save() {},
    restore() {},
    translate() {},
    fillRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    closePath() {},
    bezierCurveTo() {},
    fill() {},
    fillText() {},
    measureText: (text) => ({ width: 45 * text.length }),
    createRadialGradient: () => ({ addColorStop() {} }),
  };
}
