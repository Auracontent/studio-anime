// Mesure le CALME de la caméra d'un épisode (sans rendu : lit camAt de story.js), comparé à la référence.
//   node tools/camstats.mjs episodes/<slug>            -> tableau + episodes/<slug>/camstats.json
// Mouvement à l'écran, en pixels par image sur une largeur de 1080 : rotation du regard + déplacement de la caméra (parallaxe
// au point regardé) + zoom (variation de fov, mesurée au bord de l'image).
// La référence : caméra presque immobile la plupart du temps (plans tenus avec un zoom lent qui avance), mouvements courts
// qui partent vite et freinent en 8-10 images, 0 ou 1 coupe sèche par vidéo. Cibles (A REVOIR au-delà) :
//   images calmes (≤ 3 px/image : tenu, zoom lent)   ≥ 60 %
//   images rapides (> 12 px/image)                    ≤ 15 %   (hors transitions avec flou de mouvement)
//   coupes sèches (saut sans flou ni flash)           ≤ 2
//   mouvements longs (> 1 s d'affilée au-dessus de 6 px/image)  ≤ 3
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), engine = path.resolve(here, '..', 'engine');
const ep = path.resolve(process.argv[2] || ''); if (!fs.existsSync(path.join(ep, 'web', 'story.js'))) { console.log('usage: node tools/camstats.mjs episodes/<slug>'); process.exit(1); }
const tmp = path.join(engine, '.ev_cam_' + path.basename(ep)); fs.rmSync(tmp, { recursive: true, force: true }); fs.cpSync(path.join(ep, 'web'), tmp, { recursive: true });
const noop = () => {}; const T = new Proxy({ OUTFITS: {}, CAST: { v2: true, v3: true } }, { get: (o, k) => (k in o ? o[k] : noop) });
let S;
globalThis.fetch ??= undefined;
try { S = await import(pathToFileURL(path.join(tmp, 'story.js')).href + '?t=' + Date.now()); }
finally { fs.rmSync(tmp, { recursive: true, force: true }); }
if (S.setupCast) try { S.setupCast(T); } catch {}
const N = S.TOTAL, W = 1080;
const sub = (a, b) => a.map((v, i) => v - b[i]), len = (v) => Math.hypot(...v), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (v) => { const n = len(v) || 1; return v.map((x) => x / n); };
const px = [], cuts = [], fastSkip = [];
let prev = null;
for (let f = 0; f < N; f++) {
  const C = S.camAt(f), d = norm(sub(C.look, C.pos)), dist = len(sub(C.look, C.pos)) || 1;
  const hfov = 2 * Math.atan(Math.tan((C.fov * Math.PI) / 360) * (9 / 16)), focal = (W / 2) / Math.tan(hfov / 2);
  if (prev) {
    const ang = Math.acos(Math.max(-1, Math.min(1, dot(d, prev.d))));
    const mv = sub(C.pos, prev.pos), perp = sub(mv, d.map((x) => x * dot(mv, d)));
    const zoom = Math.abs(C.fov - prev.fov) / Math.max(1, C.fov) * (W / 2);
    const roll = Math.abs((C.roll || 0) - (prev.roll || 0)) * Math.PI / 180 * (W / 2);
    const v = ang * focal + (len(perp) / dist) * focal + zoom + roll;
    const blur = Math.hypot(...(C.mblur || [0, 0])) + (C.zoomBlur || 0) * 100 + (C.flash || 0) * 100;
    if ((len(mv) > 3 || ang > 0.45) && blur < 5) cuts.push(f);
    if (blur >= 5 || len(mv) > 3 || ang > 0.45) fastSkip.push(f);   // transitions and cuts are counted apart
    px.push({ f, v, skip: blur >= 5 || len(mv) > 3 || ang > 0.45 });
  }
  prev = { pos: C.pos, d, fov: C.fov, roll: C.roll || 0 };
}
const P = px.filter((x) => !x.skip), n = P.length || 1;
const calm = P.filter((x) => x.v <= 3).length / n, fast = P.filter((x) => x.v > 12).length / n, still = P.filter((x) => x.v < 0.3).length / n;
let runs = 0, cur = 0; for (const x of P) { if (x.v > 6) { cur++; if (cur === 31) runs++; } else cur = 0; }
const med = P.map((x) => x.v).sort((a, b) => a - b)[Math.floor(n / 2)] || 0;
const rows = [
  ['Images calmes (≤ 3 px/image)', calm >= 0.6, `${(calm * 100).toFixed(0)} %`, '≥ 60 % : plans tenus avec un zoom lent (référence : la caméra est presque immobile la plupart du temps)'],
  ['Images rapides (> 12 px/image)', fast <= 0.15, `${(fast * 100).toFixed(0)} %`, '≤ 15 % : des mouvements courts, qui freinent vite'],
  ['Mouvements longs (> 1 s)', runs <= 3, `${runs}`, '≤ 3 : un mouvement part vite et s\'arrête en 8-10 images'],
  ['Coupes sèches', cuts.length <= 2, `${cuts.length}` + (cuts.length ? ` (images ${cuts.slice(0, 8).join(', ')})` : ''), '≤ 2 : changer de lieu par une transition (whip, push, rise) ou un flash'],
  ['Images figées (< 0,3 px/image)', still <= 0.25, `${(still * 100).toFixed(0)} %`, '≤ 25 % : chaque plan tenu avance un peu (hold, punch)'],
];
const out = { calm, fast, still, runs, cuts, median: med, rows: rows.map(([a, ok, v, t]) => ({ point: a, etat: ok ? 'OK' : 'A REVOIR', mesure: v, cible: t })) };
fs.writeFileSync(path.join(ep, 'camstats.json'), JSON.stringify(out, null, 1));
console.log('| Caméra | État | Mesure | Cible |\n| --- | --- | --- | --- |');
for (const [a, ok, v, t] of rows) console.log(`| ${a} | ${ok ? 'OK' : 'A REVOIR'} | ${v} | ${t} |`);
console.log(`médiane ${med.toFixed(1)} px/image`);
