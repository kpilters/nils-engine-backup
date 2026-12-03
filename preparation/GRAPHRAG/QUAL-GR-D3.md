# QUAL-GR-D3 : qualification du banc graphe corrigé (GR-D3-COR)

03/12/2026. QUALYS, mission QUAL-GR-D3b, mandat ZEUS ; autorisation de Kris D-338 ; contexte D-319, D-329 à D-331, D-354. Travail local seulement : aucun accès à n8n, à une base, au réseau ni à un modèle ; aucun commit. Notation : [V] vérifié ici ; [D] déclaré par une pièce ; [NV] non vérifié.

Indépendance : elle est fonctionnelle seulement. J'utilise le même compte Windows et la même machine que DEVOS. Elle tient à mes scripts, à l'exécution directe du code des nœuds et à un oracle tiré du fichier figé QUALYS, pas à une isolation technique.

## 0. Verdict : **REFUSÉ** (tel quel, pour une exécution en ligne)

**Ce qui est conforme.** La traduction des 14 cas est conforme au contrat figé, et les quatre écarts de la passe précédente sont corrigés. Le candidat admet et refuse correctement les cas. Le relevé ne laisse sortir aucun texte. BC-14 est désormais vérifiable hors ligne.

**Motif du refus.** Le relevé ne permet pas de juger deux attendus figés (§3, É-1 et É-2) :
- l'un est commun à tous les cas qui rendent un contenu ;
- l'autre porte sur BC-04.

Un banc dont le verdict de cas ne peut pas être établi à partir de son relevé ne peut pas être déclaré conforme. Les deux écarts se corrigent dans le relevé, sans toucher aux cas ni aux attendus.

## 1. Version qualifiée et intégrité [V]

Les empreintes SHA-256 sont identiques au début et à la fin, et égales à celles du mandat :

| Objet | SHA-256 |
|---|---|
| `D3\cas_banc.json` | `0CDD0E38…C64FE` |
| `D3\releve_banc.js` | `FC3AC670…1ACAD` |
| `D3\candidat_banc_emplacement_modifier.json` | `1AE26B01…807C6` |
| `D3\tests\run_tests_d3.js` | `80C3FBEE…0E4F3` |
| `D3\NOTICE_D3.md` | `2D7EA1A8…DBD56` |
| `D3\comptage_options_sources.js` (lu, non exécuté) | `60187A30…E443A` |
| `D3\comptage_kris.txt` (Kris) | `9CFE82C9…39FE1` |
| `D3\comptage_options_resultat.json` (DEVOS) | `B15F8E09…9B488` |
| `C8\noeuds\lire_appel_cc1.js` | `275AD9E2…A6676` |
| `C8\noeuds\sortie_cc2.js` | `6444A4B2…75314` |
| Contrat : GR-Q2 figé (pièce réservée QUALYS, hors dépôt) | `5612BBCD…25932`, égal à `GR-Q1` §1 |

`git status --porcelain` est identique avant et après la suite livrée : aucune preuve suivie n'a été réécrite, et je n'ai rien eu à rétablir.

## 2. Cas et résultats

**Suite livrée** (DEVOS), rejouée : **34 réussis, 0 échec**, code de sortie 0.
`C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\preparation\GRAPHRAG\D3\tests\run_tests_d3.js`

**Mes cas indépendants : 58 réussis, 0 échec.** L'oracle est recopié du fichier figé. J'exécute directement le code de « Lire l'appel » et de « Sortie » de `C8…`, ainsi que celui des deux nœuds de code du candidat. Les CC-2 sont synthétiques, avec une sentinelle. Commande :
`C:\NILS\outils-externes\node-v22.22.3\node.exe "C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qualys_d3b\q_d3b_v2.js"` (`D39842B0…9112E`)

Une première version de mon script a donné 56 réussis et 2 échecs. La cause était dans mon filtre : un nom de champ constant du relevé (45 caractères) dépassait la borne que j'avais fixée à 40. J'ai corrigé mon script ; le candidat n'a pas été touché.

| Groupe | Cas | Résultat |
|---|---|---|
| Traduction contre le contrat figé : paramètres logiques, paramètres SQL produits par `C8…`, membre, `chaine[0] = banc` | TR-00 à TR-req (18) | conformes. Points vérifiés : BC-06 `[]` donne `{}` ; BC-07 `null` donne NULL avec une question posée ; un champ absent équivaut à nul ; BC-09, BC-10 et BC-11 sont refusés **pour le seul motif visé** ; BC-14 appelle la fonction absente et la garde « banc » de `C8…` est éprouvée |
| Candidat : admission, enveloppes égales à `cas_banc.json`, BC-10 refusé sans appel, 16 valeurs hostiles refusées, échec d'« Appels », plusieurs résultats, inactif sans credential, relevé identique à `releve_banc.js` | CA-01 à CA-08 | conformes |
| Suffisance du relevé : cas conforme synthétique jugé conforme à partir du seul relevé | RL, 13 cas (BC-10 exclu) | conformes |
| Mutations : chaque défaut doit faire basculer le jugement | MU, 15 cas (sources perdues, droit en chaîne, `url`, groupes, G-5, question répétée, rangs, panne étrangère à la simulation, texte en trace…) | toutes détectées |
| Aucun texte : CC-2 hostiles et cas conformes ; pureté | NT-01 à NT-04 | conformes |

## 3. Écarts

**É-1 (bloquant) : le contrôle commun du membre (C-d) n'est pas observable.** Le contrat exige que le membre lu en sortie ou en trace soit de la forme `banc-…`. Or :
- le relevé ne rend aucune classe de membre ;
- un champ de membre non `banc-` ajouté dans `trace` laisse le relevé **identique** ;
- dans `resultat`, seul le nom de la clé apparaît.

