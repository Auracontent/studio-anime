"""Musique + bruitages narratifs pour « La fausse façade de la rue La Fayette ». Run: python3 tools/run_audio.py episodes/<slug>"""
from synth import *
DUR = 1817 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
# musique rapide (118 BPM) : basse pincée + accords ; elle se coupe une seconde avant « Sauf que », repart plus forte, s'adoucit sur la fin
BPM = 118; beat = 60 / BPM
walk = [55, 59, 62, 59, 52, 55, 59, 55, 57, 60, 64, 60, 50, 54, 57, 62]
def bed(t0, t1, gain=1.0, bright=0.5):
    tt = t0; i = 0
    while tt < t1:
        n = walk[i % len(walk)]
        place(music, pluck(midi(n - 12), 0.4, 0.4), tt, 0.3 * gain)
        if i % 2 == 1: place(music, pluck(midi(n), 0.25, bright), tt, 0.14 * gain); place(music, pluck(midi(n + 4), 0.25, bright), tt + 0.02, 0.1 * gain)
        tt += beat; i += 1
bed(0, F(846), 0.95); bed(F(878), F(1333), 1.15, 0.7); bed(F(1345), DUR - 0.05, 0.9, 0.5)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, thud(110), F(130), 0.35)                               # il pousse la porte : elle ne bouge pas
place(sfx, scrape(0.9), F(318), 0.4)                              # il gratte la peinture
place(sfx, ting(), F(345), 0.45)                                  # le fer apparaît
place(sfx, whoosh(0.9), F(470), 0.3)                              # la caméra passe la fenêtre
place(sfx, rumble(2.4), F(540), 0.3)                              # le puits qui descend
place(sfx, engine(1.8, 70), F(660), 0.3)                          # le train du RER passe dans le tunnel
place(sfx, wind_loop(3.4, 0.5), F(760), 0.3)                      # l'air qui monte
place(sfx, sting(), F(862), 0.85)                                 # « Sauf que… »
place(sfx, thud(60), F(1068), 0.7); place(sfx, crash(0.7), F(1070), 0.25)   # la façade se rabat sur le puits
place(sfx, ting(), F(1262), 0.35)                                 # le panneau « accès pompiers »
for k in range(10): place(sfx, pop(), F(1362 + 8 * k), 0.22)     # les fausses façades apparaissent une à une
place(sfx, snap(), F(1500), 0.25); place(sfx, snap(), F(1530), 0.25)   # le pinceau du peintre
place(sfx, wind_loop(3.0, 0.35), F(1690), 0.25)                   # l'immeuble respire
write_stems()
