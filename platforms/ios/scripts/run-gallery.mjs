#!/usr/bin/env node
/** Builds platforms/ios/Gallery.swiftpm and opens it in the iOS Simulator (booted iPhone, else the newest one). */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = join(dirname(fileURLToPath(import.meta.url)), '..', 'Gallery.swiftpm');
const run = (command, args) => execFileSync(command, args, { cwd: app, stdio: 'inherit' });

const list = execFileSync('xcrun', ['simctl', 'list', 'devices', 'available', '--json'], {
  encoding: 'utf8',
});
const iphones = Object.entries(JSON.parse(list).devices)
  .filter(([runtime]) => runtime.includes('.iOS-'))
  .sort(([a], [b]) => b.localeCompare(a, 'en', { numeric: true }))
  .flatMap(([, devices]) => devices)
  .filter((device) => device.name.startsWith('iPhone'));
const device = iphones.find((d) => d.state === 'Booted') ?? iphones[0];
if (!device) {
  console.error('✖ No iPhone simulator found. Add one in Xcode › Settings › Components.');
  process.exit(1);
}

console.log(`Building for ${device.name}…`);
run('xcodebuild', [
  ...['-scheme', 'EasyUIGallery', '-destination', `id=${device.udid}`],
  ...['-derivedDataPath', '.build/xcode', '-quiet', 'build'],
]);
run('xcrun', ['simctl', 'bootstatus', device.udid, '-b']);
// Xcode 27 replaced Simulator.app with DeviceHub.app.
const developerDir = execFileSync('xcode-select', ['-p'], { encoding: 'utf8' }).trim();
const deviceHub = join(developerDir, '..', 'Applications', 'DeviceHub.app');
run('open', ['-a', existsSync(deviceHub) ? deviceHub : 'Simulator']);
run('xcrun', [
  ...['simctl', 'install', device.udid],
  '.build/xcode/Build/Products/Debug-iphonesimulator/EasyUIGallery.app',
]);
run('xcrun', ['simctl', 'launch', device.udid, 'dev.easyui.gallery']);