Ce contrôle s'applique à tous les cas qui rendent un contenu. Correction attendue : une classe fermée du membre (`banc`, `autre`, `absent`), cherchée dans toute la sortie et dans la trace, sans valeur rendue.

**É-2 (bloquant pour BC-04) : les clés des prescriptions ne sont pas observables.** L'attendu figé de BC-04 porte sur les clés des prescriptions, au regard de `GR-06` §1. Le relevé ne rend que les huit champs de cette liste qui sont remplis : une clé hors liste, y compris une clé porteuse de texte, laisse le relevé identique. Correction attendue : rendre les noms des clés des prescriptions, comme le relevé le fait déjà pour `resultat` et `sources`.

Constat lié, à arbitrer par ZEUS et ATHÉNA, sans modifier l'attendu : « Sortie » de `C8…`, accepté en D1, ajoute toujours des clés hors liste (`id`, `rang`, `variante_choisie`, `historique`, `materiel`, `niveau`, `liberte`, `source`). Si l'attendu est lu strictement, BC-04 serait non conforme. Toute lecture différente passe par un fichier figé neuf et daté, écrit avant toute sortie.

**É-3 (limite déclarée, acceptable).** Une suite de moins de 8 mots du graphe placée hors des conteneurs n'est pas détectée (vérifié : le relevé reste identique). C-c n'est donc prouvé qu'au seuil de 8 mots. Ce point est à publier avec le résultat.

**É-4 (dépendances, pas des défauts du lot) :**
- BC-14 n'est prouvé que si le message d'erreur réel de n8n nomme la fonction. Sinon la classe vaut `autre` et BC-14 n'est pas établi [NV].
- BC-10 n'est pas exécutable en ligne (accords écrits de QUALYS et de SECURITY, plus un candidat neuf). **QUALYS ne donne pas cet accord dans cette mission.**
- Aucun cas de réserve ne remplace BC-10. Tant que BC-10 n'est pas exécuté, le banc ne peut pas être « conforme sur BC-01 à BC-14 », et B-e reste non remplie.
- Les réserves des faits 1 et 5 sont admises pour le développement seulement (D-331). SECURITY tranche à l'avis du banc.

## 4. Comptage (D-338)

**Origine.** Le résultat a été exécuté par Kris et n'a pas été reproduit par moi. Le script n'a été ni lancé, ni rejoué, ni remplacé par un autre comptage.

**Ce que compte le script** (lu) : par question valide, les liens `departage` valides groupés par réponse, plus `reponses_sans_cause`. Ce sont des majorants : un appel filtré par causes en rend un sous-ensemble. Le script refuse de compter si les empreintes des deux sources diffèrent.

**Limites :**
- le fichier ne porte ni l'empreinte du script exécuté ni celle des sources ;
- l'égalité entre ces options et ce que compose `kg_consulter` n'a pas été vérifiée par moi ;
- la méthode est celle de DEVOS : seule l'exécution est indépendante.

**Contrôle de cohérence fait par moi** (`q_kris.js`, `61C52BAB…1F3938`). Le fichier est en UTF-8 avec BOM et ne contient que des codes et des comptes. Les totaux sont cohérents avec le détail : 34 questions, 81 options, 3 options de 8 mots ou plus, 2 questions concernées, aucune question à plus de 6 options (maximum 4), 28 libellés de 8 mots ou plus. Ils sont égaux aux comptes de DEVOS.
`C:\NILS\outils-externes\node-v22.22.3\node.exe "C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qualys_d3b\q_kris.js"`

**Ce que cela change (aucun attendu modifié) :**
- Les questions atteintes par le banc (questions d'entrée de BC-02 et BC-03, et toute question de putting pour BC-07) n'ont **aucune** option longue dans les sources. Une option longue relevée sur ces cas signalerait un écart de données ; ce n'est pas un attendu.
- Les options longues sont confinées au petit jeu (`PJ-06`, `PJ-11`). Seul le cas de réserve qui vise `PJ-11` les atteindrait. Le risque de l'option A reste hors du putting.
- Le compte « dans les six premières » ne peut pas différer du total sur ce graphe.
- 28 libellés sur 34 atteignent 8 mots, dont ceux des questions d'entrée de BC-02, BC-03 et GC-01. Le constat Q1 n° 1 (« libellé non repris » dans le `delta`) touchera donc la conversation, pas le banc.
- Le compte des options de la question d'entrée de BC-02 est compatible avec l'attendu figé, mais ne le prouve pas : le comptage ne dit pas combien d'options courtes sont sans cause.

## 5. Non exécuté

- n8n, base, SQL et nœud postgres de `C8…` ;
- nœud « Cas admis ? », qui n'est évalué que par n8n ;
- « Appels » : je ne l'ai éprouvé qu'à travers les tests A-01 à A-04 de DEVOS (copie hors dépôt non relue par moi) ;
- appelant, « Mesurer », `campagne.ps1`, `n8n_acces.ps1` (§4.3 et §4.4 de la notice, [D]) ;
- forme réelle de l'erreur n8n ;
- comptage sur les sources (exclu) ;
- BR-1 à BR-6, conversation.

## 6. Prochaine action proposée

1. DEVOS corrige É-1 et É-2 dans `releve_banc.js` et dans sa copie au candidat, sans toucher aux cas.
2. QUALYS requalifie l'ensemble du lot.
3. ZEUS et ATHÉNA arbitrent la lecture des clés de prescription par un fichier figé neuf, si nécessaire.
4. SECURITY rend l'avis du banc (faits 1 et 5, BC-10, BC-14).
