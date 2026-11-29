"""Musique + bruitages narratifs pour « Malik et le portefeuille »."""
from synth import *
DUR = 1612 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 120; beat = 60 / BPM
prog = [(45, [57, 60, 64]), (43, [55, 59, 62]), (41, [57, 60, 65]), (43, [55, 59, 62])]
def bed(t0, t1, gain=1.0, minor=False, bright=0.5):
    bar = 0; tt = t0
    while tt < t1:
        root, ch = prog[bar % 4]
        if minor: ch = [c - 1 if i == 1 else c for i, c in enumerate(ch)]
        for b in range(4):
            tb = tt + b * beat
            if tb >= t1: break
            if b % 2 == 0: place(music, pluck(midi(root), 0.5, 0.4), tb, 0.3 * gain); place(music, drum("kick"), tb, 0.25 * gain)
            else: place(music, drum("snare"), tb, 0.1 * gain)
            place(music, pluck(midi(ch[b % 3] + 12), 0.3, bright), tb, 0.12 * gain)
        bar += 1; tt += beat * 4
bed(0, F(445), 1.0, False, 0.5)
bed(F(445), F(812), 0.5, True, 0.2)            # le doute sur le trottoir : la musique retient son souffle
bed(F(812), F(1055), 1.0, False, 0.55)         # la course
bed(F(1059), DUR - 0.05, 1.1, False, 0.7)      # le Climax repart plus fort
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, thud(), F(12), 0.35); place(sfx, ting(), F(20), 0.2)             # le portefeuille tombe sur le sol
for f in (2, 6, 10): place(sfx, pop(), F(f + 14), 0.12)                      # les billets
place(sfx, engine(F(134) - F(20)), F(20), 0.25)                              # moteur du bus
place(sfx, engine(F(445) - F(311)), F(311), 0.3)
for f in range(376, 444, 14): place(sfx, thud(55), F(f), 0.45); place(sfx, thud(55), F(f + 4), 0.3)   # battements de cœur
for f in (504, 527, 562): place(sfx, step_tap(), F(f + 2), 0.4)              # un pas, deux pas, trois pas
place(sfx, sting(), F(597), 0.45)                                            # il s'arrête net
for f in range(832, 862, 6): place(sfx, step_tap(), F(f), 0.4)               # il court
for f in (868, 876, 884, 892): place(sfx, bonk(), F(f), 0.3)                 # il tape sur la vitre
place(sfx, scrape(0.6), F(904), 0.3)                                         # freins
place(sfx, sting(), F(1059), 0.8)                                            # « Sauf que… »
place(sfx, ting(), F(1140), 0.35)                                            # il serre la photo
place(sfx, ting(), F(1296), 0.3)                                             # le vélo rouge
for f in (1312, 1326): place(sfx, click(), F(f), 0.2)                        # sonnette
place(sfx, thud(), F(1523), 0.35)                                            # le portefeuille retombe
write_stems()
