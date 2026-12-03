# QUAL-HYB-S1 : qualification hors ligne de S1 et de l'adaptateur JEV (étape 0)

- Date : 2026-12-03. QUALYS, mandat ZEUS (reprise). GO ENGINE/JEV étape 0, 0 USD, local et hors ligne (D-291, D-313, D-320, D-321, D-323).
- Objet : arbre `C:\NILS\nils-engine\.worktrees\v2-releve` (appelé A). Contrat : `HYB-S1_contrat.md` v1 (SHA-256 `0714c192…a5f9c7`).
- **Mention obligatoire : copies non épinglées, intégrité non vérifiée.**
- **Usage : intégration et non-régression. Aucun résultat de ce rapport n'est une mesure de S1 ni de JEV.**
- Indépendance : **fonctionnelle seulement**. QUALYS tourne sur le même compte Windows que DEVOS ; la séparation tient aux outils, à la méthode et aux règles d'accès, non à une isolation technique.
- Marques : [V] vérifié par QUALYS dans cette mission ; [D] déclaré par une pièce ; [I] inféré.
- Aucun refus d'outil, aucun `ERR_ACCESS_DENIED`, aucun refus du contrôle automatique.

## 0. Verdicts

| Livrable | Verdict | Périmètre |
|---|---|---|
| **S1** (`engine\conducteur\V04_2R_S1`, candidat `7e546dcd…dfd9`) | **ACCEPTÉ** | S1-2, S1-4 à S1-9 demandés ; S1-1 et S1-3 rejoués en plus. Hors ligne, harnais de nœuds ; rien de distant (A.6) |
| **Adaptateur JEV** (`preparation\HYBRIDE\adaptateur_jev`) | **ACCEPTÉ** | J-1 à J-4 et J-6 ; J-5 relève de SECURITY (admis par `SEC-JEV-B3-3` §2 sur ces mêmes fichiers, empreintes identiques). Limite contractuelle (C.1) : l'identité des copies JEV n'est pas prouvée |

Motifs : tous les critères du mandat sont exécutés par QUALYS avec des cas et des oracles propres. Les suites livrées, rejouées, redonnent les comptes déclarés. L'intégrité de l'artefact est démontrée par les empreintes, identiques au début et à la fin (§1). Aucun défaut du candidat n'a été constaté. Les réserves sont nommées au §5 ; aucune n'est implicite.

## 1. Version testée et intégrité [V]

Un appel `Get-FileHash` par fichier, au début puis à la fin. Les deux relevés sont identiques et conformes aux attendus.

