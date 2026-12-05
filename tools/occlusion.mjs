// Contrôle de LISIBILITÉ d'un épisode, sans rendu (repris de l'audit caméra du pack Stick3D, adapté au moteur Pourkoipa) :
//   node tools/occlusion.mjs episodes/<slug> [pas=3]      -> tableau + episodes/<slug>/occlusion.json
// Pour une image sur `pas`, le moteur place la caméra, le décor et les personnages comme au rendu, puis lance des rayons
// (window.auditFrame dans engine/main.js) :
//   - tête cachée : un personnage assez grand pour compter (≥ 12 % de la hauteur de l'image) a la tête derrière un objet du décor ;
//   - corps caché : son torse est caché ;
//   - sous les sous-titres : sa tête tombe dans la bande des sous-titres (70 % de la hauteur) ;
//   - caméra dans le décor : la caméra est à l'intérieur d'un objet plein, ou collée à moins de 25 cm d'une surface.
// Cibles (A REVOIR au-delà) : tête cachée ≤ 3 % des images avec personnage, corps caché ≤ 10 %, tête sous les sous-titres ≤ 5 %,
// caméra dans le décor 0 image. Les images à revoir sont listées par plages, pour les corriger dans story.js (cadre, position).
// CHROME=/usr/bin/google-chrome pour un Chrome installé.
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '..', 'engine');
const epDir = process.argv[2], step = +(process.argv[3] || 3);
if (!epDir || !fs.existsSync(path.join(epDir, 'web', 'story.js'))) { console.log('usage: node tools/occlusion.mjs episodes/<slug> [pas=3]'); process.exit(1); }
const ep = path.resolve(epDir, 'web');
const TYPES = { '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.html': 'text/html', '.ttf': 'font/ttf', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const p = u.startsWith('/episode/') ? path.join(ep, u.slice(9)) : path.join(root, u);
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s);
}).listen(0);
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('pageerror', (e) => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html?w=270&h=480`);   // petite toile : rien n'est rendu, seul le cadrage compte
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 240000 });
if (await pg.evaluate(() => window.err)) { console.log('page error:', await pg.evaluate(() => window.err)); process.exit(1); }
const N = await pg.evaluate(() => window.TOTAL);
if (!(await pg.evaluate(() => typeof window.auditFrame === 'function'))) { console.log('engine/main.js sans auditFrame : moteur trop ancien'); process.exit(1); }
const res = [];
for (let f = 0; f < N; f += step) res.push(await pg.evaluate((f) => window.auditFrame(f), f));
await b.close(); srv.close();

const withChar = res.filter((r) => r.chars.length);
const bad = { head: [], torso: [], subs: [], cam: [] };
for (const r of res) {
  if (r.chars.some((c) => c.head)) bad.head.push(r.f);
  if (r.chars.some((c) => c.torso && !c.head)) bad.torso.push(r.f);
  if (r.chars.some((c) => c.underSubs)) bad.subs.push(r.f);
  if (r.camInside || r.camGlued) bad.cam.push(r.f);
}
const ranges = (fs_) => {   // [12, 15, 18, 40] -> "12-18 (0,4-0,6 s), 40 (1,3 s)"
  const out = []; let a = null, p = null;
  for (const f of fs_) { if (a !== null && f - p <= step) { p = f; continue; } if (a !== null) out.push([a, p]); a = p = f; }
  if (a !== null) out.push([a, p]);
  const s = (f) => (f / 30).toFixed(1).replace('.', ',');
  return out.slice(0, 8).map(([x, y]) => (x === y ? `${x} (${s(x)} s)` : `${x}-${y} (${s(x)}-${s(y)} s)`)).join(', ') + (out.length > 8 ? '…' : '');
};
const n = withChar.length || 1, pc = (x) => `${Math.round((x.length / n) * 100)} %`;
const rows = [
  ['Tête cachée par le décor', bad.head.length / n <= 0.03, `${pc(bad.head)} des images avec personnage`, '≤ 3 % : rien entre la caméra et le visage (poteau, mur, meuble)', bad.head],
  ['Corps caché par le décor', bad.torso.length / n <= 0.10, pc(bad.torso), '≤ 10 % : on voit ce que fait le personnage', bad.torso],
  ['Tête sous les sous-titres', bad.subs.length / n <= 0.05, pc(bad.subs), '≤ 5 % : en gros plan, le visage reste au-dessus de 62 % de la hauteur', bad.subs],
  ['Caméra dans le décor', bad.cam.length === 0, `${bad.cam.length} image(s)`, '0 : la caméra n\'est jamais dans un objet ni collée à un mur', bad.cam],
];
const out = { step, frames: res.length, withCharacters: withChar.length,
  rows: rows.map(([p, ok, m, c, fr]) => ({ point: p, etat: ok ? 'OK' : 'A REVOIR', mesure: m, cible: c, images: ranges(fr) })) };
fs.writeFileSync(path.join(epDir, 'occlusion.json'), JSON.stringify(out, null, 1));
console.log('| Lisibilité | État | Mesure | Cible | Images |\n| --- | --- | --- | --- | --- |');
for (const r of out.rows) console.log(`| ${r.point} | ${r.etat} | ${r.mesure} | ${r.cible} | ${r.images || '-'} |`);
console.log(`${res.length} images contrôlées (une sur ${step}), ${withChar.length} avec un personnage assez grand pour compter`);
