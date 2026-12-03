import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, realpath, symlink } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
if (!process.argv[2]) throw new Error('Provide a Mymio host source checkout with npm dependencies installed.');
const host = await realpath(resolve(process.argv[2]));
const manifest = JSON.parse(await readFile(join(root, 'mymio-extension.json'), 'utf8'));
const applicationName = manifest.id === 'launchpad' ? 'live' : 'studio';
const output = join(root, '.build');
await mkdir(output, { recursive: true });
const workspace = await mkdtemp(join(output, 'sdk-'));
const hostWeb = join(host, 'apps/web');
const web = join(workspace, 'apps/web');
const application = join(workspace, 'apps', applicationName);
await cp(join(hostWeb, 'src'), join(web, 'src'), { recursive: true });
await cp(join(hostWeb, 'package.json'), join(web, 'package.json'));
await cp(join(host, 'package.json'), join(workspace, 'package.json'));
const sharedResources = join(workspace, 'core/mymio_heart');
await mkdir(sharedResources, { recursive: true });
await cp(join(host, 'core/mymio_heart/larynx_fx_presets.json'), join(sharedResources, 'larynx_fx_presets.json'));
await cp(join(root, 'host-ui'), join(web, 'src'), { recursive: true });
await cp(join(root, 'app'), application, { recursive: true });
if (applicationName === 'live') {
  await cp(join(host, 'apps/live/package.json'), join(application, 'package.json'));
}
const nodeModules = await realpath(join(host, 'node_modules'));
await symlink(nodeModules, join(workspace, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir');
const next = join(nodeModules, 'next/dist/bin/next');
const build = spawnSync(process.execPath, [next, 'build', '--webpack'], {
  cwd: application,
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
  stdio: 'inherit',
});
if (build.error) throw build.error;
if (build.status !== 0) throw new Error('The extension frontend build failed.');
const site = join(application, 'out');
const { normalizeExport } = await import(pathToFileURL(join(hostWeb, 'scripts/normalize-export.mjs')).href);
await normalizeExport(site);
const destination = join(output, 'site');
await mkdir(dirname(destination), { recursive: true });
await cp(site, destination, { recursive: true });
console.log('Extension website exported to ' + destination);
