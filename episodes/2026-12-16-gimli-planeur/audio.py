"""Musique + bruitages narratifs pour « Le planeur de Gimli » (1935 images). Musique rythmée 124 BPM, coupée 1 s avant l'atterrissage."""
from synth import *
DUR = 1935 / 30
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
bed(0, F(1100), 0.9, 0.6)
bed(F(1165), F(1521), 0.6, 0.4)      # l'explication, plus douce
bed(F(1595), DUR - 0.05, 1.0, 0.75)  # silence de 1 s avant le choc, puis la musique repart
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, ting(), F(120), 0.3)      # plant : la maquette de planeur
place(sfx, sting(), F(301), 0.4)     # les deux moteurs s'arrêtent
place(sfx, ting(), F(780), 0.3)      # Gimli
place(sfx, sting(), F(1107), 0.4)    # retour du plant : il pilote des planeurs
place(sfx, thunk(120, 0.25), F(1580), 0.3)   # les roues touchent
place(sfx, thunk(90, 0.3), F(1620), 0.35)    # le train avant s'écrase
place(sfx, ting(), F(1774), 0.3)     # personne n'est mort
write_stems()
