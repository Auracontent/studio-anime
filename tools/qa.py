#!/usr/bin/env python3
"""Contrôle qualité d'un épisode fini : mesure ce qui fait décrocher sur un Short et l'écrit dans out/QA.md.
Les défauts GRAVES (sous-titres non calés par Whisper, voix qui ne suit pas le script, vidéo de plus de 60 s) sont aussi écrits
dans out/QA.json ("blocking") : hf_upload.py met alors la vidéo en statut "review" et la publication automatique la saute.
usage: python3 tools/qa.py episodes/<slug> [video.mp4]
Ne bloque rien (code de sortie 0) : chaque point est OK, A REVOIR ou INFO, avec le chiffre mesuré et la cible.
Mesures : durée, nombre de mots, ouverture (date en premier ?), plan de tournage présent, effets / ambiances utilisés, décors (tools/decor_qa.py),
niveau de la musique et des bruitages sous la voix, images figées (moins de mouvement que le style), luminosité par seconde."""
import sys, os, re, json, glob, subprocess, wave
import numpy as np

EP = sys.argv[1].rstrip('/')
VID = sys.argv[2] if len(sys.argv) > 2 else (sorted(glob.glob(f'{EP}/out/*.mp4')) or [None])[0]
rows = []
blocking = []   # grave defects: the video is held back from automatic publishing
def row(name, ok, value, target, note=''):
    rows.append((name, ok, value, target, note))

# ---------- texte ----------
script = open(f'{EP}/script.txt', encoding='utf-8').read().strip() if os.path.exists(f'{EP}/script.txt') else ''
words = len(re.findall(r"[\wÀ-ÿ'’-]+", script))
if script:
    row('Longueur du script', 'OK' if 160 <= words <= 270 else 'A REVOIR', f'{words} mots', '165-225 mots (55-75 s), 270 au plus')
    sents = [x.strip() for x in re.split(r'(?<=[.!?…])\s+', script) if x.strip()]
    n1 = len(re.findall(r"[\wÀ-ÿ'’-]+", sents[0])) if sents else 0
    row('Accroche (1re phrase)', 'OK' if 7 <= n1 <= 15 else 'A REVOIR', f'{n1} mots', '9-14 mots : un geste qui n\'a pas de sens, sans date ni contexte')
    tv = len(re.findall(r'\btu vois\b', script, re.I))
    row('« Tu vois, » (explication)', 'OK' if tv <= 1 else 'A REVOIR', f'{tv} fois', 'au plus une fois ; varier la formule d\'une vidéo à l\'autre')
    try:   # tics d'écriture d'une vidéo à l'autre (tools/repetitions.py)
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from repetitions import check as rep_check
        reps = rep_check(__import__('pathlib').Path(f'{EP}/script.txt').resolve())
        row('Répétitions entre vidéos', 'OK' if not reps else 'A REVOIR', f'{len(reps)} répétition(s)',
            'ni « ricane », ni « rit plus fort », ni « ne répond pas », ni formule déjà vue (tools/repetitions.py)',
            ' | '.join(r.split('\n')[0][:90] for r in reps[:4]))
    except Exception as e:
        row('Répétitions entre vidéos', 'INFO', f'non mesurées ({e})', 'tools/repetitions.py')
    last = sents[-1] if sents else ''
    moral = bool(re.search(r"\b(la prochaine fois|retiens|moralité|la leçon|souviens-toi|n'oublie (jamais|pas)|toi aussi)\b", ' '.join(sents[-2:]), re.I))
    row('Fin sans morale', 'A REVOIR' if moral else 'OK', f'« {last[:70]}{"…" if len(last) > 70 else ""} »', 'la dernière phrase est la plus grosse révélation, pas une leçon')
    first = re.split(r'(?<=[.!?…])\s', script)[0]
    date_first = bool(re.match(r"^\s*(en|le|au|dans les|vers)?\s*(l'an\s+)?(mille|deux mille|\d{3,4}|janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)", first, re.I))
    row('Ouverture', 'A REVOIR' if date_first else 'OK', f'« {first[:70]}{"…" if len(first) > 70 else ""} »',
        'la surprise d\'abord, jamais une date en premier mot')

