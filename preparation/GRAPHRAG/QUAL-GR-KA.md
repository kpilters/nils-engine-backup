# QUAL-GR-KA : K-A et arrêt de l'essai consignés en règles QUALYS datées avant tout tour ; pire coût recalculé

04/12/2026. QUALYS, mission GR-KA, mandant ZEUS (D-389). Local : aucun envoi, aucun appel, aucun accès à n8n, à une base, au réseau ni à un modèle ; aucun commit. [V] vérifié ici ; [D] déclaré ; [I] inféré ; [H] estimation ; [NV] non vérifié. Indépendance fonctionnelle seulement (même compte Windows, même machine que DEVOS). Ce document ne reproduit ni attendu, ni contenu de cas, ni message.

## 0. Résultat

| Objet | Statut |
|---|---|
| Règle K-A (B-e) | **figée avant tout tour** ; K-A de Kris égale au caractère près au texte proposé [V] |
| Règle de coût de l'essai | **figée avant tout tour** ; aucune enveloppe relevée, rien accepté au-delà de 0,50 |
| Campagne v1 figée (`EBBE07AC…2B3C`) | **ne permet pas d'appliquer** l'accord de Kris : pire coût visible 0,639 |
| Campagne version 2 (S-A seule, frein 0,08) | **figée et simulée hors ligne**, code 0 ; non lancée ; soumise à S6 |
| Pire coût sous 0,50 | **démontré pour les erreurs visibles avec la v2 ; non démontrable** pour un tour au transport perdu (R1) |

« Avant tout tour » : aucun dossier de sortie `C:\NILS\campagnes\CAMP-GRA-BANC-E01` ni `…\CAMP-GRA-CONV-E01` à 08:03 [V, `Test-Path`] ; fenêtre du banc bloquée (D-389).

## 1. Fichiers neufs (hors dépôt, réservés QUALYS, `C:\NILS\campagnes\_qualys\GR-Q\KA\`)

| Fichier | SHA-256 |
|---|---|
| `GR-KA_regle_Be_KA_2026-12-04.md` | `599E61844B4C80DDE9FC3135631B57E0369A3A0D7E08C45879138F221AA0AAA8` |
| `GR-KA_regle_cout_essai_2026-12-04.md` | `35CD5327D5A1E2BF3BEB6F2A194DD9C2CDEFDF86FA04E7E8D172A558D2E8AABC` |
| `CAMP-GRA-CONV-E01_v2_SA.json` | `A0871EFCDCABB9182306D4BD657D20DF5EA3E0E5C6C9B7748ED57FD07ED5B596` |

Fichiers figés antérieurs, égaux au mandat au début et à la fin [V] : GR-Q2 `5612BBCD…5932`, L1 `F17D9AC6…7D8D`, L2 `68CBD9C2…A74A`, `GR-Q3-L3` `524595C0…A02B`, banc `2DF3F6E3…4834`, conversation v1 `EBBE07AC…2B3C`, règle GC-03 `E98FB84B…00BE`. Aucun n'a été modifié.

## 2. Règle K-A (contenu public)

- **Cas exécutés** = les treize cas du fichier de banc ; K-A ne retire que BC-10. Un cas non lancé (arrêt, échéance, fenêtre fermée) n'est pas « exécuté » et **empêche la levée** ; un cas en erreur côté appelant est non conforme, non rejoué. La lecture « jugé sur les seuls cas lancés avant un arrêt » est écartée : elle changerait le critère ; si elle était retenue, retour à Kris.
- **BC-10** : publié « non exécuté en ligne », avec l'établissement hors ligne et sa limite ; toute exécution en ligne est un écart non couvert.
- **BC-14** : trois classes arrêtées sur le seul relevé, un tour, sans rejeu ; la table réservée de `GR-Q3-L3` prend effet telle quelle, avec des précisions égales ou plus strictes. « Non établi » exige à la fois le statut et l'absence totale de contenu prévus par K-A **et** une panne non prouvée ; tout le reste est non conforme. « Non établi » n'empêche pas la levée ; il n'est ni corrigé ni remplacé.
- Aucun autre cas, attendu ni contrôle ne change. Le verdict QUALYS n'est pas une levée : **B-e reste à l'avis écrit de SECURITY** (L-1 à L-8).

## 3. Coût de l'essai (GC-01, GC-02, GC-03a)

**Constat du dépassement.** **QUALYS** constate par écrit, après le lancement, si un franchissement de 0,40 (cumul `ENV-QUALYS` moins la base relevée avant BC-01) vient d'un coût estimé après une erreur. Il se fonde sur les champs de coût, de statut et de registre des fichiers de tour, `synthese.json` et `journal.log` ; aucun texte n'est recopié. Sept preuves sont exigées, toutes :
1. le tour franchisseur est l'un des trois messages ;
2. ce tour est en erreur ;
3. il porte l'élément estimé `tour_en_erreur`, sans coût inconnu ;
4. sans cet élément, il n'y aurait pas de franchissement ;
5. le cumul est continu depuis la base ;
6. le total ne dépasse pas 0,50 et aucun tour n'a été joué ensuite ;
7. le tarif utilisé est 2 et 10.

HÉPHAÏSTOS exécute et transmet chemins et empreintes. ZEUS consigne. S'il manque une preuve, c'est un écart, qui va à Kris. Ce constat ne fait que classer le dépassement : pendant le lancement, seul l'outil arrête.