| Fichier (sous A) | SHA-256 | Attendu |
|---|---|---|
| `preparation\HYBRIDE\adaptateur_jev\decodage.mjs` | `5a78f00e700f02b55c2d1f86597d90ef9a66dfa8a49036ee2b5f1d3482877040` | §4.1 : conforme |
| `…\assemblage.mjs` | `0971d2c93e375bcdc52a17e910abffcec35e5bba9c1bf4b7ca3d328197efab27` | §4.1 : conforme |
| `…\requete.mjs` | `4c9c79f621cd62ce6917ede0418360393a5d7a700cd95ba9c54337c57f28bfcc` | §4.1 : conforme |
| `…\table.mjs` | `36596cd2818bf535690cc00da754ee8ab642bb4235c4aa36cec99939f064ab5d` | §4.1 : conforme |
| `…\p0.mjs` | `ae3840389790f719e97bc307e733e65e0e5947d2332a35da258516ce9422fc63` | §4.1 : conforme |
| `…\tests_unitaires.mjs` | `be3c7e2485c3445882e36c87fd0f7cd9a9bacd3d5010a3f2e7e6a237c15232a1` | non déclaré ; stable début et fin |
| `…\LISEZMOI` (sans extension) | `4051b056072c66fbe29d06df59a5ee753af0acb06f0e127a123bd38a301d7347` | non déclaré ; stable début et fin |
| `engine\conducteur\V04_2R_S1\` : `LISEZMOI_CONDUCTEUR_v0_4_2r_s1_cand.md`, `candidat\workflow_conducteur_v0_4_2r_cand.json` (`7e546dcd…dfd9`), `candidat\codes_noeuds_v04.json`, `mesure\entree_cas.js`, `mesure\sortie_s1.js`, `src\releve_v04.js`, `src\drapeaux.js`, `src\noeuds\n_preparer_redaction.js`, `n_requete_openai.js`, `n_validation.js`, `tests\run_tests_hors_ligne.js`, `tests_releve.js`, `tests_mesure.js`, `mutations.js`, `preparer_projection.js`, `tests_successeurs.js`, `tests_echo.js`, `tests_appariement.js`, `harnais_multitours.js`, `REGISTRE_DIVERGENCES_S1.json` | 20 empreintes | toutes égales à `MANIFESTE_SHA256_v0_4_2r_s1_cand.txt` |
| `V04_2R_S1\MANIFESTE_SHA256_v0_4_2r_s1_cand.txt` | `b77c192e46d21127e1abf89d6da60b09132604e588b57b4434c9d312c38b52be` | stable début et fin |
| `engine\conducteur\V04_2R\candidat\workflow_conducteur_v0_4_2r_cand.json` (base) | `4ec00b871a04a27e7968b2a207d57c073fea34c3ae3ad6b65287e79585f5873c` | conforme au contrat (A.1) |
| `engine\conducteur\V04_2R\tests\run_tests_hors_ligne.js` | `fe0c93aa…51d90f88b` | identique à la copie S1 |

Les autres lignes du manifeste (fichiers hérités) n'ont pas été relevées : le verdict ne l'exige pas.

## 2. S1 : cas et résultats

Node `C:\NILS\outils-externes\node-v22.22.3\node.exe` (`v22.22.3` [V]). Une commande par appel. Les preuves réécrites par les suites ont été rétablies une à une (§6).

### 2.1 Suites livrées, rejouées [V]

| Commande (chemin complet sous A) | Résultat QUALYS | Déclaré |
|---|---|---|
| `node V04_2R\tests\run_tests_hors_ligne.js` | 313/313 | 313/313 |
| `node V04_2R_S1\tests\run_tests_hors_ligne.js` | **294/313, code 1** ; 19 KO, mêmes libellés et même ordre que `DIFF_TESTS_S1.txt` | idem |
| `node V04_2R_S1\tests\tests_successeurs.js` | registre fermé 19/19 ; successeurs 19/19 ; contrôles 22/22 ; 294 autres tests au même résultat | idem |
| `node V04_2R_S1\tests\tests_releve.js` | 15/15 (S1-2 : 80 tours et 2 terminaux, 112 requêtes identiques à l'octet ; écarts en liste fermée et comptés ; refus de la base sur la clé écrite faux) | 15/15 |
| `node V04_2R_S1\tests\mutations.js` | 14/14 détectées ; témoin 0 échec | 14/14 |
| `node V04_2R_S1\tests\tests_mesure.js` | 7/7 | 7/7 |
| `node V04_2R_S1\tests\tests_echo.js` | 4/4 | 4/4 |
| `node V04_2R_S1\tests\tests_appariement.js` | 4/4 | 4/4 |

### 2.2 Épreuves propres de QUALYS [V]

Scripts hors dépôt (§6). Scénarios, normalisations et oracles sont ceux de QUALYS, sur des cas inventés. Seule l'exécution des nœuds (`H.executer`) et la fusion de session (`fusionT3`) sont reprises du harnais livré.

Commande : `node <scratchpad>\qualys_s1\s1\epreuves_s1.js <A>\engine\conducteur C:\NILS\nils-engine\preparation\CONVERGENCE_V2\ETAPE0_CONTRAT.md`. Résultat : **10/10**.

| Critère | Épreuve QUALYS | Résultat |
|---|---|---|
| **S1-2** éteint, clé absente | 12 profils de drapeaux (dont tous allumés et 9 tirages) × 2 chaînes (banc, recette) × 8 scénarios (premier appel, EOS, complément, reprise, complément puis reprise, 3 tours, voie directe, panne d'API) × avec ou sans contexte. Les requêtes au modèle, le trajet, les appels de compétence, la sortie, les sorties intermédiaires de tous les nœuds, la session et l'historique sont comparés à la base, après normalisation des **seules** deux différences d'A.3 (occurrences comptées) | 480 tours, 390 requêtes identiques à l'octet ; aucun écart résiduel dans les sorties intermédiaires ; aucun « releve_v04 » nulle part ; couverture : 572 rédactions, 104 compléments, 208 reprises |
| **S1-2** clé écrite faux (D-318) | Même grille. S1 avec la clé écrite faux, comparé à S1 sans la clé ; puis la base avec la clé écrite faux | 480 tours. Seul écart : l'écho de la clé par le déclencheur « Appel du conducteur » (480). Base : 480/480 refus `drapeau_inconnu:releve_v04`, sans appel au modèle ni à une compétence. **Conforme à la différence actée par D-318** |
| **S1-2** terminaux | `aiguillage_seul`, au banc et hors banc | identiques à la base |
| S1-3 (en plus) | 15 refus : chaîne `Banc`, ` banc`, chaîne texte ou absente, `recette,banc`, chaîne vide ; chacun des deux prérequis retiré, puis les deux ; valeur `'true'`, `1`, `null` ; `Releve_v04`, `releve_v05` | 15/15 `appel_invalide`, sans appel au modèle ni à une compétence |
| Drapeaux | 65 536 combinaisons × 3 chaînes : sans `releve_v04`, lecture identique à la base, version près ; avec, refus exact (banc seul, prérequis) | 196 608 conformes |
| **S1-4** | T contre R, deux profils, 8 scénarios × contexte. En retirant le paragraphe et la propriété `releve`, la requête R redevient la requête T à l'octet | 60 requêtes (premier appel, complément, reprise) ; chemins différents : `instructions`, `tools.#.parameters.properties.releve`, `tools.#.parameters.required.#` ; paragraphe ajouté à la fin des instructions ; `releve` en tête |
| **S1-4** paragraphe et schéma | Le paragraphe est cherché tel quel dans `ETAPE0_CONTRAT.md` ; le schéma est comparé à A.4 | paragraphe trouvé mot pour mot ; 6 champs AJ-1, `additionalProperties: false`, énumérations conformes, relevé et `manque` nuls admis |
| **S1-5** | Sentinelle dans chaque champ du relevé, plus une clé inconnue ; tous les drapeaux livrés allumés, ou le témoin seul ; 6 scénarios × contexte | 32 tours : la sentinelle n'apparaît que dans `traces.v04.releve` (clé inconnue ni nommée ni recopiée) ; dans les requêtes, seulement dans la reprise, à `input[n].arguments` (écho, périmètre de la revue §3) ; une entrée de trace par appel |
| **S1-6** | 15 formes : nombre, booléen, tableau, chaîne, objet profond de 300 niveaux, `etabli` en chaîne, texte de 100 000 caractères, 1 000 faits, 6 faits, caractère hors BMP à la borne de 300, clé `__proto__`, AJ-2 incohérent, piste discordante, nul, absent ; × 4 scénarios | 60 tours : réponse servie, delta, session et historique identiques au témoin ; seuls écarts dans la trace du relevé, les drapeaux actifs et les empreintes de prompt ; bornes de trace tenues (300 caractères, 10 faits) ; statuts `illisible`, `rempli` avec incohérences, ou `absent`, selon le cas |
| **S1-7** | T contre R, à réponse de modèle égale, 8 scénarios × contexte | 20 tours : mêmes requêtes, appels de compétence et trajet ; `qualification_consommee = false` ; `ecritures_durables` identique au témoin ; delta identique |