# ---------- préparation ----------
row('Plan de tournage (PLAN.md)', 'OK' if os.path.exists(f'{EP}/PLAN.md') else 'A REVOIR', 'présent' if os.path.exists(f'{EP}/PLAN.md') else 'absent',
    'une ligne par phrase : action visible, caméra, ambiance, effet')
story = open(f'{EP}/web/story.js', encoding='utf-8').read() if os.path.exists(f'{EP}/web/story.js') else ''
if story:
    fx = sorted(set(re.findall(r'\b(rain|snow|motes|sea|lightning|sparks|embers|smoke|spray|beams)\b\s*(?::|=|\.push)', story))) if 'envAt' in story else []
    acts = sorted(set(re.findall(r'\b(follow|track|orbit|shake|hop|fallOver|run|tremble|rock|popIn|transition)\(', story)))
    poses = sorted(set(re.findall(r"'(carry|push|head|flail|lift|reach|point|wave|up)'", story)))
    moods = sorted(set(re.findall(r"\b(?:mood|blendMood)\(\s*'(\w+)'", story)))
    row('Effets 3D (envAt)', 'OK' if fx else 'INFO', ', '.join(fx) or 'aucun', 'au moins un effet qui sert l\'histoire')
    row('Caméra / actions (motion.js)', 'OK' if acts else 'INFO', ', '.join(acts) or 'aucune', 'suivre ce qui bouge, une action par plan')
    row('Poses d\'action', 'OK' if poses else 'INFO', ', '.join(poses) or 'aucune', 'les personnages FONT quelque chose')
    row('Ambiances (moods.js)', 'OK' if len(moods) >= 2 else 'INFO', ', '.join(moods) or 'LIGHTS maison', 'une ambiance par acte')
    # caméra calme comme la référence (tools/camstats.mjs lit camAt sans rendu)
    try:
        subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'camstats.mjs'), EP], capture_output=True, timeout=300)
        for r in json.load(open(f'{EP}/camstats.json'))['rows']: row('Caméra : ' + r['point'], r['etat'], r['mesure'], r['cible'])
    except Exception as e:
        row('Caméra', 'INFO', f'non mesurée ({e})', 'tools/camstats.mjs')
    # lisibilité : personnage caché par le décor, tête sous les sous-titres, caméra dans un objet (tools/occlusion.mjs)
    try:
        subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'occlusion.mjs'), EP, '3'], capture_output=True, timeout=1800)
        for r in json.load(open(f'{EP}/occlusion.json'))['rows']: row('Lisibilité : ' + r['point'], r['etat'], r['mesure'], r['cible'], r.get('images', ''))
    except Exception as e:
        row('Lisibilité', 'INFO', f'non mesurée ({e})', 'tools/occlusion.mjs')

if os.path.exists(f'{EP}/phrases.json'):
    src = json.load(open(f'{EP}/phrases.json')).get('source', '?')
    row('Calage des sous-titres', 'OK' if src == 'whisper' else 'A REVOIR', src, 'whisper (les silences seuls décalent les sous-titres)')
    if src != 'whisper': blocking.append('sous-titres calés sur les silences (décalés)')
slug = os.path.basename(EP)
vc = next((p for p in (f'{EP}/voicecheck.json', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(EP))), 'inbox', slug, 'voicecheck.json')) if os.path.exists(p)), None)
if vc:
    V = json.load(open(vc))
    row('Voix = script', 'OK' if V.get('ok') else 'A REVOIR', V.get('summary', ''), 'la voix dit le script, et rien d\'autre')
    if not V.get('ok'): blocking.append('la voix ne suit pas le script')

# ---------- son ----------
_M = json.load(open(f'{EP}/meta.json')) if os.path.exists(f'{EP}/meta.json') else {}
_mdb = os.environ.get('MUSIC_DB') or ('-12' if _M.get('musique') else 'off')
if _mdb.lower() in ('off', 'none', ''):
    row('Musique', 'OK', 'aucune (voix + bruitages)', 'sans musique par défaut depuis le 20/12/2026')
else:
    mdb = float(_mdb)   # mix.py sets the music bed exactly at this level under the voice (gated RMS)
    row('Musique sous la voix', 'OK' if mdb <= -10 else 'A REVOIR', f'{mdb:.0f} dB (réglage mix.py)', '-10 à -14 dB : la voix doit rester claire')