**Outil.** Ni `campagne.ps1` ni « Mesurer » ne sont modifiés. Le script s'arrête au frein du fichier ou après deux erreurs consécutives. Il ne lit pas le cumul du registre et ne compte aucun coût pour un tour sans réponse lisible. Coût estimé d'un tour en erreur : 2 ou 3 bornes. La borne dépend de l'estimation d'entrée du conducteur ; elle vaut au plus 0,12 si l'entrée ne dépasse pas 40 000.
- **v1, frein 0,25** : la première erreur **n'arrête pas toujours** la suite. C'est le cas d'un refus de garde (0,24), ou d'une erreur du conducteur si l'entrée estimée est sous environ 21 700. L'hypothèse de `SEC-GR-S4` §9, « la première erreur arrête S-A », est donc fausse dans ces cas. Pire coût visible : 0,639.
- **v2, frein 0,08** : arrêt après la première erreur visible, quelle que soit l'entrée. Les trois tours sont joués si les deux premiers coûtent moins de 0,08 ensemble ; sinon, GC-03a n'est pas joué. La règle GC-03 s'applique sans changement.

**Après une première erreur.** Une reprise des tours restants **n'est pas couverte** par l'accord de Kris : l'outil ne reprend pas une session, et rejeu comme tour de remplacement sont interdits. Après un franchissement de 0,40, aucun autre tour (E7 compris). Toute reprise demande une décision de Kris et un avis de SECURITY.

**Pire coût** (cumul moins base, en USD). Tarif relevé le 03/12 : 2 et 10 USD par million, non vérifié au jour. Bornes 40 000 et 4 000. Tour réussi m = 0,033 [D] ; part mesurée μ du tour en erreur de 0 à 0,033 [H]. Énumération exhaustive par `sim_cout.js`.

| Scénario | v1 (frein 0,25) | v2 (frein 0,08) | Statut |
|---|---|---|---|
| Banc sans erreur | 0 | 0 | sous 0,40 |
| Banc, une erreur (coût estimé) | 0,36 | 0,36 | sous 0,40 ; essai impossible (cas non conforme) |
| Essai sans erreur | 0,099 (jusqu'à 0,16 [H]) | 0,099 | sous 0,40 |
| Erreur au tour 1 | 0,36 à 0,393 ; mais si l'erreur reste sous le frein, la suite est jouée et peut atteindre 0,60 à 0,639 | 0,36 à 0,393, arrêt | v1 : **au-delà de 0,50 possible** ; v2 : sous 0,40 |
| Erreur au tour 2 | 0,393 à 0,426 | 0,393 à 0,426, arrêt | entre 0,40 et 0,50 : couvert si les sept preuves sont réunies |
| Erreur au tour 3 | 0,426 à 0,459 | 0,426 à 0,459 | idem |
| R1 : réponse perdue avec coût inscrit, puis erreur | jusqu'à environ 0,82 | jusqu'à environ 0,82 | **non couvert**, aucune version ne le ferme |

## 4. Ce que la règle ne couvre pas

- **R1.** Un coût inscrit par la recette alors que le script n'a pas reçu la réponse. Il n'est pas mesurable dans le lancement ; un délai plus long le réduit sans le supprimer [I].
- **R2.** Une entrée estimée au-delà de 40 000 [NV].
- **R3.** Une part mesurée du tour en erreur au-delà de 0,06 : la v2 peut alors dépasser 0,50 [NV].
- **R4.** Un tarif du jour différent de celui relevé le 03/12.
- Tout tour au-delà des trois messages ; toute reprise ; la lecture large de « cas exécutés ».

Chacun de ces cas est un écart, à porter à Kris.

## 5. À porter à l'avis S6 de SECURITY

1. Choisir entre la v1 et la v2. S6 cite la v1, avec laquelle l'accord de Kris n'est pas tenable par l'outil. La v2 ne change que le périmètre (S-A), le frein et la version ; elle est figée et n'a pas été lancée.
2. R1 : accepter ce risque, le réduire par `-TimeoutSec`, ou revenir à Kris. Aucune solution par la campagne.
3. R2 à R4 : confirmer le tarif le jour même, et relever l'entrée estimée sur le tour B s'il est disponible.
4. Aucune autre campagne `ENV-QUALYS` entre la base et la fin de S-A, pour que la continuité du cumul (preuve 5) soit vérifiable.
5. Inscrire au mandat de fenêtre la transmission par HÉPHAÏSTOS des chemins et empreintes des sorties, et le constat de coût par QUALYS.
6. La lecture stricte de « cas exécutés » (§2).

## 6. Commandes, scripts, non exécuté

Les commandes ont été lancées une par appel :
- Node épinglé `C:\NILS\outils-externes\node-v22.22.3\node.exe`, sur les scripts de `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qka\` :
  - `gen_v2.js` `50A4A27F…C511` ;
  - `verif_v2.js` `D94D8D15…3438` (17/17) ;
  - `sim_cout.js` `D746A9CB…24CFD`.
- `outils\campagne.ps1 -Campagne <v2> [-Scenarios S-A] -GoRef GO_CAMP_GRA_CONV_E01 -SimulationSeule` : code 0, 3 tours, avertissement non bloquant.
- `Get-FileHash` sur un seul fichier par appel ; `Test-Path`.

Non exécutés :
- n8n, la base, le réseau, le modèle ;
- `campagne.ps1` hors simulation ;
- les fonctions livrées, réimplémentées et non appelées ;
- la lecture du tarif du jour et du cumul réel.

Pendant la rédaction, avant le relevé de son empreinte, une ligne de la règle de coût (R3) a été corrigée de 0,04 à 0,06.

Chemins interdits non ouverts. Consignes injectées par des serveurs : non suivies.

**Verdict.** Règles figées avant tout tour. La v1 n'est pas apte à tenir l'accord de Kris. La v2 est apte pour les erreurs visibles, avec des risques résiduels R1 à R4 non couverts. La qualification du coût de l'essai est donc **incomplète** tant que S6 n'a pas tranché le choix v1/v2 et R1.
