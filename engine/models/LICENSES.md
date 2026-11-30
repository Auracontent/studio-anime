# Modèles 3D : licences

Tous les modèles de ce dossier viennent des packs **KayKit** de Kay Lousberg (www.kaylousberg.com), publiés sous licence
**Creative Commons Zero (CC0 1.0)** : domaine public, utilisables gratuitement dans des projets personnels, éducatifs et commerciaux
(chaîne monétisée comprise), sans obligation de citer l'auteur (on le fait quand même).

| Fichier | Pack d'origine | Source |
| --- | --- | --- |
| `meubles.glb` | KayKit : Furniture Bits 1.0 | https://github.com/KayKit-Game-Assets/KayKit-Furniture-Bits-1.0 |
| `cuisine.glb` | KayKit : Restaurant Bits 1.0 | https://github.com/KayKit-Game-Assets/KayKit-Restaurant-Bits-1.0 |
| `donjon.glb` | KayKit : Dungeon Remastered 1.0 | https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0 |

Licence : http://creativecommons.org/publicdomain/zero/1.0/

Les fichiers ont été regroupés (un `.glb` par pack, un nœud par modèle), mis à l'échelle des personnages (× 0,85) et compressés
avec `tools/models_pack.mjs`. Pour ajouter un pack : n'utiliser que des modèles **CC0** (ou une licence qui autorise l'usage commercial
sans condition), le packer avec `node tools/models_pack.mjs <dossier gltf> engine/models/<nom>.glb 0.85`, l'ajouter dans `PACKS`
de `engine/models.js`, compléter ce tableau et regénérer le catalogue (voir `CATALOGUE.md`).