Commande S1-8 : `node <scratchpad>\qualys_s1\s1\epreuves_mesure.js <A>\engine\conducteur`. Résultat : **3/3**.

| Critère | Épreuve QUALYS | Résultat |
|---|---|---|
| **S1-8** | Un cas inventé avec contexte complet marqué, bras T et R, converti puis exécuté par le candidat, puis extrait | `message` inchangé ; contexte transmis par l'historique et `session.questions`, présent dans la requête au modèle ; offre et piste jamais transmises et publiées en `ecarts_contexte` sans valeur ; ligne A.5 complète ; hors ligne, jetons, latence et coût valent `non_mesure` ; sortie absente : `non_mesure` |
| S1-8 entrée fermée | 7 entrées avec clé étrangère (dont `attendu`, `note`, `score`), message vide, identifiant invalide ; témoin portant `releve_v04` | toutes refusées |
| S1-8 code | Lexique de notation et d'attendu cherché hors commentaires ; `require`, horloge, processus et réseau cherchés | aucune occurrence |

Commande S1-9 : `node <scratchpad>\qualys_s1\s1\mutants_qualys.js <A>\engine\conducteur <ETAPE0> <Qn>`, une mutation par commande. La mutation est appliquée en mémoire au candidat que lisent les épreuves ; aucun fichier n'est modifié. Résultat : **5/5 détectées**.

