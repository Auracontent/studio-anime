"""words.json -> subs.ass : one or two words at a time, Montserrat ExtraBold, white with black outline, centred at 70% height, small pop-in.
Hook card (2026-12-20, logic of the channels that reach 1 M views): if meta.json (next to words.json) has
  "accroche": {"texte": "PEINTE EN NOIR…|POURQUOI ?", "cercle": [x, y, r], "fin": 2.4}
the question is written HUGE at the top for the first seconds (line 1 white, line 2 yellow, after the "|"), and a yellow ring
pulses around the key object (x, y = centre as a fraction of the width / height, r = radius as a fraction of the width;
"cercle" optional). "fin" (s) defaults to the end of the first sentence, between 1.5 and 3 s. Also writes cover.ass
(same card, static) that finish.sh burns into out/cover.jpg, so the thumbnail asks the question too.
usage: python3 tools/subs.py words.json subs.ass"""
import json, os, re, sys
W = json.load(open(sys.argv[1]))
HOT = re.compile(r"(degr|soixante|quarante|vingt|dix-huit|mille|nîmes|sncf|tac|flambée|siècle|secret|température)", re.I)
def ts(t): h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60; return f"{h}:{m:02d}:{s:05.2f}"
groups, i = [], 0
while i < len(W):
    g = [W[i]]
    clean = lambda w: re.sub(r"[.,…:;!]+$", "", w["w"]).strip("«» ")
    if len(clean(W[i])) <= 3 and i + 1 < len(W) and W[i + 1]["s"] - W[i]["e"] < 0.15 and not re.search(r"[.,…:;!?]$", W[i]["w"]):
        g.append(W[i + 1]); i += 1
    i += 1; groups.append(g)
ev = []
for k, g in enumerate(groups):
    s = g[0]["s"]; e = g[-1]["e"]
    nxt = groups[k + 1][0]["s"] if k + 1 < len(groups) else e + 0.4
    e = min(max(e, s + 0.18), nxt) if nxt - e < 0.35 else e + 0.12
    txt = " ".join(re.sub(r"[,…:;.!]+$", "", w["w"]).replace("«", "").replace("»", "").strip() for w in g).upper()
    col = r"{\c&H2BD8FF&}" if any(HOT.search(w["w"]) for w in g) else ""
    ev.append(f"Dialogue: 0,{ts(s)},{ts(e)},W,,0,0,0,,{{\\fscx80\\fscy80\\t(0,90,\\fscx108\\fscy108)\\t(90,160,\\fscx100\\fscy100)}}{col}{txt}")
# ---------- hook card ----------
YEL = r"&H2BD8FF&"
def ring(cx, cy, r, t0, t1, anim):
    # libass places a drawing by its own (0, 0), not by its centre: with points from -r to +r the ring landed r px up and to
    # the left of the object (boule-taipei, 20/12/2026). Draw it in the 0..2r box: \\an5 then centres that box on (cx, cy) and the pop / pulse scale around the centre.
    k = 0.5523 * r; c = r
    P = lambda x, y: f"{c + x:.0f} {c + y:.0f}"
    path = (f"m {P(0, -r)} b {P(k, -r)} {P(r, -k)} {P(r, 0)} b {P(r, k)} {P(k, r)} {P(0, r)} "
            f"b {P(-k, r)} {P(-r, k)} {P(-r, 0)} b {P(-r, -k)} {P(-k, -r)} {P(0, -r)}")
    pop = r"\fscx40\fscy40\t(0,180,\fscx112\fscy112)\t(180,300,\fscx100\fscy100)" if anim else ""
    pulse = "".join(rf"\t({a},{a + 300},\fscx107\fscy107)\t({a + 300},{a + 600},\fscx100\fscy100)" for a in range(300, 3000, 600)) if anim else ""
    base = rf"{{\an5\pos({cx:.0f},{cy:.0f})\1a&HFF&\shad0{pop}{pulse}"
    return [f"Dialogue: 2,{ts(t0)},{ts(t1)},H,,0,0,0,,{base}\\bord22\\3c&H251927&\\p1}}{path}",
            f"Dialogue: 3,{ts(t0)},{ts(t1)},H,,0,0,0,,{base}\\bord12\\3c{YEL}\\p1}}{path}"]
def card(H, t0, t1, anim):
    lines = [l.strip().upper() for l in H["texte"].split("|") if l.strip()][:2]
    out, y = [], 300   # below y=240: the channel grid and YouTube thumbnails crop a 9:16 frame to 3:4 (y 240-1680), which cut line 1 at 210
    for i, l in enumerate(lines):
        last = i == len(lines) - 1 and len(lines) > 1
        fs = min(270 if last else 200, 1000 / ((0.56 if last else 0.60) * max(len(l), 1)))                 # Montserrat ExtraBold caps: ~0.6 em per letter -> the line fills the width
        pop = rf"\fscx60\fscy60\t({i * 120},{i * 120 + 160},\fscx106\fscy106)\t({i * 120 + 160},{i * 120 + 260},\fscx100\fscy100)" if anim else ""
        col = rf"\c{YEL}" if last else ""
        out.append(f"Dialogue: 4,{ts(t0)},{ts(t1)},H,,0,0,0,,{{\\an8\\pos(540,{y:.0f})\\fs{fs:.0f}\\bord{fs * 0.1:.0f}\\shad{fs * 0.045:.0f}{col}{pop}}}{l}")
        y += fs * 1.0
    if H.get("cercle"):
        x, yy, r = H["cercle"]; out += ring(x * 1080, yy * 1920, r * 1080, t0, t1, anim)
    return out
meta = os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), "meta.json")
H = json.load(open(meta)).get("accroche") if os.path.exists(meta) else None
hook = []
if H and H.get("texte"):
    ph = os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), "phrases.json")
    first = None
    try:
        first = float(json.load(open(ph))["segments"][0][1])
    except Exception: pass
    fin = float(H.get("fin") or min(3.0, max(1.5, first or 2.4)))
    hook = card(H, 0, fin, True)
head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: W,Montserrat,124,&H00FFFFFF,&H00FFFFFF,&H00251927,&H64000000,-1,0,0,0,100,100,1,0,1,11,5,5,60,60,0,1
Style: H,Montserrat,150,&H00FFFFFF,&H00FFFFFF,&H00251927,&H96000000,-1,0,0,0,100,100,2,0,1,15,7,8,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
open(sys.argv[2], "w").write(head + "\n".join([e.replace(",W,,0,0,0,,", ",W,,0,0,0,,{\\pos(540,1344)}") for e in ev] + hook) + "\n")
cov = os.path.join(os.path.dirname(os.path.abspath(sys.argv[2])), "cover.ass")
if hook: open(cov, "w").write(head + "\n".join(card(H, 0, 5, False)) + "\n")
elif os.path.exists(cov): os.remove(cov)
print(len(ev), "caption events" + (f", carton d'accroche jusqu'à {fin:.1f} s" if hook else " (pas de carton d'accroche : \"accroche\" absent de meta.json)"))
