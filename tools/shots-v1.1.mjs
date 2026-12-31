import { chromium } from 'playwright-core';
import fs from 'fs';
const file = process.argv[2] || '/workspace/solar-helix/solar-helix-offline.html';
const out = '/workspace/solar-helix/screenshots-v1.1/';
const suffix = process.argv[3] || '';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 860 } });
const errors = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
await page.goto(file.startsWith('http') ? file : 'file://' + file);
await page.waitForFunction(() => !!window.SolarHelix);

async function labels(name) {
  const data = await page.evaluate(() => {
    const els = [...document.querySelectorAll('.lbl')].filter(e => e.style.display !== 'none');
    const boxes = els.map(e => { const r = e.getBoundingClientRect(); return { name:e.textContent, l:r.left,t:r.top,r:r.right,b:r.bottom }; });
    const overlaps = [];
    for (let i=0;i<boxes.length;i++) for(let j=i+1;j<boxes.length;j++) {
      const a=boxes[i], b=boxes[j];
      if(a.l<b.r && a.r>b.l && a.t<b.b && a.b>b.t) overlaps.push(a.name+'/'+b.name);
    }
    return { visible: boxes.map(b=>b.name), overlaps };
  });
  console.log(name, JSON.stringify(data));
}
await page.waitForFunction(() => window.SolarHelix.OrbitModel.time >= 5, null, {timeout:60000});
await page.evaluate(() => { window.SolarHelix.settings.playing=false; });
await page.waitForTimeout(400);
await page.screenshot({path:out+'side-view'+suffix+'.png'});
await labels('side');
await page.click('button[data-preset="threeQuarter"]');
await page.waitForTimeout(500);
await page.screenshot({path:out+'three-quarter-view'+suffix+'.png'});
await labels('threeQuarter');

// Check labels at several different times in both views.
for (const key of ['side','threeQuarter']) {
  await page.click('button[data-preset="'+key+'"]');
  for (const t of [0, 0.3, 1.2, 2.5, 3.7, 4.4]) {
    await page.evaluate(t => { window.SolarHelix.OrbitModel.time=t; }, t);
    await page.waitForTimeout(150);
    await labels(key+' @ '+t);
  }
}
await page.evaluate(() => { window.SolarHelix.App.reset(); window.SolarHelix.settings.playing=true; });

await page.click('button[data-preset="longHaul"]');
const start=Date.now();
await page.waitForFunction(() => window.SolarHelix.OrbitModel.time >= 640, null, {timeout:120000});
await page.evaluate(() => { window.SolarHelix.settings.playing=false; });
await page.waitForTimeout(500);
console.log('long haul wall seconds', (Date.now()-start)/1000);
await page.screenshot({path:out+'long-haul'+suffix+'.png'});
await labels('long haul');
console.log(await page.evaluate(() => {
 const S=window.SolarHelix;
 return {settings:S.settings,time:S.OrbitModel.time,
 trails:S.trails.trails.map(t=>({body:t.bodyIndex,count:t.count,oldest:+t.oldestTime().toFixed(2),visible:t.line.visible})),
 hud:document.getElementById('hud').innerText};
}));

// Inner trails, LSR, reverse, dropdown and keyboard cycling.
await page.evaluate(() => { const S=window.SolarHelix; S.settings.innerTrails='faded'; });
await page.waitForTimeout(300);
await page.screenshot({path:'/tmp/long-haul-inner.png'});
const lsr=await page.evaluate(() => {
 const S=window.SolarHelix;
 S.settings.speedRef='lsr';
 S.settings.sunSpeedScale=S.App.longHaulSpeedScale();
 S.CameraRig.applyPreset('longHaul');
 S.UI?.updateHUD();
 return null;
});
await page.waitForTimeout(300);
console.log('lsr',await page.evaluate(()=>{const S=window.SolarHelix;return {
 t:S.OrbitModel.time,km:document.getElementById('h-km').textContent,au:document.getElementById('h-au').textContent,
 expectedAU:Math.abs(S.OrbitModel.time)*20*365.25*86400/149597870.7,label:document.getElementById('h-distance-label').textContent};}));
await page.evaluate(()=>{const S=window.SolarHelix;S.settings.speedRef='galactic';S.settings.sunSpeedScale=S.App.longHaulSpeedScale();S.CameraRig.applyPreset('longHaul');S.settings.reverse=true;S.settings.playing=true;});
await page.waitForTimeout(1000);
await page.evaluate(()=>{window.SolarHelix.settings.reverse=false;});
await page.waitForTimeout(500);

await page.mouse.click(700,100);
await page.keyboard.press('p');
console.log('after P',await page.evaluate(()=>{const S=window.SolarHelix;return {preset:S.CameraRig.preset,long:S.settings.longHaul,speed:10**S.settings.speedExp,trail:S.settings.trailYears,noteHidden:document.getElementById('h-long').hidden};}));
const select=page.locator('.lil-gui select').filter({has:page.locator('option', {hasText:'Long haul (outer planets)'})});
await select.selectOption({label:'Long haul (outer planets)'});
console.log('dropdown',await page.evaluate(()=>({preset:window.SolarHelix.CameraRig.preset,long:window.SolarHelix.settings.longHaul})));
await page.evaluate(()=>{const S=window.SolarHelix;S.settings.persistentTrails=true;});
await page.waitForTimeout(600);
console.log('errors',JSON.stringify(errors));
await browser.close();
if(errors.length) process.exitCode=1;
