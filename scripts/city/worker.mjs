// No preparation or subprocesses until the Windows supervisor has assigned this process.
let signal = '';
for await (const chunk of process.stdin) signal += chunk;
if (signal.trim() !== 'start') throw new Error('City build supervisor did not start');
const { runCity } = await import('../city.ts');
await runCity(JSON.parse(process.env.CITY_BUILD_ARGS));