_H = _M.get('accroche') or {}
row("Carton d'accroche", 'OK' if _H.get('texte') else 'A REVOIR', _H.get('texte', 'absent').replace('|', ' / ') + (' + cercle' if _H.get('cercle') else ' (sans cercle)'),
    'question en 2 à 4 mots en haut des premières secondes (+ cercle jaune sur l\'objet) : "accroche" dans meta.json')
if VID and os.path.exists(VID):
    out = subprocess.run(['ffmpeg', '-nostats', '-i', VID, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = re.findall(r'^\s+I:\s+(-?[\d.]+) LUFS', out, re.M)
    if I: row('Loudness finale', 'OK' if abs(float(I[-1]) + 14) <= 1.5 else 'A REVOIR', f'{I[-1]} LUFS', '-14 LUFS ±1,5')

# ---------- image ----------
if VID and os.path.exists(VID):
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VID], capture_output=True, text=True).stdout.strip() or 0)
    row('Durée', 'OK' if 52 <= dur <= 92 else 'A REVOIR', f'{dur:.1f} s', '55-75 s (référence : médiane 64 s), 90 s au plus')
    if dur > 178: blocking.append(f'vidéo trop longue ({dur:.0f} s) : au-delà de 3 min ce n\'est plus un Short')
    W, H, FPS = 72, 128, 10
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', VID, '-vf', f'fps={FPS},scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
    # captions live around 62-78 % of the height: ignore that band so word swaps do not count as motion
    mask = np.ones((H, W), bool); mask[int(H * 0.6):int(H * 0.8)] = False
    diff = np.abs(np.diff(fr, axis=0))[:, mask].mean(1)              # mean absolute change per 0.1 s
    sec = [diff[i:i + FPS].mean() for i in range(0, len(diff) - FPS + 1, FPS)]
    still = [i for i, d in enumerate(sec) if d < 1.2]
    row('Secondes presque figées', 'OK' if len(still) <= max(2, 0.08 * len(sec)) else 'A REVOIR', f'{len(still)} / {len(sec)}' + (f' (s {", ".join(map(str, still[:12]))})' if still else ''),
        '≤ 8 % : la caméra ou un personnage bouge toujours')
    hook = float(np.mean(sec[:2])) if len(sec) >= 2 else 0
    row('Mouvement dans les 2 premières s', 'OK' if hook >= 2.5 else 'A REVOIR', f'{hook:.1f}', '≥ 2,5 (une action ou un mouvement fort dès l\'ouverture)')
    lum = [fr[i * FPS][mask].mean() for i in range(len(fr) // FPS)]
    dark = [i for i, l in enumerate(lum) if l < 45]   # 45/255 = clearly too dark on a phone; aim for >= 60
    row('Secondes trop sombres', 'OK' if not dark else 'A REVOIR', f'{len(dark)}' + (f' (s {", ".join(map(str, dark[:12]))})' if dark else ''), 'luminosité moyenne ≥ 45/255, même la nuit')
    # décors comparés à la référence (une image toutes les 2 s) : couleurs variées, détails, pas de zones vides / floues, pas de vert dominant
    try:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import decor_qa
        for n, o, v, t in decor_qa.check(decor_qa.load(VID))[0]: row(n, o, v, t)
    except Exception as e:
        row('Décor', 'INFO', f'non mesuré ({e})', 'tools/decor_qa.py')

# ---------- rapport ----------
os.makedirs(f'{EP}/out', exist_ok=True)
md = ['# Contrôle qualité', '', '| Point | État | Mesure | Cible |', '| --- | --- | --- | --- |'] + [f'| {n} | {o} | {v} | {t} |' for n, o, v, t, _ in rows]
bad = [n for n, o, *_ in rows if o == 'A REVOIR']
md += ['', f'**{len(bad)} point(s) à revoir**' + (' : ' + ', '.join(bad) if bad else '')]
if blocking: md += ['', '**VIDÉO BLOQUÉE (pas de publication automatique)** : ' + ' ; '.join(blocking),
                   'Pour la publier quand même après vérification : Actions → Publication → mode « publier », slug = ' + os.path.basename(EP) + '.']
json.dump({'blocking': blocking, 'points': [{'point': n, 'etat': o, 'mesure': v} for n, o, v, t, _ in rows]},
          open(f'{EP}/out/QA.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(f'{EP}/out/QA.md', 'w', encoding='utf-8').write('\n'.join(md) + '\n')
print('\n'.join(md))
