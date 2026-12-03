# QUAL-HYB-APPEL : qualification hors ligne du moyen d'appel de banc S1 (HYB-APPEL, lot P2)

- Date : 2026-12-03. QUALYS, mission HYB-APPEL-P2, mandat ZEUS. GO ENGINE/JEV étape 0, 0 USD, local et hors ligne (D-315, D-323, D-333, D-334).
- Objet : `banc_s1` livré par DEVOS au commit 5359222, dans l'arbre `C:\NILS\nils-engine\.worktrees\v2-releve` (appelé A). Contrat : `preparation\HYBRIDE\HYB-APPEL_contrat.md` v1.
- Indépendance : **fonctionnelle seulement**. QUALYS tourne sur le même compte Windows que DEVOS. La séparation tient aux outils, à la méthode et aux règles d'accès ; il n'y a aucune isolation technique.
- Marques : [V] vérifié par QUALYS dans cette mission ; [D] déclaré par une pièce ; [I] inféré ou inconnu.
- Aucun refus d'outil, aucun refus du contrôle automatique. Aucun appel à n8n, à une base ou à un modèle. Aucun commit.

## 0. Verdict

| Périmètre | Verdict |
|---|---|
| Banc S1, hors ligne : BA-1, BA-2, BA-3, BA-4, BA-6 ; BA-5 pour la part QUALYS | **ACCEPTÉ** |
| BA-5, contrôle SECURITY (lot P3) ; BA-7 et BA-8 (distant, lot P4) | **non exécutés ici** ; hors du périmètre P2, ils restent dus |

Motifs : tous les critères hors ligne passent mes épreuves, écrites avec mes propres cas et oracles et avec mon propre exécuteur de nœuds. Les **47 mutations** que j'ai écrites sont **toutes détectées**. La suite livrée, rejouée par moi, redonne les comptes déclarés. Les empreintes sont identiques au début et à la fin (§1). Ce verdict ne vaut **ni import, ni publication, ni constat** : les conditions (a), (b) et (c) du contrat §1 restent inconnues.

## 1. Version testée et intégrité [V]

Un appel `Get-FileHash` par fichier, au début puis à la fin. Les deux relevés sont identiques.

| Fichier | SHA-256 |
|---|---|
| A `preparation\HYBRIDE\banc_s1\src\garde_banc_s1.js` | `80bc9b7f7b3ca1f8b84c68ae4074d2d86e2872b46df45850ebb18c6bcdd6364f` |
| … `src\operateur_banc_s1.js` | `d36aa8c61584938054c42b374696791b72d77140ac60a6b31bc6e045c5ceae5e` |
| … `build\assembler_banc.js` | `ce983c3ac3139196b4bf773f83917bf58b74b12fa8ae2e97ed6de65f2f3b7d33` |
| … `gabarit\workflow_banc_s1.gabarit.json` | `236729b4ab1a1467eb9b632f5dff8f98407d1854c2fba4860eea5caa1f04dbde` |
| … `forme_appel.json` | `43546c51ee4428c95b89ac5713bbfc81f4ab7b2bbbb3ad4655df100d8d0133af` |
| … `LISEZMOI_BANC_S1.md` | `adaf9a0346e4291b663fa14139a42f9d3f9b0707987c7da0ce5987996dc66bbb` |
| … `tests\tests_banc_s1.js` | `0b0927dd37579947b6611db23517144d3b83cd3eed3d7a92dba202cba8915b7c` |
| A `engine\conducteur\V04_2R_S1\candidat\workflow_conducteur_v0_4_2r_cand.json` | `7e546dcd5e277070dc9474e5eb8f9157cb83692945814b9551ebd9ccee7bdfd9` |
| … `mesure\entree_cas.js` | `ed41b6f175e694ae068e019798d8427cf5eec01732445ee1fb8217d70e61776c` |
| … `mesure\sortie_s1.js` | `5dd1bf6fa9af6afa29c1c188e2a2f0245ddce0a1a915a28a0d660f5d953924ea` |
| … `tests\harnais_multitours.js` | `5c5cbf20da24e927a01c338a34e1d07cebfd0b8b70330dcb7aca16910a8259c8` |
| `preparation\K2\campagnes\workflow_appelant_campagne.json` (non modifié) | `132ea86652c3b80f31d66c76fd55e7760ae3c9a2c4cb1ae022ec95fe186e768d` |
| `preparation\HYBRIDE\HYB-APPEL_contrat.md` | `83721060bab14f116d286fd7fef998754a93410b12dfcd5c6bb126e920f30ce3` |
| `preparation\HYBRIDE\QUAL-J_regles_v3.md` (révision 3) | `f619c426a5fc3f9abc38e73de8d2ba0d707c03ab400cef6389ab555dd9015657` |
| `preparation\HYBRIDE\QUAL-J_cas.json` | `024cd458…56d0`, conforme à `QUAL-J_cas.md` §1 |
| `C:\NILS\campagnes\_qualys\HYB-J\QUAL-J_attendus.json` | `b81160ba…fb3a`, conforme ; **non ouvert** |
| `preparation\HYBRIDE\QUAL-J_cas.md` | `4791c592a901f3eee6d48fb8dd157bdd472f86406c9d06897beadb0cda15f8e4` |
| Workflow assemblé, avant renseignement des emplacements | `3a6c077d116b2ec2d7e824157d837b9741aff25327b5457713bb98d042c3a137`, égal à la valeur déclarée |