| Mutation QUALYS (distincte de celles de DEVOS) | Nœuds mutés | Détectée par |
|---|---|---|
| Q1 prérequis : un seul des deux suffit (`every` remplacé par `some`) | 8 | S1-3 |
| Q2 banc seul : `banc` accepté à toute position de la chaîne | 8 | S1-3 |
| Q3 fuite : copie du relevé dans une trace voisine | 1 | S1-5, S1-6 |
| Q4 drapeau éteint : paragraphe conditionné à `redaction_v04` | 2 | S1-2 (deux épreuves), S1-4, S1-6, S1-7, par l'arrêt d'intégrité du candidat avant tout appel |
| Q5 drapeau éteint : schéma étendu dès `comprehension_v04` | 1 | S1-2, S1-4 |

### 2.3 Défaut S1-2 « déjà corrigé » (D-311) [V]

- `tests_releve.js` S1-2 tient désormais une liste fermée d'écarts, comptés (version 248, identité 800, écho 41), et vérifie le refus de la base sur la clé écrite faux.
- Deux mutations ciblent la clé écrite faux et sont détectées.
- Mon épreuve indépendante donne le même constat, avec une liste fermée plus stricte : aucun écart dans les sorties intermédiaires de tous les nœuds, clé absente.
- **Correction vérifiée.**

## 3. Adaptateur : cas et résultats

### 3.1 Commandes de `SEC-JEV-B3-3` §4.4 (préfixe [B2] tel quel, une commande par appel) [V]

| Étape | Résultat |
|---|---|
| §4.1 empreintes | 5/5 conformes (§1) |
| D-0 | `v22.22.3` |
| Q-1 | `qualys\t1`, `t2`, `p0` créés |
| Q-2 | 9 fichiers copiés vers `qualys\p0` |
| Q-3 P0 | **48/48 conformes**, 0 `[KO]`, envois tentés 0, fichiers du dossier ignorés : aucun ; fichier de paramètres de composition absent ; pas d'erreur signalée par l'outil |
| Exemption (§3) | constatée par lecture : `"exemption_modele": true` dans le fichier de paramètres hors dépôt ; non réécrite. Les deux noms de données sont des noms simples, présents parmi les douze fichiers de la copie de Kris (vérifié par recherche dans `SEC-JEV-HL_avis.md`) |
| D-3 à D-7 (`qualys`) | `qualys\dec` neuf ; quatre modules, décodeur et quatre contrats, deux fichiers de données, paramètres copiés |
| D-8 décodage | fichiers ignorés 0 ; 80 réponses lues ; envois tentés 0 ; pas d'erreur signalée (sortie « conforme ») |

