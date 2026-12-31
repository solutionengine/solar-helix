
import fs from 'fs';
const root = '/workspace/solar-helix';
const src = fs.readFileSync(root + '/src/app.html', 'utf8');
const importmap = '<script type="importmap">\n{ "imports": {\n  "three": "https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js",\n  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/",\n  "lil-gui": "https://cdn.jsdelivr.net/npm/lil-gui@0.19.2/dist/lil-gui.esm.js"\n} }\n<\/script>';
fs.writeFileSync(root + '/index.html', src.replace('<!--IMPORTMAP-->', importmap));

let three = fs.readFileSync(root + '/vendor/three.module.js', 'utf8');
let orbit = fs.readFileSync(root + '/vendor/OrbitControls.js', 'utf8');
let css2d = fs.readFileSync(root + '/vendor/CSS2DRenderer.js', 'utf8');
let gui = fs.readFileSync(root + '/vendor/lil-gui.esm.js', 'utf8');
const exp = three.match(/\nexport \{([\s\S]*?)\};\s*$/)[1];
three = three.replace(/\nexport \{[\s\S]*?\};\s*$/, '\n') + '\nconst THREE = {' + exp + '};\n';
orbit = orbit.replace(/import\s*\{[\s\S]*?\}\s*from\s*'three';/, '').replace('export { OrbitControls };', '');
css2d = css2d.replace(/import\s*\{[\s\S]*?\}\s*from\s*'three';/, '').replace('export { CSS2DObject, CSS2DRenderer };', '');
gui = gui.replace('export default GUI;', '').replace(/export \{ BooleanController[\s\S]*?\};/, '');
let app = src.replace(/import \* as THREE from 'three';\n/, '')
  .replace(/import \{ OrbitControls \} from 'three\/addons\/controls\/OrbitControls.js';\n/, '')
  .replace(/import \{ CSS2DRenderer, CSS2DObject \} from 'three\/addons\/renderers\/CSS2DRenderer.js';\n/, '')
  .replace(/import GUI from 'lil-gui';\n/, '');
// Each addon is wrapped in its own scope so its private module-level names cannot clash with three.js internals.
const wrap = (code, ret) => '{\n' + code + '\n}\n';
orbit = 'const OrbitControls = (() => {\n' + orbit + '\nreturn OrbitControls;\n})();';
css2d = 'const { CSS2DObject, CSS2DRenderer } = (() => {\n' + css2d + '\nreturn { CSS2DObject, CSS2DRenderer };\n})();';
gui = 'const GUI = (() => {\n' + gui + '\nreturn GUI;\n})();';
const bundle = '// ---- three.js r160 (inlined) ----\n' + three + '\n// ---- OrbitControls (inlined) ----\n' + orbit + '\n// ---- CSS2DRenderer (inlined) ----\n' + css2d + '\n// ---- lil-gui (inlined) ----\n' + gui + '\n';
let off = app.replace('<!--IMPORTMAP-->', '<!-- offline build: three.js r160, OrbitControls, CSS2DRenderer and lil-gui inlined -->');
off = off = off.replace('<script type="module" data-app>\n', () => '<script type="module">\n' + bundle);
fs.writeFileSync(root + '/solar-helix-offline.html', off);
console.log('built', fs.statSync(root + '/index.html').size, fs.statSync(root + '/solar-helix-offline.html').size);
