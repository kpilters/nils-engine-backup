# QUAL-HYB-APPEL v1.1 : requalification hors ligne du moyen d'appel de banc S1 (lot P2b)

- Date : 2026-12-03. QUALYS, mission HYB-APPEL-P2b, mandat ZEUS. GO ENGINE/JEV étape 0, 0 USD, local et hors ligne (D-338).
- Objet : `banc_s1` livré par DEVOS pour le lot P1b. Commit déclaré `f21c3a7` [D, non relu : `git log` hors mandat]. Arbre `C:\NILS\nils-engine\.worktrees\v2-releve` (appelé A). L'artefact qualifié est défini par les empreintes du §1.
- Contrat : `preparation\HYBRIDE\HYB-APPEL_contrat.md` v1.1 (§2.4, §6.2, §10).
- Le verdict v1 (`QUAL-HYB-APPEL.md`, commit 5359222) reste la preuve de la v1. Il ne vaut pas pour la v1.1.
- Indépendance : **fonctionnelle seulement**. QUALYS tourne sur le même compte Windows que DEVOS, sans aucune isolation technique.
- Marques : [V] vérifié ici ; [D] déclaré par une pièce ; [E] estimé ; [I] inconnu.
- Aucun refus d'outil ni du contrôle automatique. Aucun appel à un modèle, à n8n ou à une base. Aucun commit.

## 0. Verdict

| Périmètre | Verdict |
|---|---|
| Banc S1 v1.1, hors ligne : BA-1 à BA-4, BA-6, part QUALYS de BA-5, V11-1 à V11-9, 108 requêtes avec budget v1.1 | **ACCEPTÉ** |
| BA-5 côté SECURITY (P3) ; BA-7, BA-8 et conditions (a), (b), (c) (P4, distant) | **non exécutés** ; restent dus |

Motifs :
- Tous les critères hors ligne passent mes épreuves, écrites avec mes propres cas, mes oracles (tirés du contrat) et mon propre exécuteur de nœuds.
- **65 mutations sur 65 sont détectées** : les 47 de P2 adaptées, plus 18 neuves, dont les 7 exigées par le §10.
- La suite livrée, rejouée par moi, donne 24/24.
- Les empreintes sont identiques au début et à la fin.
- Les attendus anciens modifiés par DEVOS sont jugés conformes (§4).

Le point V11-6 (coupure avant 4,00) n'est pas un défaut : le contrat demande de rapporter la conduite. C'est une **information à porter au GO** (§5).

Ce verdict ne vaut ni import, ni publication, ni dépense.

## 1. Version testée et intégrité [V]

Un `Get-FileHash` par fichier, au début puis à la fin. Les deux relevés sont identiques. Toutes les valeurs déclarées par DEVOS sont confirmées.