## 2. Commandes et résultats

Node `C:\NILS\outils-externes\node-v22.22.3\node.exe`. Un programme par commande, chemins complets, sans changer de dossier.

| Commande | Résultat QUALYS | Déclaré |
|---|---|---|
| `node <A>\preparation\HYBRIDE\banc_s1\tests\tests_banc_s1.js` | 18/18, 75 refus, 25 codes, 0 appel | 18/18 |
| `node <A>\preparation\HYBRIDE\banc_s1\build\assembler_banc.js empreinte` | `3a6c077d…a137` | idem |
| `node <SP>\qualys_p2\qualif_banc_p2.js <A>\preparation\HYBRIDE\banc_s1 <A>\engine\conducteur\V04_2R_S1` | témoin sans échec ; **mutations 47/47** ; code 0 | — |
| `node C:\NILS\campagnes\_qualys\HYB-J\HYB-APPEL-P2\convertir_54.js <cas> <S1> <banc> <sortie> 2026-12-11 GO-A-FIXER-AU-GEL` | 108 requêtes, voir §4 | — |

`<SP>` = `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad`. Scripts : `qualif_banc_p2.js` `8a285924…b31c` ; `convertir_54.js` `7f35ed5d…4d12`.

## 3. Critères BA [V]

| Id | Épreuve QUALYS (cas inventés) | Résultat |
|---|---|---|
| **BA-1** | 162 refus de 2.1, chacun passé par le banc assemblé. Chaque contrôle est éprouvé : réglage livré ou incomplet, membre non banc, corps absent ou non objet, `__proto__` et `constructor`, clé inconnue ou interdite à chaque niveau, campagne, motifs d'identifiant (ancrage, casse, voisins), passe, provenance, drapeaux (valeur, type, absence, ajout, version), session, `tour_id`, moteur, `date_ref`, message, session et historique, budget (`go_ref`, coût inconnu, plafonds). Pour 2.3 : échec, délai, réponse illisible, deux erreurs consécutives, échec technique nommé et sa reprise, refus d'outil, de fournisseur, de garde et d'instance, refus du candidat, garde budgétaire du candidat (vraie, sous harnais), coût inconnu (6 formes), relevé absent ou illisible, 130 tours, 3,00 USD, conduite sans relance | code attendu à chaque refus ; **0 appel au candidat après un refus** ; réponse limitée à `ok`, `refus` et `cle`, aucune valeur reçue recopiée |
| **BA-2** | 6 contextes × 2 passes × 2 formes de membre. La chaîne reçue est volontairement différente | seuls `chaine`, `session_id` et (`compte_test`) `identite` diffèrent ; contexte, historique, session et budget sont transmis tels quels ; `message` est inchangé, sans contexte ; offre et piste ne sont jamais transmises ; la requête n'est pas mutée ; sessions uniques par (id, passe) ; sortie rendue brute |
| **BA-3** | Même grille, plus un fuzz de 4 000 requêtes mutées | `releve_v04` est vrai et la table du bras R est exacte sur tout appel émis. Fuzz : 134 appels émis, tous conformes aux invariants ; 3 866 refus codés ; 0 exception. Un seul sous-workflow, cible constante, atteint seulement par la branche `ok === true` qui suit la garde |
| **BA-4** | Chaîne locale : `entree_cas`, puis le banc assemblé, puis les nœuds du candidat sous harnais, puis `sortie_s1.extraire` (origine réelle). Contextes : sans contexte, échanges, question en texte, question EOS, offre, piste | 6 lignes A.5 complètes ; écarts publiés seulement pour la question EOS, l'offre et la piste ; le contexte atteint le modèle par l'historique, jamais l'offre ni la piste ; la session du banc est admise par le candidat ; lecture de coût périmée : refus sans requête au modèle |
| **BA-5** (part QUALYS) | Recherche dans les 7 fichiers du banc : UUID, URL, IPv4, nom d'hôte, motifs de clé, 7 identifiants du candidat, identifiants QUAL-J, 80 textes distincts des 54 cas | rien trouvé. **Limites** : les attendus ne sont pas cherchés (non ouverts, R-5.3) ; le contrôle SECURITY reste dû |
| **BA-6** | Types de nœuds en liste fermée, aucune relance, aucune écriture, base, réseau sortant ni planification, inactif, aucun identifiant | conforme |

