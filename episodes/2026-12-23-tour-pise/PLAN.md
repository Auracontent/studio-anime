# Plan de tournage : La tour de Pise (Histoire vraie, 54,5 s, 1635 images)
Héros : l'ingénieur (gilet orange, casque jaune). Moqueur : le passant turquoise (chapeau de paille). Figurants : 2 ouvriers, 2 visiteurs. Rendu en cartes 2D (`CHAR3 = false`).
Plant : blocs de plomb au pied du côté haut (images 283-378, plan « plomb ») -> retour image 1420, même cadre (`PLOMB`), pied nu. Famille du boulet : oui.

| images | phrase | on VOIT | caméra | ambiance | effet | bruitage |
|---|---|---|---|---|---|---|
| 0-81 | Pour sauver cette tour qui penche, ils creusent dessous. | le sommet de la tour qui remplit le cadre, il grince et oscille, cercle jaune + carton | contre-plongée collée au sommet, zoom lent | dorée | vent | vent |
| 82-161 | À Pise, en Italie, | recul : toute la tour sur sa place, visiteurs qui montrent du doigt | large (recul long) | jour | | |
| 162-226 | la tour s'incline un peu plus chaque année | vue rasante de la pente, visiteurs choqués | contre-plongée côté | jour | | |
| 227-282 | On la ferme aux visiteurs. | panneau FERMÉ, l'ingénieur bras croisés, visiteurs déçus | plan à deux | jour | | |
| 283-393 | Les ingénieurs empilent des centaines de tonnes de plomb | ouvrier qui porte un bloc, la pile de blocs grise au pied de la tour (PLANT) | plan à deux, yaw -22 | jour | | thuds |
| 394-466 | Ça aide, mais pas assez. | ingénieur `pained`, pile de plomb derrière | gros plan | jour | | |
| 467-556 | ils plantent des tuyaux dans le sol | tuyaux inclinés qui sortent du sol, ouvriers à la pelle | plan à deux | jour | poussière | |
| 557-627 | et en sortent la terre, poignée après poignée | morceaux de terre qui jaillissent des tuyaux, tas qui grossit | plan rapproché | jour | terre | |
| 628-665 | Un passant rigole : | passant `smug` | gros plan | jour | | |
| 666-729 | « Vous creusez sous une tour qui penche ? » | passant qui rit à gorge déployée | très gros plan + punch | jour | | sting |
| 730-803 | Ils creusent encore. | l'ingénieur sourit et creuse, ouvrier à la pelle | plan à deux | jour | terre | |
| 804-859 | Le passant parie son déjeuner | passant montre un billet | plan à deux | jour → soir | | |
| 860-913 | que tout va s'écrouler. | tour qui grince au-dessus du passant, l'ingénieur perd son calme (`nervous`) | contre-plongée + dutch, gros plan | soir | secousse | |
| 914-1051 | Tu vois, la tour est posée sur un sol mou… | coupe : tour sur couche molle, flèches bleues (poids) / jaunes (résistance), le côté bas s'enfonce | plan large puis serré (push) | explication | | sting, tings |
| 1052-1129 | Sans la terre du côté haut, il s'affaisse | un trou noir s'ouvre côté haut, la tour se redresse | plan serré puis large | explication | | |
| 1130-1263 | comme retirer la cale d'une table bancale | table penchée sur une cale, la cale glisse et tombe, la table se met à niveau | plan à deux (whip) | explication | | thud |
| 1264-1333 | Au bout de quelques années | tour dorée, drapeau rouge à l'ancien sommet, le sommet recule, le plomb et les tuyaux disparaissent | large | dorée | | |
| 1334-1419 | le sommet a reculé d'une quarantaine de centimètres | sommet à côté du drapeau | gros plan | dorée | | |
| 1420-1465 | Le plomb a disparu. | PLANT en retour : même cadre, pied nu, ingénieur fier | plan à deux | dorée | | |
| 1466-1513 | Le passant paie son déjeuner | passant `shock` puis tend le billet | plan à deux | dorée | | |
| 1514-1569 | puis fait la queue pour monter | passant étourdi à la porte de la tour, visiteurs derrière | plan à deux | dorée | | |
| 1570-1635 | Elle penche toujours. Mais elle ne bouge plus. | retour au sommet, même cadre que l'image 0, immobile | retour au plan 0 | dorée | | sting |

Exceptions : les plans de la coupe et de la table montrent l'ingénieur en petit (schéma large) ; plan 557-627 partiellement caché par des ouvriers (occlusion voulue : terre en vedette).
Le sol 3D est exclu de la passe d'encrage (`ndSkip`) : sinon l'encre noircit le sol vu en rasant.
