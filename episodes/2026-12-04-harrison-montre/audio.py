"""Musique + bruitages narratifs : « La montre qui trouve la longitude » (Harrison)."""
from synth import *
DUR = 2111 / 30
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
bed(0, F(276), 0.9, True, 0.5)
bed(F(276), F(1218), 0.9, False, 0.5)
bed(F(1218), F(1574), 0.7, False, 0.3)
bed(F(1574), DUR - 0.05, 1.0, False, 0.7)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
for f in range(0, 96, 15): place(sfx, step_tap() if 'step_tap' in globals() else pop(), F(f), 0.15)   # tic-tac
place(sfx, thud(), F(144), 0.4)             # le couvercle se ferme
place(sfx, thunder(), F(160), 0.4)
place(sfx, thud(), F(224), 0.6)             # la coque touche
place(sfx, ting(), F(300), 0.3)             # les pièces
place(sfx, sting(), F(557), 0.6)            # la réplique du moqueur
place(sfx, boing(), F(745), 0.4)            # la montre se détraque
place(sfx, ting(), F(1218), 0.3)            # Tu vois,
place(sfx, ting(), F(1610), 0.4)            # la caisse s'ouvre
place(sfx, sting(), F(1681), 0.5)           # quelques secondes
place(sfx, ting(), F(2060), 0.3)
write_stems()
