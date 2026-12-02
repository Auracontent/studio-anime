"""Classements de trends.py qui se testent sans l'API YouTube.

`exploding(rows)` : les vidéos récentes qui font beaucoup plus que d'habitude POUR LEUR CHAÎNE (ce que vidIQ appelle
« Channel outliers » / « Blowing up »). Une vidéo à 500 000 vues sur une chaîne qui en fait toujours autant ne dit rien ;
la même sur une chaîne qui plafonne à 50 000 signale un sujet qui prend en ce moment.
"""
from statistics import median


def channel_medians(rows: list[dict]) -> dict[str, float]:
    """Médiane des vues de chaque chaîne, sur toutes ses vidéos lues (au moins 1)."""
    by = {}
    for r in rows:
        by.setdefault(r["channel"], []).append(r["views"])
    return {c: max(1.0, float(median(v))) for c, v in by.items()}


def exploding(rows: list[dict], days: int = 14, ratio: float = 2.0, min_views: int = 20000) -> list[dict]:
    """Vidéos de moins de `days` jours qui ont déjà `ratio` fois la médiane de leur chaîne (et au moins `min_views`),
    triées par vues/jour. Chaque ligne reçoit `x_channel` (vues / médiane de la chaîne)."""
    med = channel_medians(rows)
    out = []
    for r in rows:
        if r["days"] <= days and r["views"] >= min_views:
            x = r["views"] / med[r["channel"]]
            if x >= ratio:
                out.append({**r, "x_channel": round(x, 1)})
    return sorted(out, key=lambda r: r["views_per_day"], reverse=True)
