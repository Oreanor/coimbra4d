// Only run after the upstream command has published its final files. A temporary
// mismatch while another editor is saving must not fail the survey or town build.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export function refreshStatus() {
  const file = fileURLToPath(new URL('build.mjs',import.meta.url));
  try {
    execFileSync(process.execPath,['--experimental-strip-types',file,'--live'],{
      cwd:new URL('../../../',import.meta.url),windowsHide:true,stdio:'inherit',
    });
  } catch {
    console.warn('Сохранена предыдущая версия сводки Коимбры.');
  }
}
