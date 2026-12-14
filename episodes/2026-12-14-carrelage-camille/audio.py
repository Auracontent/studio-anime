"""Musique + bruitages narratifs pour « Le carrelage de Camille » (terrasse de café en chantier)."""
from synth import *
DUR = 2141 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 120; beat = 60 / BPM
prog = [(45, [57, 60, 64]), (41, [53, 57, 60]), (48, [60, 64, 67]), (43, [55, 59, 62])]
def bed(t0, t1, gain=1.0, bright=0.5):
    bar = 0; tt = t0
    while tt < t1:
        root, ch = prog[bar % 4]
        for b in range(4):
            tb = tt + b * beat
            if tb >= t1: break
            if b in (0, 2): place(music, pluck(midi(root), 0.6, 0.4), tb, 0.3 * gain)
            place(music, pluck(midi(ch[b % 3] + 12), 0.4, bright), tb, 0.12 * gain)
        bar += 1; tt += beat * 4
bed(0, F(1530), 0.9, 0.55)
bed(F(1543), F(1980), 0.8, 0.45)      # l'orage : la musique reste en dessous
bed(F(1990), DUR - 0.05, 1.0, 0.75)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, ting(), F(664), 0.3)       # plant : la bille arrive à la grille
place(sfx, thunk(300, 0.08), F(731), 0.25)   # elle s'arrête sur la grille
place(sfx, sting(), F(1264), 0.4)     # pivot : « Le truc, c'est que… »
place(sfx, ting(), F(1384), 0.3)      # retour du plant : la grille
place(sfx, thunder(), F(1560), 0.4)   # l'orage éclate
place(sfx, ting(), F(1636), 0.3)      # retour du plant : l'eau dans la grille
write_stems()
