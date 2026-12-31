
import { chromium } from 'playwright-core';
const file = process.argv[2] || '/workspace/solar-helix/solar-helix-offline.html';
const out = '/workspace/solar-helix/screenshots-v1/';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 860 } });
const errors = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
await page.goto('file://' + file);
await page.waitForTimeout(1200);
await page.evaluate(() => { window.SolarHelix.settings.speedExp = Math.log10(1.6); });
await page.waitForTimeout(5500);
await page.screenshot({ path: out + 'side-view.png' });
for (const k of ['threeQuarter', 'chase', 'top', 'lookback']) {
  await page.evaluate((k) => window.SolarHelix.CameraRig.applyPreset(k), k);
  await page.waitForTimeout(900);
  await page.screenshot({ path: out + k + '.png' });
}
// follow sun with a closer preset-free orbit: use side then name follow
await page.evaluate(() => { window.SolarHelix.CameraRig.follow(0); window.SolarHelix.CameraRig.applyPreset('threeQuarter'); });
await page.waitForTimeout(1500);
await page.screenshot({ path: out + 'follow-view.png' });
// keyboard checks
await page.keyboard.press('Space');
const paused = await page.evaluate(() => window.SolarHelix.settings.playing);
await page.keyboard.press('Space');
await page.keyboard.press('3');
const f3 = await page.evaluate(() => window.SolarHelix.CameraRig.followIndex);
await page.keyboard.press('f');
const free = await page.evaluate(() => window.SolarHelix.CameraRig.mode);
await page.keyboard.press('s');
const sun = await page.evaluate(() => [window.SolarHelix.CameraRig.mode, window.SolarHelix.CameraRig.followIndex]);
await page.keyboard.press('p');
const preset = await page.evaluate(() => window.SolarHelix.CameraRig.preset);
console.log({ paused, f3, free, sun, preset });
// reverse trail check
await page.evaluate(() => { window.SolarHelix.settings.reverse = true; });
await page.waitForTimeout(1500);
const rev = await page.evaluate(() => ({ t: window.SolarHelix.OrbitModel.time, newest: window.SolarHelix.trails.trails[0].newestTime(), count: window.SolarHelix.trails.trails[0].count }));
console.log('reverse', rev);
console.log('errors', JSON.stringify(errors));
await browser.close();
