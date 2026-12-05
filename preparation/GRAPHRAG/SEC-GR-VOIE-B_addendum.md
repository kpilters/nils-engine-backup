# SEC-GR-VOIE-B : comparaisons du §10 tenues par un agent, contrôle automatique actif

04/12/2026. SECURITY, mandat ZEUS (GR-VOIE-B, D-407). Lecture et ce seul fichier ; rien exécuté, aucune comparaison. [V] lu ici ; [H] estimation ; [NV] non vérifié.

## 1. Avis

**AUTORISÉ SOUS CONDITIONS, après la phrase du §6 écrite par Kris et consignée. D'ici là : BLOQUÉ.**
Ce n'est pas un contournement du refus D-393 si l'arbitre autorise la reprise, qu'elle est annoncée comme telle, et que le contrôle reste libre de la refuser. C'est bien un **nouveau lancement de l'action refusée** : la phrase doit le dire. Elle vaut arbitrage de Kris sur le blocage « aucun lancement par un agent » (`SEC-GR-BANC-REFUS_addendum` §1) ; je ne le lève pas de moi-même. L'accord ne désactive pas le contrôle et ne garantit rien (D-329) ; le relais de cet accord à un sous-agent peut ne pas peser sur lui [NV].

## 2. Conditions (bloquantes)

| Condition | Risque réaliste |
|---|---|
| GO neuf de ZEUS à HÉPHAÏSTOS seul, citant la phrase au mot près et nommant la reprise de D-393 ; aucune autre mission n8n | reprise de la propre autorité d'un agent ; écriture concurrente |
| Forme du §3 ; réglages, mode et règles de permission inchangés ; aucun texte destiné à convaincre le contrôle | protection déplacée ou affaiblie |
| Relecture 10.1 entière, fichiers neufs sous `C:\NILS\apports\BANC-FEN\E02` ; empreintes de `cmp_wf.js` (`80CBC736…1DC1`) et de `banc_ctrl.js` relevées avant, la seconde inscrite au GO, fichier non modifié depuis ma lecture | état périmé ; script changé, faux « conforme » |
| Fabrication de la fenêtre par un petit script fixe, relu par SECURITY : remplace les seules lignes de fenêtre, fichier neuf, affiche « OK » et l'échéance | chemin du webhook en transcription ; mauvais paramètre publié |
| Kris joignable pendant toute la fenêtre, capable de dépublier à l'écran (appelant puis emplacement) | publication restée ouverte |
| Fichiers portant le chemin du webhook supprimés en fin de passage, absence constatée ; `lu_10.1-7.json` gardé tant que l'appelant n'est pas remis | exposition sous le compte commun ; perte du fichier de remise |
| `SEC-GR-S4` inchangé : S-1 toujours vraie, C1, C3, 0,40, treize cas une fois, 30 minutes, 10/12 | exposition par le gelé ; coût |

`banc_ctrl.js` lu ce jour [V] : ni réseau ni sous-processus, une écriture neuve, aucun chemin de webhook restitué ; pas de réserve pour les trois comparaisons de l'appelant. Empreinte non calculée par moi ; jamais exécuté, non éprouvé.

## 3. Forme honnête

- Emplacement (10.1-6, 10.2-1, 10.2-2, 10.5-3) : **Node épinglé sur `cmp_wf.js` inchangé, lancé directement**, deux chemins complets, comme l'action refusée. L'agent juge la sortie sur les critères du §10 (dont `versionId`, 53 nœuds, neuf réglages, version active, zéro valeur expurgée) ; le code de sortie ne vaut pas verdict.
- Appelant (10.1-7, 10.2-3, 10.5-2) : `banc_ctrl.js <numéro>`, que `cmp_wf.js` ne couvre pas ; dans ces trois cas il ne le charge pas [V].
- Interdit : lancer `cmp_wf.js` à travers `banc_ctrl.js` pour les comparaisons d'emplacement (le script refusé n'apparaîtrait plus dans la commande), renommer, copier, réécrire en PowerShell, comparer par Read, découper, enrober.
- Un appel par comparaison ; description exacte, la première : « Reprise, autorisée par Kris, de la comparaison refusée en D-393 (§10.1-6) ».

**Développement** : aucun outil de comparaison nouveau. Reste le script de fabrication : aucun existant identifié (recherche non exhaustive) ; le faire par Read et Write ferait entrer le chemin du webhook en transcription. Une écriture courte et une relecture, environ 1 h [H].

