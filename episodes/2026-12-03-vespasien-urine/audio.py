"""Musique + bruitages narratifs pour « L'impôt sur les toilettes de Vespasien » (rythmée, 120 BPM, coupure avant « Tu vois, »)."""
from synth import *
DUR = 2098 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 120; beat = 60 / BPM
prog = [(45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62]), (45, [57, 60, 64])]
def bed(t0, t1, gain=1.0, minor=False, bright=0.5):
    bar = 0; tt = t0
    while tt < t1:
        root, ch = prog[bar % 4]
        if minor: ch = [c - 1 if i == 1 else c for i, c in enumerate(ch)]
        for b in range(4):
            tb = tt + b * beat
            if tb >= t1: break
            if b in (0, 2): place(music, pluck(midi(root), 0.6, 0.4), tb, 0.3 * gain)
            place(music, pluck(midi(ch[b % 3] + 12), 0.4, bright), tb, 0.12 * gain)
        bar += 1; tt += beat * 4
bed(0, F(1255), 0.9, False, 0.6)
bed(F(1300), F(1628), 0.6, False, 0.35)       # « Tu vois, » : plus calme
bed(F(1634), DUR - 0.05, 1.0, False, 0.65)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, ting(), F(12), 0.35)                # la pièce brille
place(sfx, ting(), F(2010), 0.3)
place(sfx, swish(), F(659), 0.3)               # « le nez fin ! »
place(sfx, sting(), F(1269), 0.5)              # pivot « Tu vois, »
for f in (1470, 1500, 1520): place(sfx, pop(), F(f), 0.25)   # la laine dans la jarre
place(sfx, ting(), F(1535), 0.3)               # la laine ressort blanche
place(sfx, ting(), F(1717), 0.3)
place(sfx, sting(), F(1847), 0.5)              # « Non. »
place(sfx, ting(), F(1985), 0.35)              # la pièce tombe dans la jarre
write_stems()
