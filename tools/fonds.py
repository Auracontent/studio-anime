#!/usr/bin/env python3
"""Fonds peints par IA, sans abonnement : un décor peint par plan, posé derrière les personnages (engine/main.js, plateAt).

usage : python3 tools/fonds.py episodes/<slug> [--force]
Lit episodes/<slug>/fonds.json :
  [{ "id": "etang_a", "prompt": "an empty wooden jetty on an autumn village pond...", "seed": 3 }, ...]
Écrit episodes/<slug>/web/fonds/<id>.jpg (1080x1920, recadré « cover »). Une image déjà là n'est pas refaite (sauf --force).

Générateurs gratuits, essayés dans cet ordre (le premier qui répond gagne) :
  1. Pollinations (image.pollinations.ai, FLUX) : aucune clé ; anonyme = 1 image toutes les ~15 s.
     POLLINATIONS_TOKEN (gratuit, auth.pollinations.ai) enlève l'attente et le filigrane éventuel.
  2. Cloudflare Workers AI (FLUX.1 schnell) : compte gratuit, ~200 images/jour ; secrets CF_ACCOUNT_ID + CF_API_TOKEN.
  3. Hugging Face (FLUX.1 schnell, fournisseur choisi par HF) : HF_TOKEN (petits crédits gratuits par mois).
Le style commun est ajouté à chaque prompt (STYLE) : décor peint, sans personnage, sans texte, sans logo.
Les prompts décrivent NOS lieux ; jamais le nom d'un autre créateur ni « dans le style de » quelqu'un (règle 100 % original).
"""
import base64, io, json, os, sys, time, urllib.parse, urllib.request

STYLE = ("stylized cartoon 3D render, toy-like low-poly shapes, smooth flat colours with soft cel shading, thin dark outlines, "
         "cheerful saturated palette, clean simple surfaces, animated-film background art, vertical 9:16 composition, eye-level camera, "
         "a wide flat empty floor across the lower third where characters will stand, no people, no characters, no animals, "
         "no text, no letters, no logo, not photographic, not realistic")
W, H = 1080, 1920
UA = {"User-Agent": "pourkoipa-studio/1.0"}


def pollinations(prompt, seed):
    q, tok = urllib.parse.quote(prompt, safe=""), os.environ.get("POLLINATIONS_TOKEN")
    # with a (free) key: the new gateway gen.pollinations.ai ; without: the legacy anonymous endpoint (slow, sometimes busy: 3 tries)
    url = (f"https://gen.pollinations.ai/image/{q}?width={W}&height={H}&seed={seed}&model=flux&nologo=true&private=true" if tok
           else f"https://image.pollinations.ai/prompt/{q}?width={W}&height={H}&seed={seed}&model=flux&nologo=true&private=true")
    h = dict(UA, **({"Authorization": "Bearer " + tok} if tok else {}))
    err = None
    for k in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=240) as r:
                if not r.headers.get("Content-Type", "").startswith("image"): raise RuntimeError("pas une image")
                return r.read()
        except Exception as e: err = e; time.sleep(25)
    raise err


def cloudflare(prompt, seed):
    acc, tok = os.environ.get("CF_ACCOUNT_ID"), os.environ.get("CF_API_TOKEN")
    if not (acc and tok): raise RuntimeError("CF_ACCOUNT_ID / CF_API_TOKEN absents")
    url = f"https://api.cloudflare.com/client/v4/accounts/{acc}/ai/run/@cf/black-forest-labs/flux-1-schnell"
    body = json.dumps({"prompt": prompt, "steps": 8, "seed": seed}).encode()
    req = urllib.request.Request(url, data=body, headers={**UA, "Authorization": "Bearer " + tok, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r: return base64.b64decode(json.load(r)["result"]["image"])


def huggingface(prompt, seed):
    tok = os.environ.get("HF_TOKEN")
    if not tok: raise RuntimeError("HF_TOKEN absent")
    from huggingface_hub import InferenceClient   # provider chosen by Hugging Face (fal, together, nebius...), billed on the free monthly credits
    img = InferenceClient(api_key=tok).text_to_image(prompt, model="black-forest-labs/FLUX.1-schnell", width=768, height=1344, seed=seed)
    b = io.BytesIO(); img.save(b, format="JPEG", quality=92); return b.getvalue()


def cover(data):
    from PIL import Image
    im = Image.open(io.BytesIO(data)).convert("RGB")
    k = max(W / im.width, H / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x, y = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((x, y, x + W, y + H))


def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    ep, force = sys.argv[1], "--force" in sys.argv
    items = json.load(open(os.path.join(ep, "fonds.json"), encoding="utf-8"))
    out = os.path.join(ep, "web", "fonds"); os.makedirs(out, exist_ok=True)
    made, failed = 0, []
    for it in items:
        dst = os.path.join(out, it["id"] + ".jpg")
        if os.path.exists(dst) and not force: print("déjà là :", dst); continue
        prompt, seed = it["prompt"].rstrip(". ") + ". " + STYLE, int(it.get("seed", 1))
        for name, fn in (("pollinations", pollinations), ("cloudflare", cloudflare), ("huggingface", huggingface)):
            try:
                img = cover(fn(prompt, seed)); img.save(dst, quality=90); print(f"{it['id']} : {name} -> {dst}"); made += 1; break
            except Exception as e:
                print(f"{it['id']} : {name} indisponible ({str(e)[:120]})")
        else: failed.append(it["id"])
        if not os.environ.get("POLLINATIONS_TOKEN"): time.sleep(16)   # anonymous Pollinations: one request every ~15 s
    print(f"{made} fond(s) faits, {len(failed)} en échec {failed if failed else ''}")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
