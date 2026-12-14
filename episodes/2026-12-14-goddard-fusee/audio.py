"""Musique + bruitages narratifs pour « Goddard et la fusée » (champ de choux)."""
from synth import *
DUR = 1964 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 124; beat = 60 / BPM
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
bed(0, F(1560), 0.9, 0.6)
bed(F(1580), DUR - 0.05, 1.0, 0.8)    # la musique se coupe avant le décollage puis repart plus fort
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, ting(), F(402), 0.3)       # plant : le journal sur la grange
place(sfx, ting(), F(793), 0.3)       # moteur en haut, réservoir dessous
place(sfx, sting(), F(1042), 0.4)     # pivot : « Ce que le journal oubliait… »
place(sfx, thunder(), F(1596), 0.4)   # décollage
place(sfx, ting(), F(1832), 0.3)      # retour du plant : la correction
place(sfx, sting(), F(1886), 0.35)    # la tête du rédacteur
write_stems()
