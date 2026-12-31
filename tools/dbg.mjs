
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('console', m => console.log('console', m.type(), m.text().slice(0,500)));
page.on('pageerror', e => console.log('pageerror', e.message.slice(0,800)));
await page.goto('file:///workspace/solar-helix/solar-helix-offline.html');
await page.waitForTimeout(2000);
console.log(await page.evaluate(() => typeof THREE + ' ' + document.querySelectorAll('canvas').length));
await browser.close();
