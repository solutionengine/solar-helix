
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 860 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
await page.goto('file:///workspace/solar-helix/solar-helix-offline.html');
await page.waitForTimeout(1000);
await page.mouse.click(700, 500);
await page.keyboard.press('Space');
console.log('playing after space', await page.evaluate(() => window.SolarHelix.settings.playing));
await page.keyboard.press('Space');
console.log('playing after space2', await page.evaluate(() => window.SolarHelix.settings.playing));
// cdn version via http
await browser.close();
console.log(errors);
