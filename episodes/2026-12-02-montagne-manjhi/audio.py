"""Musique + bruitages narratifs pour « L'homme qui a percé une montagne »."""
from synth import *
DUR = 2163 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 116; beat = 60 / BPM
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
bed(0, F(389), 0.9, False, 0.5)
bed(F(425), F(517), 0.5, True, 0.2)          # la jarre tombe : musique en mineur, plus mince
bed(F(517), F(1315), 0.9, False, 0.5)
bed(F(1325), F(1638), 0.7, False, 0.3)       # « Tu vois, » : plus doux
music[int(F(1700) * SR):int(F(1722) * SR)] *= 0.0   # silence juste avant la percée
bed(F(1722), DUR - 0.05, 1.0, False, 0.8)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
# coups de burin : un coup toutes les 16 images quand le héros frappe (tic de pierre)
for k in range(0, 140):
    f = 16 * k + 7
    if f < 20 or f >= 1725 or (389 <= f < 602) or (1506 <= f < 1638): continue
    place(sfx, hammer(), F(f), 0.3 if f < 1315 else 0.25)
place(sfx, thud(), F(414), 0.5)              # la jarre se brise
place(sfx, sting(), F(425), 0.5)             # la femme est blessée
for i in range(8): place(sfx, pop(), F(1506 + i * 20), 0.2)     # la goutte d'eau
for i in range(12): place(sfx, pop(), F(1605 + i * 7), 0.22)    # gouttes qui s'accélèrent
place(sfx, crash(1.4), F(1722), 0.6)         # la roche cède
place(sfx, rumble(1.5), F(1722), 0.5)
place(sfx, ting(), F(1765), 0.3)
place(sfx, gasp(), F(1950), 0.3)
place(sfx, ting(), F(2060), 0.3)
write_stems()
