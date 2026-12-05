#!/usr/bin/env python3
"""Repère les tics d'écriture qui reviennent d'une vidéo à l'autre (« ricane », « il rit plus fort », « ne répond pas »…).

usage: python3 tools/repetitions.py inbox/<slug>/script.txt [--n 10]

Compare le script aux N scripts précédents (episodes/ et inbox/, par date de dossier) :
  1. TICS : formules interdites, devenues automatiques chez nous (liste TICS ci-dessous) ;
  2. PIVOT : la formule qui ouvre l'explication (« Tu vois, », « En fait, »…) ne doit pas être la même que dans les 2 scripts précédents ;
  3. DÉJÀ-VU : suites de 3 mots ou plus (hors nombres) que le script partage avec 3 des N scripts précédents ou plus.
Code de sortie 1 s'il y a un tic, un pivot répété ou un déjà-vu : réécris les phrases signalées et relance jusqu'à « OK ».
"""
import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Formules qui ont fini dans presque toutes les vidéos (mesuré le 05/12/2026 sur les 12 derniers scripts :
# « ricane » 9/12, « rit plus fort » 4/12, « ne répond pas » 5/12, « Tu vois, » 11/12).
TICS = {
    r"\bricane(nt)?\b|\bricanement": "« ricane » : montre la moquerie autrement (un pari, un surnom, un geste, la foule qui montre du doigt…)",
    r"\brit plus fort\b|\brient plus fort\b": "« rit plus fort » : chaque montée doit changer de forme (il parie, il prévient tout le village, il affiche une pancarte…)",
    r"\bne répond(ent)? pas\b": "« ne répond pas » : montre le calme du héros par ce qu'il FAIT (il continue, il prend une autre pierre…)",
    r"\béclate(nt)? de rire\b": "« éclate de rire » : formule usée",
    r"\bse moque(nt)? de\b": "« se moque de » : ne nomme pas la moquerie, montre-la",
    r"\b(la prochaine fois|retiens que|moralité|toi aussi)\b": "morale : la vidéo finit sur la révélation, pas sur une leçon",
}

# Formules d'ouverture de l'explication (temps 5 de CLAUDE.md) : une seule par script, et pas la même que les 2 précédents.
PIVOTS = ["tu vois", "en fait", "le truc", "le secret", "voilà pourquoi", "ce que personne ne savait",
          "ce qu'ils ignorent", "regarde bien", "explication", "la raison"]

NUM = set("un une deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize vingt trente "
          "quarante cinquante soixante cent cents mille million millions milliard".split())
STOP = set("le la les de des du un une et à en il elle ils elles on que qui ce cet cette se sa son ses sur pour pas ne "
           "est a au aux dans avec par plus tout tu te ton ta tes l d s n qu c j y mais même lui leur leurs".split())


def words(text: str) -> list[str]:
    t = re.sub(r"[’']", " ", text.lower())
    return re.findall(r"[a-zàâçéèêëîïôûùüÿœæ]+", t)


def ngrams(ws: list[str], n: int) -> set[str]:
    out = set()
    for i in range(len(ws) - n + 1):
        g = ws[i:i + n]
        if sum(w not in STOP for w in g) >= 2 and not any(w in NUM for w in g):
            out.add(" ".join(g))
    return out


def pivot_of(text: str) -> str | None:
    low = text.lower().replace("’", "'")
    found = [(low.find(p), p) for p in PIVOTS if re.search(r"(^|[.!?…»]\s+)" + re.escape(p) + r"\b", low)]
    return min(found)[1] if found else None


def previous_scripts(target: Path, n: int) -> list[tuple[str, str]]:
    slug = target.parent.name
    seen = {}
    for base in ("episodes", "inbox"):
        for p in sorted((ROOT / base).glob("20*/script.txt")):
            s = p.parent.name
            if s < slug and s not in seen:
                seen[s] = p.read_text(encoding="utf-8")
    return sorted(seen.items())[-n:]


def check(target: Path, n: int = 10) -> list[str]:
    text = target.read_text(encoding="utf-8")
    problems = []
    for pat, why in TICS.items():
        for m in re.finditer(pat, text, re.I):
            start = max([text.rfind(c, 0, m.start()) for c in ".!?…\n"]) + 1
            problems.append(f"TIC     {why}\n        -> « {" ".join(text[start:m.end() + 40].split())}… »")
    prev = previous_scripts(target, n)
    piv = pivot_of(text)
    last_pivots = [pivot_of(t) for _, t in prev[-2:]]
    if piv and piv in last_pivots:
        problems.append(f"PIVOT   « {piv} » ouvre déjà l'explication dans les 2 scripts précédents : prends une autre formule "
                        f"(ou aucune : entre directement dans l'explication)")
    mine = {k: ngrams(words(text), k) for k in (3, 4)}
    counts = {}
    for _, t in prev:
        ws = words(t)
        for k in (3, 4):
            for g in mine[k] & ngrams(ws, k):
                counts[g] = counts.get(g, 0) + 1
    worn = sorted((g for g, c in counts.items() if c >= 3), key=lambda g: (-counts[g], g))
    worn = [g for g in worn if not any(g != h and g in h for h in worn)]
    for g in worn[:12]:
        problems.append(f"DÉJÀ-VU « {g} » est déjà dans {counts[g]} des {len(prev)} scripts précédents : dis-le autrement")
    return problems


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--n", type=int, default=10, help="nombre de scripts précédents comparés")
    a = ap.parse_args()
    problems = check(Path(a.script).resolve(), a.n)
    if not problems:
        print("OK : pas de tic ni de formule déjà vue dans les scripts précédents")
        return 0
    print(f"A REVOIR : {len(problems)} répétition(s)")
    print("\n".join(problems))
    return 1


if __name__ == "__main__":
    sys.exit(main())
