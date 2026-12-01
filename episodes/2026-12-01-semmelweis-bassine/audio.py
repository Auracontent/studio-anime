"""Musique + bruitages narratifs pour « Semmelweis et la bassine » (68 s, 2041 images)."""
from synth import *
DUR = 2041 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 120; beat = 60 / BPM
prog = [(45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62]), (40, [52, 55, 59])]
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
bed(0, F(231), 1.0, False, 0.6)            # accroche + décor : rythmé
bed(F(231), F(680), 0.7, True, 0.3)        # les mères meurent, l'autopsie : plus sombre
bed(F(690), F(1176), 0.9, False, 0.5)      # la bassine, le moqueur, le chef
bed(F(1186), F(1366), 1.0, False, 0.65)    # les décès tombent
bed(F(1376), F(1706), 0.6, False, 0.4)     # « Tu vois, » : plus léger sous l'explication
bed(F(1716), DUR - 0.05, 1.05, False, 0.7) # Pasteur, le résultat : repart plus fort
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
# éclaboussures sur chaque plongée de mains
for f in (6, 20, 34, 48, 62, 76, 90, 1004, 1020, 1040, 1048, 1625, 1640, 1850, 1865, 1910, 1930, 1950, 1970, 1990, 2005, 2020):
    place(sfx, pop(), F(f), 0.22)
place(sfx, swish(), F(2), 0.3)
place(sfx, gasp(), F(60), 0.25)                      # le médecin au fond est choqué
place(sfx, sting(), F(360), 0.7)                     # dix-huit sur cent
place(sfx, thud(), F(700), 0.5)                      # il pose la bassine
place(sfx, gasp(), F(850), 0.2)
place(sfx, sting(), F(1230), 0.7)                    # les décès tombent à deux
place(sfx, ting(), F(1275), 0.3)
place(sfx, sting(), F(1366), 0.6)                    # « Tu vois, »
for f in (1450, 1460, 1470, 1480): place(sfx, pop(), F(f), 0.18)   # les microbes apparaissent
place(sfx, ting(), F(1735), 0.35)                    # Pasteur : la lentille
place(sfx, ting(), F(2040 - 40), 0.25)
write_stems()