| Fichier (A, `preparation\HYBRIDE\banc_s1\` sauf mention) | SHA-256 | Rapport à la v1 |
|---|---|---|
| `src\garde_banc_s1.js` | `f0f13a0c8d6bb918eebd3cd9019d7bc07c56b09e7602b4db891f9cdee7526a76` | changé |
| `src\operateur_banc_s1.js` | `606466b397a6663705e448e3b5228222f7c179c4169f3755fb609498b2f4aea4` | changé |
| `tests\tests_banc_s1.js` | `a331526133084986255010327c7e488e8a15b094bf7d1ce5eb799ce9d7777694` | changé |
| `LISEZMOI_BANC_S1.md` | `38f9c2522720f33a883a904aa96afeff7cda252bf79c11f2a76fd715a9ddbfee` | changé |
| `forme_appel.json` | `0c3412487c62fad94534edd5baea033f7bec05c851255f9ce1f42695ac507939` | changé ; motif au §4 |
| `gabarit\workflow_banc_s1.gabarit.json` | `236729b4ab1a1467eb9b632f5dff8f98407d1854c2fba4860eea5caa1f04dbde` | inchangé |
| `build\assembler_banc.js` | `ce983c3ac3139196b4bf773f83917bf58b74b12fa8ae2e97ed6de65f2f3b7d33` | inchangé |
| A `engine\conducteur\V04_2R_S1\candidat\workflow_conducteur_v0_4_2r_cand.json` | `7e546dcd5e277070dc9474e5eb8f9157cb83692945814b9551ebd9ccee7bdfd9` | identique à `QUAL-HYB-APPEL` §1 |
| … `mesure\entree_cas.js` | `ed41b6f175e694ae068e019798d8427cf5eec01732445ee1fb8217d70e61776c` | identique |
| … `mesure\sortie_s1.js` | `5dd1bf6fa9af6afa29c1c188e2a2f0245ddce0a1a915a28a0d660f5d953924ea` | identique |
| … `tests\harnais_multitours.js` | `5c5cbf20da24e927a01c338a34e1d07cebfd0b8b70330dcb7aca16910a8259c8` | identique |
| `preparation\HYBRIDE\HYB-APPEL_contrat.md` (v1.1) | `5dd5e8c5c46cd09540cab5325f28dce75a4f7ed0266d2edf51d1a9d5d186463d` | v1.1 |
| `preparation\HYBRIDE\QUAL-J_cas.json` | `024cd4589589e96d9aed7441fea66893e633b654b2919d861bb168b15ecb56d0` | identique |
| `C:\NILS\campagnes\_qualys\HYB-J\QUAL-J_attendus.json` (**non ouvert**) | `b81160ba77e8e698d51a6a0086ff17401b5777c256bd873fab552a5545a0fb3a` | identique |
| `…\_qualys\HYB-J\HYB-APPEL-P2\requetes_sans_budget.json` | `05e47d4997e18d722119dc3c42d1ddae6d5f32a9470638fe3f662a7e4242a936` | identique |
| Workflow assemblé, avant renseignement des emplacements | `22e2673140f8cbd26b705be941a33f28417752df0675e6750e0d3597720bd1c8` | égal au déclaré ; `3a6c077d…a137` est caduque |

## 2. Commandes et résultats

Node : `C:\NILS\outils-externes\node-v22.22.3\node.exe`. Un programme par commande. `<SP>` = `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qualys_p2b`.

| Commande | Résultat QUALYS |
|---|---|
| `node <A>\preparation\HYBRIDE\banc_s1\tests\tests_banc_s1.js` | 24/24 ; 75 refus, 25 codes, 0 appel (déclaré : 24/24) |
| `node <A>\preparation\HYBRIDE\banc_s1\build\assembler_banc.js empreinte` | `22e26731…d1c8` |
| `node <SP>\qualif_banc_p2b.js <A>\preparation\HYBRIDE\banc_s1 <A>\engine\conducteur\V04_2R_S1` | témoin sans échec ; V11-1 textuel conforme ; **mutations 65/65**, 0 inapplicable ; code 0 |
| `node <SP>\controle_inscrire.js <A>\preparation\HYBRIDE\banc_s1` | preuve directe pour MO10/N3 et N11 (§3) |
| `node <SP>\requetes_108_v11.js <cas> <S1> <banc> <requetes_sans_budget.json>` | 108/108 identiques à P2 ; 0 écart de forme ; garde 108/108 à chaque cumul (§6) |
| `node <SP>\ba5_textes.js <cas> <banc>` | 0 texte et 0 identifiant de cas dans les 7 fichiers |

Empreintes des scripts :

| Script | SHA-256 |
|---|---|
| `qualif_banc_p2b.js` | `8b6da3e6…af33` |
| `requetes_108_v11.js` | `62f11f9e…e8ba` |
| `controle_inscrire.js` | `168f945b…28ea1` |
| `ba5_textes.js` | `f35a5798…2c36` |

Deux lecteurs en lecture seule, `extraire_garde.js` et `meta_noeuds.js`, ont servi à lire la garde budgétaire du candidat.

## 3. Critères [V]

### 3.1 BA

| Id | Épreuve QUALYS | Résultat |
|---|---|---|
| BA-1 | 170 refus de 2.1 passés par le banc assemblé. Ce sont ceux de P2, plus 13 bornes de dépense v1.1. Les refus de 2.3 sont éprouvés côté banc et côté opérateur | code attendu à chaque refus ; 0 appel après refus ; réponse limitée à `ok`, `refus`, `cle` ; aucune valeur recopiée |
| BA-2 | 6 contextes × 2 passes × 2 formes de membre | seuls `chaine`, `session_id` et (`compte_test`) `identite` diffèrent ; budget, historique et session sont transmis tels quels ; aucun contexte dans `message` ; sessions uniques |
| BA-3 | même grille ; fuzz de 4 000 requêtes aux bornes v1.1 | `releve_v04` vrai sur tout appel ; 156 appels émis, tous dans les invariants (enveloppe ≤ 4,5, restant ≤ 4, etc.) ; 3 844 refus ; 0 exception |
| BA-4 | chaîne `entree_cas` → banc → candidat sous harnais → `sortie_s1` | 6 lignes A.5 complètes ; écarts seulement pour question EOS, offre et piste ; appariement A-9 inchangé depuis P2 |
| BA-5 (part QUALYS) | UUID, URL, IPv4, hôte, motifs de clé, 7 identifiants du candidat ; 84 textes et 54 identifiants de cas | rien trouvé. Attendus non cherchés (non ouverts) |
| BA-6 | liste fermée de types, relance, écriture, base, réseau, planification, actif | conforme |

### 3.2 V11

| Id | Épreuve QUALYS (valeurs inventées) | Résultat |
|---|---|---|
| V11-1 | Contrôle textuel des sources. Recherche de `PLAFOND_USD`, `3,00`, `3.00`, `3 USD`, `>= 3`, `> 3`, `= 3;` dans le dossier `banc_s1` | Une définition de chaque constante (4 et 4.5) dans la garde ; l'opérateur utilise `G.ARRET_USD` et `G.ENVELOPPE_USD` sans littéral 3, 4 ni 4,5 ; aucune comparaison à un seuil littéral dans la garde. Seule occurrence de la recherche : `ids.size >= 3` (tests, l. 417), sans rapport avec la dépense |
| V11-2 | `autoriser` à 0 ; 1,7 ; 3 ; 3,5 ; 3,75 ; 3,999999, puis à 4 ; 4,000001 ; 4,2 ; 4,5 ; 4,75 ; 9 | admis, puis `compteur_cout` |
| V11-3 | `inscrire` à 3,999999 ; à 3,999999 + 0,000001 (= 4) ; à 3,9 + 0,3 ; 40 tours à 0,1. `conduire` avec un premier tour à 4, 4,4 et 3,999999. Arrêt « deux erreurs » à cumul 4,1, levé par `qualifierEchec` | sans arrêt, puis `plafond_cout`, puis `plafond_cout` ; arrêt au 40e tour, cumul 4 exactement. `conduire` : 1, 1 et 3 envois. Après la levée : `autoriser` refuse, `conduire` n'envoie rien |
| V11-4 | `budget` à 0 ; 1,25 ; 3,5 ; 3,75 ; 3,999999 ; puis à 4 ; 4,000001 ; 4,5 ; 6 | enveloppe 4,5 ; restant = plafond = 4, 2,75, 0,5, 0,25, 0,000001 ; dépense 0 ; clés exactes ; puis exception à chaque valeur |
| V11-5 | Banc assemblé. Admis : (4,5 ; 4 ; 4 ; 0), (4,5 ; 0,000001 ; 0,000001 ; 0), (4,5 ; 4 ; 3 ; 2,999), (2 ; 2 ; 2 ; 0), et le budget de l'opérateur à 0, 3,5 et 3,999999. Refusés : enveloppe 4,500001 ; restant 4,000001 ; restant 4,5 ; restant > enveloppe basse ; plafond > restant ; dépense = plafond ; restant nul | admis, puis `compteur_cout` sans appel |
| V11-6 | Garde réelle du candidat sous harnais : 6 cas × 4 tarifs **inventés** × cumuls 0, 3,5 et 3,999999, plus le seuil empirique par cas | voir §5 ; tout refus est `garde_budget_refus`, sans requête au modèle, et l'opérateur arrête. **Aucun refus à cumul 0 sauf au tarif extrême TD** (réserve > 4 : voir §5) |
| V11-7 | 131e tour, coût inconnu (6 formes), 2 erreurs, 5 natures de refus, couple rejoué, échec nommé, retour arrière ; priorité refus et coût inconnu au-dessus du plafond | inchangés ; suite livrée 24/24 |
| V11-8 | Empreintes du §1 contre `QUAL-HYB-APPEL` §1 | candidat, `entree_cas`, `sortie_s1` et harnais **identiques** (comparaison faite ici) ; gabarit et assembleur inchangés ; nouvelle empreinte assemblée relevée ; BA-5 : aucune valeur d'identifiant, d'hôte ni de secret |
| V11-9 | Lecture de la notice | 4,00 ; 4,50 ; bornes par requête ; cumul tenu par l'opérateur ; dépassement d'un tour ; GO requis ; 24/24 ; `22e26731…` : présents |

### 3.3 Mutations, toutes en mémoire

- **47 de P2, adaptées aux nouveaux noms : toutes détectées.**
  - MG13 : la borne `ENVELOPPE_USD` est retirée.
  - MO10 et MO11 portent sur `ARRET_USD`.
- **§10, toutes détectées :**
  - N1 : arrêt à 4,5 ;
  - N2 : `>` dans `autoriser` ;
  - N3 : `>` dans `inscrire`. C'est le même changement que MO10 adapté ;
  - N4 : restant calculé sur l'enveloppe ;
  - N5 : enveloppe déclarée à 4 ;
  - N6 : borne `restant_usd > 4` retirée ;
  - N7 : borne d'enveloppe relevée à 5.
- **QUALYS, toutes détectées :**
  - N8 : enveloppe du budget égale à l'arrêt ;
  - N9 : plafond de passe calculé sur l'enveloppe ;
  - N10 et N11 : `autoriser` et `inscrire` bornés par l'enveloppe ;
  - N12 : pas d'exception à restant nul ;
  - N13 : `>=` sur le restant dans la garde ;
  - N15 et N16 : arrondis retirés ;
  - N17 : restant au-delà de l'enveloppe admis ;
  - N18 : enveloppe bornée par l'arrêt ;
  - N19 : dépense de passe non nulle.
- **MO10/N3 et N11** : dans le script principal, elles sont détectées par une exception de la suite. La preuve directe vient de `controle_inscrire.js` :
  - original : cumul 4 → `plafond_cout` ;
  - MO10/N3 : cumul 4 → arrêt nul ;
  - N11 : cumul 4 et 4,2 → arrêt nul.
  - Dans les deux cas, `autoriser` refuse encore l'envoi suivant (`compteur_cout`). C'est une défense en profondeur ; elle n'excuse pas la mutation.
- Correction de méthode par rapport à P2 : une mutation dont le texte est introuvable est maintenant classée « INAPPLICABLE ». En P2, elle aurait été comptée détectée. Ici : 0 inapplicable.

## 4. Attendus anciens modifiés par DEVOS

Comparaison avec l'état v1, lu par `git grep` ciblé sur deux fichiers nommés au commit 5359222 (lecture, sans listage).

| Ligne `tests_banc_s1.js` | v1 → v1.1 | Jugement |
|---|---|---|
| 126 | refus `compteur_cout` à enveloppe 4 → 4,500001 | conforme : même intention (au-delà de l'enveloppe), placée juste au-dessus de la borne neuve |
| 127 | restant 3,5 → 4,000001 | conforme : éprouve la borne neuve `restant > 4` (sous enveloppe 4,5). Le cas « restant > enveloppe » est repris dans V11-5 (2 ; 3 ; 2 ; 0) |
| 128 | dépense 3 → 4 (= plafond) | conforme : égalité, borne comprise |
| 259, 265, 266, 268 | titre 3,00 → 4,00 ; refus à cumul 3 → 4 ; 0,01 + 2,99 → 0,01 + 3,99 ; restant 2,99 → 3,99 | conformes : simple translation de +1, la structure de bord (égalité exacte) est conservée |
| 218 (appariement) | inchangé | — |

Aucun attendu n'a été affaibli. Six tests ont été ajoutés (V11-1 à V11-6).

`forme_appel.json` : en v1, il portait « 3 au plus » pour l'enveloppe. Il porte maintenant « 4,5 au plus » pour l'enveloppe et « 4 au plus et au plus enveloppe_usd » pour le restant. La modification est donc justifiée (contrat §10).

## 5. V11-6 : point de coupure effectif

**Règle lue dans le candidat [V].** Nœuds « Garde budget (rédaction) » et « (reprise) ». Sans `onError`, une erreur arrête le sous-workflow.

Avant l'appel de rédaction, la garde refuse si `prévu + réserve de reprise > plafond_passe_usd` (= restant = 4 − cumul). Avec E = ⌈longueur de la requête OpenAI / 2⌉ et une sortie fixée à 4 000 jetons (configuration imposée par la garde) :

`R = ((2E + 4000) × max(tarif entrée, tarif cache écrit) + 8000 × tarif sortie) / 10⁶`

**La campagne est coupée au premier tour dont le cumul inscrit dépasse `4 − R`.** L'arrêt est `garde_budget_refus` : définitif, conforme au §2.4 du contrat, sans coût pour ce tour.

**E mesuré sous harnais [V harnais, E pour la recette]** : 6 936 à 7 070 jetons sur mes 6 cas inventés (appels de 313 à 576 caractères). Les 108 requêtes réelles ont des appels de 292 à 622 caractères, d'où E ≈ 6 900 à 7 100 [E]. On a donc :

**R ≈ 0,018 × T_entrée + 0,008 × T_sortie** (USD par million de jetons).

**Seuil empirique contrôlé [V harnais]** : de part et d'autre de `4 − R` (± 0,00002), à chaque cas, le tour est admis puis refusé.

| Tarif **inventé** (entrée/sortie) | R | Coupure dès un cumul de |
|---|---|---|
| TA 1,25/10 | 0,102 à 0,103 | 3,897 USD |
| TB 5/40, cache écrit 6,25 | 0,432 à 0,433 | 3,567 USD |
| TC 30/150 | 1,736 à 1,744 | 2,256 à 2,264 USD |
| TD 50/400 | > 4 | refus dès le cumul 0 : campagne impossible |

**Tarif réel : inconnu [I].** Aucun tarif de `gpt-6.2-sol` n'est déclaré dans les fichiers lus ici. Le tarif est lu à l'exécution dans `supervision.ia_tarifs` (appelant de campagne, nœud « Lire tarifs » [V]) ; `HYB-GO_comparaison` ne donne qu'une dépense attendue de 1,3 à 3,6 USD [E], sans tarif. La coupure réelle ne peut donc pas être chiffrée ici.

**Ce qu'il faut au GO :**
1. La ligne `gpt-6.2-sol` de `ia_tarifs` (entrée, sortie, cache écrit, `depuis`), lue par un agent mandaté et écrite dans le texte du GO. Puis le calcul de R et de `4 − R`.
2. La campagne de 108 tours ne va au bout que si le cumul après 107 tours reste ≤ `4 − R`. Avec la borne haute attendue (3,6), cela demande R ≤ 0,4. C'est le cas de TA, pas de TB.
3. La projection AP-7 (« après le constat et 10 tours ») doit se comparer à `4 − R`, pas à 4,00.
4. Le lanceur transmet le tarif lu, sans le baisser. Le banc ne le contrôle pas. Un tarif sous-déclaré affaiblirait la garde du candidat.
5. Si R ≥ 4 : la campagne est impossible, retour à Kris.

## 6. Les 108 requêtes avec budget v1.1 [V]

- **Régénération** : les 108 requêtes, régénérées en mémoire (outils de DEVOS non modifiés, correspondance C-1 à C-4), sont **identiques** au fichier P2. `garde_budget` est absent partout : leur forme sans budget n'a pas changé.
- **Budget de l'opérateur aux cumuls 0, 2, 3,5 et 3,999999** : 0 écart de forme contre mon contrôleur, qui applique les bornes v1.1 du contrat.
- **Garde** : 108/108 admises avec `sans_compte`, 108/108 avec `compte_test` synthétique, à chaque cumul.
- **Champs modifiés par la garde** : `session_id` (et `identite` en `compte_test`) ; `garde_budget` n'est jamais réécrit.
- **Cumul 4** : `budget` lève une exception.

## 7. Point de DEVOS n° 3 : forme réelle du refus budgétaire sur l'instance

Hors ligne, `relever` classe l'erreur `garde_budget_refus` seulement si le texte de l'erreur rendue par le sous-workflow contient `GARDE_BUDGET`. La forme réelle de cette erreur sous n8n est inconnue [I].

Si elle diffère, le refus est classé `execution_candidat`, c'est-à-dire en échec. La campagne n'est alors arrêtée qu'au deuxième refus. Surtout, un `qualifierEchec` pourrait faire rejouer un refus, ce que le contrat interdit (§2.3).

Le lanceur ou le constat doit garantir :
1. **Un constat de refus à 0 USD avant la campagne.** Une requête admise par le banc avec restant et plafond à 0,000001 (budget de l'opérateur à cumul 3,999999). Le candidat doit refuser à la garde de rédaction, avant toute requête OpenAI, et le banc doit rendre `erreur: "garde_budget_refus"`. Il faut :
   - un identifiant admis au gel (second motif de constat ; `CONSTAT-S1-02` est aujourd'hui un voisin refusé) ;
   - un état d'opérateur distinct de celui de la campagne ;
   - le coût relevé, car les compétences appelées avant la garde pourraient coûter.
   - Si la forme diffère : pas de campagne. On corrige `relever`, on réassemble (nouvelle empreinte), on requalifie.
2. **Pendant la campagne**, aucun `qualifierEchec` sur une issue `execution_candidat` sans lecture du message d'erreur de l'exécution (lecture seule). Une erreur qui porte `GARDE_BUDGET` s'inscrit en refus (`refus_externe: "garde"`) : arrêt, jamais rejoué.
3. Le coût d'un tour refusé par la garde de reprise après un appel de rédaction payé est relevé puis inscrit. Sinon, l'arrêt tombe pour coût inconnu.
4. Les exécutions conservent les messages d'erreur (`saveData… : all`, E-3 de P2) : à voir par SECURITY.

## 8. Écarts et limites

| N° | Constat | Effet |
|---|---|---|
| R-1 | `operateur_banc_s1.js` l. 40 : espace manquant après `G.ENVELOPPE_USD,` | cosmétique, aucun effet |
| R-2 | La notice dit « P1b non requalifiée » | à mettre à jour par DEVOS après ce verdict ; sans effet sur le banc |
| R-3 | Les tarifs de V11-6, ceux de DEVOS comme les miens, sont inventés | coupure réelle inconnue (§5) |
| R-4 | Le banc ne vérifie ni le cumul ni le tarif déclarés ; un envoi direct au webhook contourne le compteur (E-4 de P2) | SECURITY, lanceur |
| R-5 | Mon exécuteur imite n8n (E-5 de P2) | limite du hors ligne |
| R-6 | Méthode : la recherche V11-1 a porté sur le dossier `banc_s1` et non fichier par fichier ; elle n'a fait apparaître aucun fichier hors des 7 nommés. Les états v1 ont été lus par `git grep` ciblé au commit 5359222 | transparence |

**Non exécutés** :
- BA-5 par SECURITY ;
- BA-7, BA-8, les conditions (a), (b), (c), l'import et la forme réelle du refus (§7) ;
- le candidat sur les 54 cas, même sous harnais (choix de P2 maintenu) ;
- la vérification du commit `f21c3a7` ;
- la lecture de `ia_tarifs`.

## 9. Ce qui reste

1. **SECURITY (P3)** : BA-5, E-3, E-4, AP-4b, membre, O-3, et l'avis sur le constat de refus à 0 USD (§7).
2. **Au GO** : le tarif réel, R et `4 − R` (§5) ; AP-7 comparé à `4 − R`.
3. **Au gel** : un motif pour le constat de refus. Les 108 requêtes sont régénérées avec `date_ref` et `go_ref` définitifs, puis contrôlées à nouveau.
4. **Lanceur réseau** : les garanties du §7 et du §5 de P2, puis qualification hors ligne par QUALYS.
5. **P4** (HÉPHAÏSTOS, QUALYS) : empreinte assemblée `22e26731…d1c8` relevée avant renseignement.

**État laissé** : un fichier du dépôt écrit, ce rapport, non commité. Les scripts sont sous `<SP>`. Aucun fichier du banc, du candidat, des tests, des cas ni des attendus n'a été modifié. Aucun contenu de cas ni d'attendu n'est reproduit ici.
