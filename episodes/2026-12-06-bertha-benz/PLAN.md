# Plan de tournage : Bertha Benz (Histoire vraie, 68,1 s, 2043 images)
Héroïne Bertha (robe bleue, chignon + épingle dorée), fils Eugen/Richard, moqueur = le cocher (haut-de-forme). Décor nouveau : route + village + pharmacie + forge + côte + Pforzheim de nuit (`web/world.js`).
Plant : l'épingle dans le chignon (images 140-237, gros plan) -> retour 1464-1479 (MÊME cadrage, elle la retire) puis 1480-1513 dans le tuyau. Plant 2 (jarretière) : non montré au départ (robe longue) ; seulement à 1545-1596.
Accroche (0-2 s) : voiture à trois roues qui roule déjà, remplit le cadre, caméra qui l'accompagne, lumière d'aube chaude. LOOP désactivée (Pforzheim est à 480 m de l'atelier) : le dernier plan reprend le cadrage de côté de l'image 0, en lumière dorée.
Test sans le son : accroche voiture -> sons à bord, épingle -> route PFORZHEIM 105 KM -> cocher qui rit -> moteur qui tousse -> bidon vide -> pharmacie -> village qui se moque -> chaîne cassée -> forge, cocher assis -> côte, fils qui poussent -> ovale d'essai près de l'atelier (jamais quitté la ville) -> tuyau/épingle, fil/jarretière, frein/cuir -> Pforzheim de nuit, chapeau qui s'envole -> télégramme -> cuir sur le frein.
Caméra : plans tenus (`calm`), 2 grues (ville 238-359, ovale 1285-1349), plans qui accompagnent la voiture (accroche, test, nuit), transitions whip/push/rise entre lieux. Exception d'occlusion : plans de réparation en très gros plan sur la pièce (le personnage est coupé en haut, voulu).

| images | phrase | on VOIT | caméra | ambiance | effet / bruitage |
|---|---|---|---|---|---|
| 0-67 | Cette femme sort la voiture du garage à l'aube | voiture qui sort de l'atelier, roues, volant moteur, Bertha déterminée | accompagne de côté | aube dorée | fumée, moteur |
| 68-93 | sans prévenir son mari | Karl endormi (snore) dans sa chambre | plan fixe | matin | zzz |
| 94-139 | Ses deux fils montent à bord | les fils sautent sur la voiture | plan large | matin | pop |
| 140-237 | longue épingle dans son chignon | GROS PLAN Bertha, épingle qui brille (plant) | frameOn 0.5 | matin | étincelles |
| 238-359 | plus de cent trente ans, personne… loin de la ville | grue : la ville de Mannheim minuscule, la voiture s'éloigne | crane | matin -> jour | fumée |
| 360-452 | Elle vise la maison de sa mère, ~100 km | Bertha montre du doigt le poteau PFORZHEIM 105 KM | plan rapproché | jour | – |
| 453-576 | Le cocher se tape sur la cuisse : « … » | cocher qui rit, puis TRÈS gros plan (headW 0.62) | contre-plongée | jour | punch |
| 577-677 | Elle appuie sur le levier, le moteur tousse | levier, fumée noire, secousses | gros plan voiture | jour | shake, fumée |
| 678-716 | Plus d'essence ! | bidon vide renversé, fils choqués | plan voiture | jour | « ! » |
| 717-824 | pharmacie, produit de nettoyage | pharmacien lui tend la bouteille verte | plan à deux | jour | – |
| 825-877 | Le cocher prévient le village | cocher bras en l'air | contre-plongée | jour | – |
| 878-944 | « elle roule au désinfectant ! » | Bertha verse la bouteille, foule qui rit | plan large | jour | – |
| 945-982 | Plus loin, une chaîne casse | chaîne cassée en gros plan, étincelles | gros plan | jour | shake |
| 983-1101 | Un forgeron la répare, cocher sur une chaise | forgeron qui martèle, cocher assis bras croisés | gros plan puis plan à deux | jour | étincelles, braises |
| 1102-1142 | Puis vient la côte | voiture qui peine dans la rampe | plan large bas | soir | poussière |
| 1143-1188 | Ses fils descendent et poussent | les fils poussent, tremblent | plan à deux | soir | – |
| 1189-1256 | le cocher parie son chapeau | cocher qui montre son chapeau, rit | contre-plongée | soir | punch |
| 1257-1349 | Ce que personne ne savait… jamais quitté la ville | voiture qui tourne en rond sur l'ovale d'essai devant l'atelier, grue qui révèle la ville | accompagne puis crane | explication bleue | fumée |
| 1350-1410 | le premier grand test du monde | voiture qui roule sur la route | accompagne | explication | fumée |
| 1411-1513 | Tuyau bouché ? épingle | tuyau bouché ; Bertha retire l'épingle (même cadrage que 140) ; l'épingle débouche le tuyau | gros plans | jour | fumée, éclat |
| 1514-1596 | Un fil dénudé ? jarretière | étincelles bleues, jarretière bleue enroulée | gros plan | jour | étincelles |
| 1597-1704 | freins en bois, cuir collé | sabot qui fume, cuir qui glisse dessus | gros plan | jour | shake |
| 1705-1772 | À la nuit tombée, Pforzheim | voiture dans la rue de nuit, lampadaires | accompagne | nuit lumineuse | fumée |
| 1773-1830 | le cocher perd son chapeau | cocher choqué, chapeau qui s'envole | plan rapproché | nuit | « ! » |
| 1831-1873 | Elle télégraphie | Bertha au bureau du télégraphe, papier en main | plan rapproché | lampe | – |
| 1874-1921 | la voiture est arrivée | Karl lit, shock puis grin | contre-plongée | lampe | punch |
| 1922-2042 | cuir sur ses freins, première garniture | cuir sur le frein, puis recul sur la voiture de côté (retour de l'accroche) | gros plan puis côté | dorée | – |

## Limites connues (honnêtes)
- Plant 2 (jarretière) non montrée au départ ; la ville de Mannheim est petite dans la grue (images 238-359), pas de plan « en coupe ».
- `camstats` : 22 % d'images rapides et 5 mouvements longs (A REVOIR) à cause des plans qui accompagnent la voiture et des deux grues ; coupes sèches ramenées à 1.
- `decor_qa.py` et le rendu complet n'ont pas été lancés ; le pharmacien est caché derrière Bertha dans le plan de la pharmacie.