**Mutations QUALYS** (en mémoire ; aucun fichier modifié) :
- garde : 29 mutations (provenance, chaîne et session non reposées, drapeaux, clés admises, motif non ancré, passe, campagne, `date_ref`, enveloppe, contexte recopié dans `message`, erreur recopiée, sortie réécrite, membre, `go_ref`, `tour_id`, longueur du message, valeur renvoyée dans un refus, préfixe de session, dépense de passe, drapeau témoin ajouté) ;
- opérateur : 11 mutations (seuil d'erreurs, coût inconnu, couple rejoué, 131 tours, refus sans arrêt, refus du banc compté, relance, refus requalifiable, ordre du retour arrière, plafond à égalité, compteur avant envoi) ;
- gabarit : 7 mutations (condition toujours vraie, entrée prise du webhook, relance, appel direct, refus qui recopie la requête, banc actif, cible en expression).

**Résultat : 47/47 détectées.**

## 4. Conversion des 54 cas (hors dépôt) [V]

Sorties sous `C:\NILS\campagnes\_qualys\HYB-J\HYB-APPEL-P2\` : `requetes_sans_budget.json` (`05e47d49…a936`) et `conversion_rapport.json` (`d3362135…aa03`). Elles n'ont pas été montrées à DEVOS.

- **Conversion directe des cas gelés : 54 refus.** Ce que DEVOS peut recevoir, en noms de clés et types : `cas.lot` (texte, 54 cas), `cas.source` (texte, 10 cas), et `contexte.echanges_precedents[].role` et `.texte` (texte, 40 éléments) au lieu de `golfeur` et `nils`. Ce n'est pas un défaut du banc : `HYB-S1_contrat` A.5 confie cette correspondance à QUALYS.
- **Correspondance QUALYS**, fixée dans `convertir_54.js` :
  - C-1 : `lot` et `source` sont retirés ; ce sont des métadonnées, jamais transmises ;
  - C-2 : les échanges `role` et `texte` sont appariés en `golfeur` et `nils`, dans l'ordre. Résultat : 20 échanges formés, 0 incomplet, 0 rôle inconnu ;
  - C-3 : question, offre et piste passent telles quelles à l'outil ;
  - C-4 : un contexte nul reste nul ;
  - toute autre clé serait laissée à l'outil, qui la refuserait. Il n'y en a aucune.
- **108 requêtes** (54 cas × 2 passes, bras R, drapeaux du témoin `redaction_v04` et `comprehension_v04`). Contrôles :
  - forme : sans budget, le seul écart est `garde_budget` absent (ajouté à l'envoi) ; avec un budget synthétique, **0 écart** contre `forme_appel.json` (contrôleur QUALYS) ;
  - garde : **108/108 admises** avec un membre `sans_compte`, 108/108 avec un membre `compte_test` synthétique. Champs modifiés par le banc : `session_id`, et `identite` en `compte_test` seulement.
- **Cas non fidèlement convertibles : 11 sur 54**. Ce sont des écarts publiés par la conversion, et rien n'est inventé :

  | Lot | Cas | Motif |
  |---|---|---|
  | J2 | 3 | `offre_exercice_en_attente` vraie, sans structure d'accueil. L'offre n'est visible que par le texte des échanges |
  | J3 | 8 | `piste_en_cours` (objet), sans structure d'accueil |

  Les 43 autres cas sont restitués à l'identique : message, échanges dans l'ordre, question, passes identiques hors session, aucun contexte dans `message`. Les 16 questions en attente sont des textes ; aucune ne porte `eos_diagnostic`.
- **Motifs d'identifiants** (proposés pour le gel, **tenus hors dépôt** dans `convertir_54.js`) : 5 expressions ancrées, une par lot plus le tour de constat.
  - Chacun des 54 cas est admis par exactement un motif ; le constat est admis.
  - L'énumération donne **55 identifiants admis au total** : les 54 cas et le constat.
  - 17 voisins sont refusés (bornes, casse, remplissage, préfixe, suffixe).
  - Les identifiants sont uniques, y compris en minuscules (sessions sans collision).
- `date_ref` et `go_ref` de cette conversion sont **provisoires**. La conversion est déterministe : les requêtes seront régénérées au gel avec les valeurs fixées, et leur empreinte sera relevée à nouveau. Il en va de même si des drapeaux témoins sont figés (AP-5) : il faut alors réassembler et requalifier le banc (mutation MG29).

## 5. Points demandés

**Appariement à deux entrées** (cas inventés, harnais) :

| Question en attente | Opération `repondre` du modèle | `reponses_appariees` | Ouverte après | Q-3 |
|---|---|---|---|---|
| texte (forme QUAL-J) | non | 0 | oui | rupture |
| texte | oui | 1 | non | réponse |
| `eos_diagnostic` | non | 1 (posée par la base) | non | réponse |
| `eos_diagnostic` | oui | **2** (base et modèle, même `question_id`) | non | **autre, donc `fil_S1` absent** |

Je confirme le constat de DEVOS. Il n'apparaît **que** pour une question `eos_diagnostic`, et aucune des 54 n'en porte : il est **sans effet sur QUAL-J tel que converti** [V conversion ; comportement réel du modèle I]. Autre constat : sur une question en texte, sous harnais, la base n'apparie rien par elle-même. Le `fil_S1` de J2 repose donc sur l'opération émise par le modèle [V harnais]. C'est une information pour R-13.7, qui reste inchangée : l'origine y est toujours dite non établie.

**Membre de banc (AP-5)** : avis **`sans_compte`**. Motifs :
- les cas sont synthétiques et ne demandent aucune donnée de compte ;
- dans le code du candidat, `compte_test` ouvre la compétence `data` et des portées d'écriture (`portees.ecriture`, fiche dans le delta), ce qui va contre « aucune écriture durable » ;
- l'état d'un compte peut changer entre les passes ;
- `compte_test` ajoute une exposition.

Condition : le tour de constat (BA-7, condition (c)) doit montrer qu'« Appels » et EOS sont atteints sans identité. Sinon, c'est un arrêt et un retour à ZEUS avec l'avis de SECURITY, jamais une bascule silencieuse vers `compte_test`.

**Interprétations de la notice DEVOS** :
1. **Forme de `appel`** : c'est le rendu de `convertir` (bras R), auquel s'ajoute `garde_budget`. La garde vérifie la session de conversion avant de la remplacer, ce qui lie la requête à son cas et à sa passe. C'est conforme au §2.1. `tour_id` est admis dans `appel` comme tour de conversation et interdit ailleurs : lecture admise.
2. **`garde_budget`** : il est posé par l'opérateur à l'envoi. Le banc en contrôle la forme et la cohérence, sans le recalculer ; le candidat refuse une lecture de plus de 15 minutes (constaté). Lecture admise. Mais la vérité du cumul repose entièrement sur l'opérateur, et `plafond_passe_usd` vaut toujours le restant : la garde de passe du candidat ne borne rien de plus.
3. **Contrôles ajoutés** (n° 5 de la notice) : version, cohérence de session, `tour_id`, moteur, `date_ref`, message d'au plus 3 000 caractères, structures fermées, réglage incomplet qui refuse tout, membre non banc. Tous durcissent sans contredire le contrat, et chacun est éprouvé et muté. Une remarque : `cle` renvoie un **nom** de clé reçue (40 caractères au plus), jamais une valeur. C'est acceptable.

**Ce que le lanceur réseau manquant devra garantir** (rien n'est livré ; à qualifier hors ligne avant usage) :
- **Envoi** :
  - envoyer exactement les requêtes de `requetes_sans_budget.json` régénérées au gel, avec leur empreinte vérifiée, dans un ordre fixe, en n'ajoutant que `garde_budget` (`operateur_banc_s1.budget`, `mesure_a` pris à l'envoi, tarif déclaré) ;
  - un seul POST par requête, aucune relance (y compris dans le client HTTP), délai fixe ;
  - `autoriser` puis `emettre`, avec l'état **persisté avant l'envoi**, puis `inscrire` ; état JSON hors dépôt, écrit de façon atomique, recoupé avec la liste des exécutions ; aucun envoi après un arrêt.
- **Classement des issues** :
  - 401 ou 403 : refus d'instance ;
  - refus du fournisseur visible dans une sortie `echec` : `refus_externe: "fournisseur"` ;
  - délai : échec ;
  - réponse dont `campagne`, `id`, `passe` ou `version` diffèrent de la requête : arrêt.
- **Coût** : coût de chaque tour relevé par un moyen sûr (exécution ou usage du fournisseur) avant `inscrire`. Sinon, l'arrêt pour coût inconnu tombe dès le premier tour.
- **Secret** : en-tête lu dans un magasin de secrets, jamais journalisé ; ni l'URL ni le chemin au dépôt.
- **Sorties** : réponses brutes conservées hors dépôt et figées sous empreinte avant toute lecture (R-9.3), puis `extraire` avec l'origine réelle et l'empreinte du candidat.
- **Fenêtre** : envois seulement pendant la fenêtre publiée.

## 6. Écarts et limites

| N° | Constat | Effet |
|---|---|---|
| E-1 | Les cas gelés ne sont pas au format pivot : la correspondance QUALYS (C-1 à C-4) est obligatoire. Elle devra être réutilisée telle quelle, sous l'empreinte de son script | aucun sur le banc |
| E-2 | Le banc rend `cout_usd: non_mesure` ; le coût dépend du lanceur (§5) | dépendance |
| E-3 | Réglage `saveData… : all` : l'exécution conserve la requête, la sortie et les en-têtes reçus, dont celui d'authentification [D notice, V gabarit] | à trancher par SECURITY |
| E-4 | Un envoi direct au webhook contourne le compteur de l'opérateur [D notice]. Mitigation : publication le temps de la fenêtre, en-tête | SECURITY, lanceur |
| E-5 | Mon exécuteur **imite** n8n (expressions, `$()`, sortie d'erreur du sous-workflow, réponse). Le moteur réel n'est pas éprouvé | limite du hors ligne |
| E-6 | Défauts de mes propres scripts, corrigés avant les résultats retenus : contrôle d'identité du fuzz, compteur d'appels au modèle, double compte dans l'énumération des motifs | aucun sur le candidat |

**Non exécutés** :
- BA-5 par SECURITY ;
- BA-7, BA-8 et les conditions (a), (b), (c) ;
- import, validation du JSON par n8n, délai d'exécution réel, authentification réelle ;
- la recherche des attendus dans le banc (les attendus ne sont pas ouverts) ;
- **le candidat sur les 54 cas**, même sous harnais. C'est volontaire : une sortie de modèle simulé ne mesure rien, et je n'ai pas voulu créer une « première sortie S1 sur les 54 cas » au sens de R-13.4 et du contrat §5 ;
- les suites héritées de S1, déjà qualifiées sous la même empreinte (`QUAL-HYB-S1`).

## 7. Ce qui reste sous GO

1. **SECURITY (P3)** : BA-5, l'exposition (E-3, E-4), AP-4b, le membre (§5), et O-3 avant tout import.
2. **ZEUS et QUALYS, au gel (AP-5)** : `membre`, drapeaux témoins, `date_ref`, `go_ref`, motifs (tenus hors dépôt). Ensuite : régénération des 108 requêtes et relevé de leur empreinte ; réassemblage et requalification si des drapeaux changent.
3. **Lanceur réseau** : écriture par un agent mandaté, puis qualification hors ligne par QUALYS contre ce banc (§5).
4. **HÉPHAÏSTOS et QUALYS (P4)**, sous GO et emplacement libre (GraphRAG jusqu'au 10/12 [D]) :
   - sauvegarde ;
   - import inactif ;
   - empreinte assemblée relevée avant renseignement (`3a6c077d…a137`) ;
   - réglage d'appelants du seul candidat S1 ;
   - constat (a), (b), (c) ;
   - tour de constat BA-7 ;
   - retour arrière BA-8 dans l'ordre du §3.
5. **Optionnel, avant toute sortie S1** (décision de ZEUS, révision des règles) : dédoublonner Q-3 sur un même `question_id`. C'est sans effet sur QUAL-J tel que converti (§5).

**État laissé** : un seul fichier du dépôt écrit, ce rapport, non commité. Hors dépôt : `C:\NILS\campagnes\_qualys\HYB-J\HYB-APPEL-P2\` (`convertir_54.js`, `requetes_sans_budget.json`, `conversion_rapport.json`) et `<SP>\qualys_p2\qualif_banc_p2.js`. Aucun fichier du banc, du candidat, des tests ni des attendus n'a été modifié. Aucun cas, attendu ni liste R-6 n'est reproduit ici.