Comptes du décodage (20 éléments par famille ; pour les quatre familles : ok 20, indisponible 0, absent 0, erreurs 0, exceptions 0, hors énumération 0, ok sans champ 0) :

| Compteur | flash | intention | information | conversation |
|---|---|---|---|---|
| champs_nets | 111 | 85 | 86 | 12 |
| champs_non_nets | 9 | 15 | 14 | 8 |
| valeurs_derivees | 0 | 0 | 0 | 78 |
| champs_absents | 160 | 0 | 0 | 2 |
| hors_contrat | 0 | 0 | 0 | 40 |
| non_decodes | 0 | 0 | 0 | 2 |

| Lectures de référence | Statuts enregistrés | Lues | Identiques | Différentes | Source introuvable | Source non décodable |
|---|---|---|---|---|---|---|
| ensemble | ok 28, indisponible 4, absent 0, autre 0 | | | | | |
| du type de référence | | 14 | **14** | 0 | 0 | 0 |
| autres types (injectées) | | 18 | 6 | 12 | 0 | 0 |

Ces comptes sont identiques à ceux de DEVOS (HYB-L4e), obtenus sur des copies distinctes (`qualys\` contre `devos\`).

### 3.2 Critères J [V]

| Critère | Preuve QUALYS | Verdict |
|---|---|---|
| **J-1** | P0 48/48 sur copie, hors ligne. P0 recalcule chaque table depuis ses champs conservés (T7). Indépendamment, mon oracle T7 (`qualys_t7.mjs`, `8a758f8c…e95f474`, identique à l'empreinte déclarée en D-312), comparé à `table.mjs` sur **200 000 lectures synthétiques** : **0 écart** ; lignes K1 à K9 toutes atteintes ; catégories d'offre toutes atteintes. Commande : `node <scratchpad>\qualys_s1\t7\comparer_table.mjs <A>\preparation\HYBRIDE\adaptateur_jev\table.mjs 200000` | conforme |
| **J-2** | Lecture et recherche : `decoderFlash`, `decoderFocus` et `REVISION` sont importés de la copie ; seules ces fonctions sont transmises ; `valeurSure` n'apparaît qu'en commentaire ; aucune logique du décodeur dans nos fichiers. 14/14 lectures de référence redonnées à l'identique | conforme ; **non-modification de la copie non prouvable** (aucune empreinte admise sur les copies, C.1) |
| **J-3** | Épreuve propre, contrats et paramètres inventés : corps limité à `model`, `state` et `questions` ; section transmise sans réécriture ; ni `seuils` ni métadonnée ; offre et piste jamais envoyées ; `message` intact ; mentions d'absence selon la composition. Refusés : sans composition, composition inconnue, paramètre manquant, clé inconnue (contexte et cas) | conforme |
| **J-4** | Épreuve propre : dossier absent, vide, à la racine du dépôt, dans le dépôt : arrêt `dossier` (6/6) ; dossier hors dépôt avec un fichier inattendu : admis, fichier ignoré et signalé ; contrat illisible : arrêt `contrat` ; révision du décodeur, révision et modèle de contrat différents, contrat de forme non reconnue : arrêts `revision`, `revision`, `modele`, `contrat`. **Lien** : résolution d'un lien vers le dépôt simulée en mémoire (aucun lien créé) : arrêt `dossier` | conforme ; la résolution réelle d'une jonction par Node n'est pas éprouvée ici |
| **J-5** | Ne relève pas de QUALYS. Admis par SECURITY (`SEC-JEV-B3-3` §2) sur ces fichiers, aux mêmes empreintes | renvoi à SECURITY |
| **J-6** | Recherche dans les cinq fichiers exécutés : imports limités à `node:fs`, `node:path`, `node:url` et aux modules locaux ; aucun `require`, `import()` dynamique, `http`, `net`, sous-processus, environnement ni écriture ; `fetch` piégé dans `p0.mjs` et `decodage.mjs` ; envois tentés 0 (P0, décodage, épreuve propre) | conforme ; compte de garde, pas une preuve réseau ; aucune coupure réseau technique |

Commandes des épreuves propres : `node <scratchpad>\qualys_s1\j4\epreuves_adaptateur.mjs <A>\preparation\HYBRIDE\adaptateur_jev <A> <scratchpad>\qualys_s1\j4` (6/6) ; `node <scratchpad>\qualys_s1\j4\epreuve_lien.mjs <même adaptateur> <A> <scratchpad>\qualys_s1\j4\A` (conforme).

## 4. Écarts du décodage utiles à l'intégration

1. **FLASH, 160 champs absents.**
   - Les comptes donnent 120 champs rendus (111 nets, 9 non nets) et 160 absents, soit 280 = 20 × 14 champs du contrat FLASH chargé [I, déduit des comptes].
   - `non_decodes` vaut 0 : le décodeur rend tout ce que portent les réponses. En moyenne, une réponse historique ne porte donc que 6 des 14 questions du contrat [I].
   - La table lit 8 champs FLASH. Sur ces réponses, au moins 2 d'entre eux en moyenne sont absents par réponse [I].
   - Conséquence : les 80 réponses n'exercent la table que partiellement. Elles servent la non-régression du décodage, non celle de toutes les lignes K.
   - Ce n'est pas un défaut de l'adaptateur. Savoir quels champs manquent demande un script nouveau sur les copies, soumis à SECURITY (§9 de son avis), non écrit ici.
2. **Lectures de référence.** 14/14 sont identiques pour le type de référence. Les 12 différences portent sur des lectures injectées, non tenues pour des défauts par le script. Elles ne sont pas instruites ici.
3. **Exemption de modèle** (D-318, D-320). Elle vaut pour toutes les lectures de référence sans `model`. Leur nombre n'est pas publié par le code. La `revision` enregistrée est retirée sans contrôle. Ces limites sont publiées avec le résultat.
4. **Famille Conversation.** Ses compteurs sont rapportés ci-dessus, sans examen (différé, §7). Constat sur notre seul code [V] :
   - `assembler` refuse toute famille de FOCUS autre que Intention et Information ;
   - `table.mjs` ne lit jamais Conversation.
   Ses valeurs hors contrat ne peuvent donc pas entrer dans les signaux de la table utilisés pour la comparaison.

## 5. Écarts, limites et réserves nommées

| N° | Constat | Effet sur le verdict |
|---|---|---|
| E-1 | Le mandat attribue l'empreinte `4ec00b87…` à `V04_2R\tests\run_tests_hors_ligne.js`. Elle est celle du **candidat de base** (workflow). La suite de base vaut `fe0c93aa…`, identique à sa copie S1 | aucun ; libellé à corriger |
| E-2 | Le schéma envoyé (S1-4) ajoute `releve` à `required`, avec un type nullable. C'est la forme « facultative » d'une conversion stricte, déclarée identique à la conversion gelée (`tests_releve` S1-4 bis). Lu ainsi par QUALYS au regard d'A.3 « facultative » | aucun ; lecture à confirmer par ZEUS si besoin |
| E-3 | Mes premières versions de script échouaient par mes propres défauts (code symptôme inventé non admis par le code, clé `__proto__` dans un objet ordinaire, file de réponses du harnais trop stricte pour mes scénarios, chemin d'`ETAPE0_CONTRAT.md` absent de l'arbre). Corrigés dans mes scripts, couverture exigée (complément et reprise non nuls) | aucun sur le candidat |
| E-4 | Le harnais n'imite pas n8n au-delà de ce que lisent les nœuds [D LISEZMOI] ; horloge figée, modèle et compétences simulés | limite du hors ligne (A.6) |
| E-5 | Q4 est détectée par l'arrêt d'intégrité du candidat (exception avant tout appel), non par une comparaison | compté comme détecté |
| E-6 | Aucune empreinte ni comparaison sur les copies JEV : identité, provenance et stabilité non prouvées | limite contractuelle C.1 |
| E-7 | Lecture du fichier de paramètres hors dépôt (permise par le §4) : il porte les noms des fichiers de données, **non reproduits ici** | aucun |

## 6. Tests non exécutés, différés et état laissé

**Non instruits (différés par Kris, D-323)** :
- **Cas incohérent des invariants** (`SEC-JEV-B3-3` §6) : rien exécuté ; Q-I1 à Q-I3 non lancées ; `qualys\t2` créé vide par Q-1.
- **Famille Conversation** : compteurs rapportés au §3.1, aucun examen.

**Non exécutés** :
- `tests_unitaires.mjs` (14/14 déclaré) : il crée lui-même des dossiers, des fichiers, un faux `.git` et une jonction, hors de mon mandat (fichiers créés par Write seulement). J-4 est couvert par mes épreuves propres, le cas « lien » par simulation.
- Tests du décodeur et invariants (`SEC-JEV-HL-2` §3.2) : non nécessaires au verdict, car le décodeur n'est pas notre livrable et 14/14 lectures de référence sont identiques.
- Contrôle E15, `build\verifier_import.js`, suites `V04_2`, `V04_1`, `V04_28-11`, banc CONT, S0 sur les 54 cas.
- Tout le distant (A.6) : schéma accepté par le fournisseur, ordre relevé puis texte, taux de remplissage, S1 réel, coût, latence.

**État laissé** :
- Preuves réécrites par les suites, rétablies par `git -C <A> checkout -- <fichier>`, un fichier par commande :
  - `V04_2R\tests\PREUVES_TESTS_HORS_LIGNE_v0_4_2r.json` et `.txt` ;
  - `V04_2R_S1\tests\` : les mêmes deux, puis `PREUVES_TESTS_SUCCESSEURS.txt`, `PREUVES_TESTS_RELEVE.txt`, `PREUVES_MUTATIONS.txt`, `PREUVES_TESTS_MESURE.txt`, `PREUVES_TESTS_ECHO.txt`, `PREUVES_TESTS_APPARIEMENT.txt`.
- Copies laissées en place, rien effacé : `jevhl\qualys\p0` (9 fichiers), `jevhl\qualys\dec` (12 fichiers), `jevhl\qualys\t1` et `t2` (vides). `jevhl\src\` non modifié.
- Scripts et données inventées de QUALYS, hors dépôt : `<scratchpad>\qualys_s1\s1\` (`epreuves_s1.js`, `epreuves_mesure.js`, `mutants_qualys.js`, `diag_complement.js`) et `<scratchpad>\qualys_s1\j4\` (`epreuves_adaptateur.mjs`, `epreuve_lien.mjs`, dossiers `A` et `B` de contrats inventés). `<scratchpad>` = `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad`.
- Fichier du dépôt écrit : ce rapport seul, non commité. 0 USD, aucun appel, aucune action distante, aucun accès à G:, Hermes, au dossier restreint ni à `QUAL-J_cas.json`. Aucun attendu de QUAL-J ni la liste R-6 reproduits.

## 7. Suite proposée

- ZEUS : consigner les deux verdicts.
- Si l'on veut que les 80 réponses exercent la table au-delà de 6 champs FLASH sur 14 : SECURITY instruit un script de comptage par champ (§4, point 1).
- Les points différés restent à Kris : cas incohérent, famille Conversation.
- Avant fusion ou envoi : arbitrage de l'historique de branche (`SEC-JEV-B3-3` §7, D-320).
