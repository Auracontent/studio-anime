// Personnages 3D (v6) : récupère le système de personnage de cartoon-shorts-kit (MIT, © 2026 the cartoon-shorts-kit authors,
// d'après claude-animated-shorts de Mr omi, MIT) à une version figée, retire les types TypeScript et l'écrit dans engine/char3/.
// Lancé par tools/setup.sh ; les fichiers produits ne sont pas versionnés (comme engine/toonbase.js). Licences : engine/char3/LICENSE.
// Usage : node tools/char3_port.mjs [dossier du kit déjà cloné]
import { execFileSync } from 'node:child_process';
import { stripTypeScriptTypes } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const REPO = 'https://github.com/WinkLore/cartoon-shorts-kit.git', COMMIT = '168c53569d7c27954de164ecb1cb3d7e1672560f';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), OUT = path.join(ROOT, 'engine/char3');
const FILES = ['skeleton', 'paint', 'build', 'hats', 'props3', 'motion'];

let kit = process.argv[2];
if (!kit) {
  kit = '/tmp/_csk';
  if (!fs.existsSync(path.join(kit, '.git'))) {
    fs.rmSync(kit, { recursive: true, force: true });
    execFileSync('git', ['clone', '-q', REPO, kit], { stdio: 'inherit' });
  }
  execFileSync('git', ['-C', kit, 'checkout', '-q', COMMIT], { stdio: 'inherit' });
}
fs.mkdirSync(OUT, { recursive: true });
for (const f of FILES) {
  let s = stripTypeScriptTypes(fs.readFileSync(path.join(kit, 'kit/character', f + '.ts'), 'utf8'), { mode: 'transform' });
  s = s.replace(/from "three"/g, 'from "../lib/three.module.js"').replace(/from "\.\/([a-z0-9_]+)"/g, 'from "./$1.js"');
  if (f === 'paint') {   // le studio rend en linéaire puis convertit en sRGB à la fin : la peinture du kit écrit du sRGB brut, on la repasse en linéaire
    const a = 'gl_FragColor = vec4(c, 1.0);';
    if (!s.includes(a)) throw new Error('sortie du shader introuvable dans paint.ts : la version du kit a changé');
    s = s.replace(a, 'gl_FragColor = vec4(pow(max(c, vec3(0.0)), vec3(2.2)), 1.0);');
  }
  if (f === 'hats') {   // point d'accroche : engine/char3.js ajoute ses propres chapeaux (haut-de-forme, casquette…) sans toucher au code du kit
    const a = 'export function makeHat(o, light) {';
    if (!s.includes(a)) throw new Error('makeHat introuvable dans hats.ts : la version du kit a changé');
    s = s.replace(a, 'export const EXTRA_HATS = {};\n' + a + '\n  if (EXTRA_HATS[o.t]) return EXTRA_HATS[o.t](o, light);');
  }
  fs.writeFileSync(path.join(OUT, f + '.js'), `// Généré par tools/char3_port.mjs depuis cartoon-shorts-kit@${COMMIT.slice(0, 7)} kit/character/${f}.ts (MIT). Ne pas modifier.\n` + s);
}
fs.copyFileSync(path.join(kit, 'LICENSE'), path.join(OUT, 'LICENSE'));
fs.appendFileSync(path.join(OUT, 'LICENSE'), '\n\n' + fs.readFileSync(path.join(kit, 'LICENSE-mr-omi'), 'utf8'));
console.log(`engine/char3/ : ${FILES.length} fichiers (cartoon-shorts-kit@${COMMIT.slice(0, 7)})`);
