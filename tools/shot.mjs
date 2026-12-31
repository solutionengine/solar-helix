
import { chromium } from 'playwright-core';
const file = process.argv[2] || '/workspace/solar-helix/solar-helix-offline.html';
const out = '/workspace/solar-helix/screenshots-v1/';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 860 } });
const errors = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
await page.goto(file.startsWith('http') ? file : 'file://' + file);
await page.waitForTimeout(1500);
const ok = await page.evaluate(() => !!window.SolarHelix);
console.log('app loaded', ok);
await page.evaluate(() => { window.SolarHelix.settings.speedExp = Math.log10(2); });
await page.waitForTimeout(5000);
await page.screenshot({ path: out + (process.argv[3] || 'side') + '.png' });
console.log('time', await page.evaluate(() => window.SolarHelix.OrbitModel.time));
console.log('errors', JSON.stringify(errors));
await browser.close();
