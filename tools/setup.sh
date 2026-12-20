#!/usr/bin/env bash
# Prépare le studio (en local ou dans GitHub Actions) :  bash tools/setup.sh
# Besoin : node >= 22.6, python3, ffmpeg, git, un Chrome/Chromium (CHROME=/usr/bin/google-chrome, ou Playwright).
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT"
# 1. three.js r160 (build module) -> engine/lib/three.module.js
if [ ! -f engine/lib/three.module.js ]; then
  mkdir -p engine/lib
  ( cd /tmp && rm -rf _three && mkdir _three && cd _three && npm pack three@0.160.0 >/dev/null 2>&1 && tar xzf three-0.160.0.tgz && cp package/build/three.module.js "$ROOT/engine/lib/" ) \
  || ( cd /tmp && rm -rf _t3 && git clone -q --depth 1 --filter=blob:none --sparse --branch r160 https://github.com/mrdoob/three.js _t3 && cd _t3 && git sparse-checkout set build && cp build/three.module.js "$ROOT/engine/lib/" )
fi
# 1b. GLTFLoader (modèles 3D de engine/models/) -> engine/lib/GLTFLoader.js + BufferGeometryUtils.js, imports réécrits vers ./three.module.js
if [ ! -f engine/lib/GLTFLoader.js ]; then
  J=/tmp/_three/package/examples/jsm
  [ -f "$J/loaders/GLTFLoader.js" ] || ( cd /tmp && rm -rf _three && mkdir _three && cd _three && npm pack three@0.160.0 >/dev/null 2>&1 && tar xzf three-0.160.0.tgz ) \
    || ( cd /tmp && rm -rf _t3 && git clone -q --depth 1 --filter=blob:none --sparse --branch r160 https://github.com/mrdoob/three.js _t3 && cd _t3 && git sparse-checkout set examples/jsm/loaders examples/jsm/utils && mkdir -p /tmp/_three/package && cp -r examples /tmp/_three/package/ )
  sed -e "s#from 'three'#from './three.module.js'#" -e "s#'../utils/BufferGeometryUtils.js'#'./BufferGeometryUtils.js'#" "$J/loaders/GLTFLoader.js" > engine/lib/GLTFLoader.js
  sed -e "s#from 'three'#from './three.module.js'#" "$J/utils/BufferGeometryUtils.js" > engine/lib/BufferGeometryUtils.js
fi
# 1c. cannon-es 0.20 (MIT, moteur physique : chutes et rebonds réalistes, engine/physics.js) -> engine/lib/cannon-es.js
if [ ! -f engine/lib/cannon-es.js ]; then
  ( cd /tmp && rm -rf _can && mkdir _can && cd _can && npm pack cannon-es@0.20.0 >/dev/null 2>&1 && tar xzf cannon-es-0.20.0.tgz && cp package/dist/cannon-es.js "$ROOT/engine/lib/" ) \
  || echo "cannon-es indisponible : les chutes physiques (engine/physics.js) ne marcheront pas"
fi
# 2. Bibliothèque Pen / têtes / visages de mromidev/claude-animated-shorts (MIT), types retirés -> engine/toonbase.js
if [ ! -f engine/toonbase.js ]; then
  rm -rf /tmp/_cas && git clone -q --depth 1 https://github.com/mromidev/claude-animated-shorts /tmp/_cas
  node -e "const m=require('node:module'),fs=require('fs');fs.writeFileSync('engine/toonbase.js',m.stripTypeScriptTypes(fs.readFileSync('/tmp/_cas/templates/bridge/toon.ts','utf8'),{mode:'transform'}))" 2>/dev/null
fi
# 2b. Personnages 3D v6 (cartoon-shorts-kit, MIT) -> engine/char3/ (activés par épisode : export const CHAR3 = true)
[ -f engine/char3/build.js ] || node tools/char3_port.mjs 2>/dev/null || echo "char3 indisponible : les épisodes CHAR3 garderont les cartes 2D"
# 3. toon.js = toonbase + casting (à relancer après toute modification de engine/roman.js)
cat engine/toonbase.js engine/roman.js > engine/toon.js
# 4. Playwright (pilote du navigateur) + dépendances Python
[ -d node_modules/playwright ] || npm install --no-audit --no-fund >/dev/null
python3 -c "import numpy, PIL" 2>/dev/null || pip install --quiet . 2>/dev/null || pip install --quiet --break-system-packages .   # versions : pyproject.toml
# 5. Polices des sous-titres et du branding
mkdir -p "$HOME/.fonts" && cp assets/fonts/*.ttf "$HOME/.fonts/" && (fc-cache -f >/dev/null 2>&1 || true)
echo "studio prêt"