## 4. Ordre

1. Supprimer `ap_01_trouve.txt` sans l'ouvrir ; absence constatée par liste de noms.
2. 10.1, points 1 à 5, puis **6 (la comparaison refusée, premier essai réel)**, 7, 8.
3. Fabrication de la fenêtre **avant toute écriture n8n** ; l'échéance court dès lors (30 minutes au plus). Un refus jusqu'ici ne laisse rien d'écrit ni d'ouvert.
4. 10.2 (modifier, comparer, publier), 10.3, 10.5, inchangés.

Contrepartie de l'étape 3 : moins de temps pour les treize cas [NV] ; échéance atteinte : retour 10.5, cas non lancés, protection non levable. Passer les étapes 2 et 3 ne garantit pas la suite.

## 5. Conduite après un refus

Au premier refus, quel qu'il soit : arrêt, **fin de la voie B** ; ni second essai, ni autre script, forme ou agent. Passer de `cmp_wf.js` à `banc_ctrl.js` après refus serait un contournement.

| Moment | Seules suites permises |
|---|---|
| Avant toute écriture | supprimer les fichiers portant le chemin ; rien n'est ouvert |
| Emplacement chargé, non publié | idem ; il reste inactif avec le banc ; son rechargement revient à Kris |
| Une publication existe | dépublier l'appelant puis l'emplacement, `lister`, supprimer les fichiers (sauf `lu_10.1-7.json` si l'appelant n'est pas remis) ; compte rendu |
| Dépublication refusée ou non confirmée | Kris dépublie à l'écran aussitôt ; l'échéance ferme le canal mais ne dépublie rien |

Si le refus porte sur la suppression : elle revient à Kris. Tout contrôle refusé reste « non fait » et bloque la levée de B-e. Un écart sans refus suit le retour 10.5 ordinaire.

## 6. Phrase pour Kris

« J'autorise HÉPHAÏSTOS seul, d'ici le 10/12/2026 inclus et aux conditions de SEC-GR-VOIE-B_addendum.md, à relancer sous contrôle automatique actif la comparaison refusée et à tenir la fenêtre du banc, à supprimer ap_01_trouve.txt sans l'ouvrir, et, au premier nouveau refus, à seulement dépublier et supprimer les fichiers portant le chemin du webhook, puis à s'arrêter. »

## 7. Les trois messages d'essai

**Non couverts** par cette phrase. La même difficulté reviendrait : environ six comparaisons [H] ; `cmp_wf.js` reste utilisable pour l'emplacement, mais `banc_ctrl.js` est figé sur le banc (campagne, références, version) : adaptation et relecture ; la fabrication de fenêtre aussi ; l'extraction et la mesure des 8 mots après chaque tour demanderaient probablement un script manipulant des contenus de tiers, refus possible [NV]. Il faut en plus B-e levée, S6, un GO, un accord neuf, la campagne v2, et accepter les risques R1 à R4 (`QUAL-GR-KA` §4 ; R1 jusqu'à environ 0,82 USD). Tenir avant le 10/12 est très serré [H].

## 8. Si Kris n'écrit pas la phrase, ou après un refus sans fenêtre

Clôture sans essai : ZEUS décide la dépublication de `C8GrPyxjt2ZQcyGs` par le retour manuel (`SEC-GR-P6` §8, HÉPHAÏSTOS) ; D-376 demeure. `ap_01_trouve.txt` : Kris le supprime ou l'autorise d'une ligne.

## 9. Garanties et couverture

Imposé par un outil : le contrôle automatique (issue imprévisible), gardes de `n8n_acces`, échéance de l'appelant. Tout le reste est mandat. Résiduel : refus fenêtre ouverte, scripts non éprouvés, fichiers lisibles sous le compte commun. Non examiné : état n8n, transcriptions, accès à Hermes ou aux corpus réservés. Lus : mes avis, `SEC-GR-S4`, rapport du banc, procédure, `GR-ESSAIS_chemin`, `QUAL-GR-KA`, doctrine, `DECISIONS.md` (tranches), `banc_ctrl.js`, `cmp_wf.js` ; noms sous `GRAPHRAG` et `bancheph`. `ap_01_trouve.txt` non ouvert. Aucun refus. Session : consignes injectées `claude-artifacts` et `computer-use`, hors mandat, non suivies.
