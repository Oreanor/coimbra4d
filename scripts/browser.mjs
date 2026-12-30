import { existsSync } from 'node:fs';
import { join } from 'node:path';

/** Use a system browser for the maps benchmark and Playwright walks. */
export function browserPath(env = process.env) {
  const explicit = env.BROWSER_PATH || env.CHROME_PATH;
  if (explicit) return explicit;
  const windows = [env.LOCALAPPDATA, env.ProgramFiles, env['ProgramFiles(x86)']]
    .filter(Boolean)
    .flatMap((root) => [
      join(root, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      join(root, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    ]);
  const browser = [
    ...windows,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
    '/usr/bin/microsoft-edge',
  ].find(existsSync);
  if (!browser) throw new Error('Set BROWSER_PATH to the executable of a Chromium browser');
  return browser;
}
