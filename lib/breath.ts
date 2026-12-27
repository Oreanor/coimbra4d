/** For long work in the page: `await breath()` between its pieces lets a picture be drawn once so many ms are gone since the last. */
export function breather(ms = 8) {
  let since = performance.now();
  return async () => {
    if (performance.now() - since < ms) return;
    await new Promise<void>((go) => setTimeout(go));
    since = performance.now();
  };
}
/** Runs a generator to its end with breaths between its steps; null if `gone` says that nobody wants it any more. */
export async function atEase<T>(work: Generator<unknown, T>, gone: () => boolean, ms?: number): Promise<T | null> {
  const breath = breather(ms);
  for (;;) {
    const { value, done } = work.next();
    if (done) return value;
    await breath();
    if (gone()) return null;
  }
}
/** … and at one go. */
export function atOnce<T>(work: Generator<unknown, T>): T { for (;;) { const { value, done } = work.next(); if (done) return value; } }
