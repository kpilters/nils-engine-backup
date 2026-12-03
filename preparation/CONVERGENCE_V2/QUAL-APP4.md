# QUAL-APP4 : qualification QUALYS d'APP-4 et du carnet V2 (E0-Q3, reprise)

- **Date** : 03/12/2026. **Mandant** : ZEUS (E0-Q3, D-205, D-210 §2, D-216). **Conditions de Kris (D-210 §2)** appliquées : un programme par appel, sans tube, enchaînement ni évaluation en ligne ; commande refusée de D-205 non rejouée ; aucune commande sans effet.
- **Objet** : arbre `C:\NILS\nils-engine\.worktrees\app4`, branche `eng/v2-app4`, HEAD `a13a674` (fusion de `main` `2959d88` par ZEUS, condition F-4) ; 11 fichiers modifiés non commités ; `SEC-APP4_avis.md` non suivi.
- **Notation** : [V] vérifié par QUALYS ; [D] déclaré par une source ; [NV] non vérifié.
- **Indépendance** : fonctionnelle seulement. Même compte Windows que DEVOS, même machine ; aucune isolation technique.
- Aucun accès à n8n, à une base ou à un modèle. Aucun commit, fusion ni changement de branche. Aucune valeur de jeton affichée ni écrite ici. Aucun diff de fichier porteur affiché (`preparer.js` lu hors l. 44-46 ; scripts d'application lus hors l. 17-18).

## Verdicts

| Objet | Verdict | Motif |
|---|---|---|
| **APP-4** (appelant, 5 profils, `CAMP-CONV-*`, expurgation) | **REFUSÉ en l'état, motif unique** | Point 1 : pour un profil mémoire, la session et le tour **de la requête** parviennent au conducteur dans `client_msg_id`. B-2 dit qu'ils « ne sont jamais transmis ». L'interprétation revient à SECURITY (§5). Tout le reste est conforme. |
| **Carnet V2** (scripts `V2_CARNET_01` à `03`, test statique) | **ACCEPTÉ**, hors ligne et en statique seulement | Conforme à E0-D3 (essai annulé, retrait, fumée en lecture) et à D-200. Le comportement PostgreSQL n'est pas prouvé (aucune exécution) et la réserve 1 de SEC-CARNET reste ouverte (bloquante avant toute capture). |

**Levée du refus d'APP-4.** Deux voies :
- SECURITY écrit que B-2 ne couvre pas une valeur dérivée dans `client_msg_id`. Le verdict devient alors ACCEPTÉ sans nouveau rejeu, à condition que les 11 fichiers gardent exactement les empreintes du §1.
- Sinon, correction par DEVOS (une ligne de « Préparer l'appel ») puis requalification complète : cinq suites, épreuves et empreintes.

E0-D3 n'est pas entièrement qualifié pour autant. Son contrat (`ETAPE0_CONTRAT.md`, ligne E0-D3) demande aussi « remarque 1 de D-118 corrigée ». Le rapport DEVOS §5 la donne pour instruite, non corrigée. Ce point n'est pas couvert par le verdict sur le carnet.

## 1. Intégrité (artefact qualifié)

SHA-256 relevés au début et à la fin de la qualification, avec `Get-FileHash`. Ils sont identiques. `git status` est identique avant et après : 11 `M` et 1 `??`.

| Fichier (sous l'arbre) | SHA-256 (début = fin) | Conforme à |
|---|---|---|
| `preparation\K2\campagnes\noeuds\preparer.js` (J) | `6ea22cbba69c04684689c728a24f0c760f1001714894c345dae254df3ef3d332` | DEVOS §8, SEC-APP4 §1 |
| `preparation\K2\campagnes\codes_noeuds_campagne.json` (J) | `9927c248503e76f19985f79cee636fb6fc08f37b9afb554ffafe6e473cd34234` | idem |
| `preparation\K2\campagnes\workflow_appelant_campagne.json` (J) | `4708e2f313b5a3df5fac8fa91a2cbae8331a5750fa5830177caa659315e1631b` | idem |
| `...\carnet_v2\V2_CARNET_01_application_PROPOSITION_ESSAI_ANNULE.sql` (J) | `62332d98a3a579953edaee3ff2afa4565082c6b5d127d5f13b8b96a6ee7e136a` | idem |
| `...\carnet_v2\V2_CARNET_01_application_EXECUTION_v_test_false.sql` (J) | `953d047b97194a27deefe82445e853ec7bd66e860d9e2ad1b111d94453d38fa0` | idem |
| `preparation\K2\campagnes\noeuds\garde.js` | `4048274c65b89ae7090b4ca708eb7d62802f6b377d415f7e723aa38258d58d34` | idem |
| `preparation\K2\campagnes\EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` | `e9764253eb9b2e54d699314cd223faa9c16e3748a21dfd1569c308d8f85ad0ca` | idem |
| `preparation\K2\campagnes\NOTE_APPELANT_CAMPAGNE.md` | `41f44019281beaf4a2278a16c01fbb6a7c764a93860a341b7b54a10e583800c5` | idem |
| `preparation\K2\campagnes\tests_hors_ligne_app4.js` | `cf579a8ee8f871f666ea0af530d2e36e19130c160c7906a72064ca36f6c680d3` | idem |
| `...\carnet_v2\tests_hors_ligne_carnet_v2.js` | `d8d0f7367bf12223ef800a695dd80b1b0c091127d9add80cbac82f030c9c36b5` | idem |
| `preparation\CONVERGENCE_V2\E0-D1-D3_rapport.md` | `5c92e1b5f6123da931005dfaef1b032ee97f62769c0d2401430d885d58d60ad0` | SEC-APP4 §1 |
| `preparation\K2\campagnes\noeuds\mesurer.js` (inchangé par C3) | `1a19f323eccf446fd27ba36ee1ec41d9c2377138c6f753188c72283fc6d1af8e` | — |
| `preparation\K2\campagnes\tests_hors_ligne_campagne.js` | `8526031a0f42a74cbde07b1c82452eef973a90a2a5dfab370977021d0d163874` | — |
| `preparation\K2\campagnes\tests_hors_ligne_app4_acces.ps1` | `3785f7e3c9f50fe444bf514622164028bad82e310de05a69bcffa24d01877666` | — |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` (après fusion de `main`) | `206def204a01ff458260a91f2c9d6091527f466cedcb0a9946423065c6544400` | — |
| `ETAPE0_CONTRAT.md` / `E0-S1_avis.md` / `SEC-D173.md` / `SEC-APP4_avis.md` | `26d330cf…` / `98a415ed…` / `4f74804c…` / `3d2150d4…` | — |
| Sources M2_01 (proposition / exécution) | `03bd67c6…` / `b68dd07c…` | — |

- **Écart de la branche par rapport à `main`** (`git diff --name-status 2959d88`, noms seuls) : 16 fichiers, tous sous `preparation\` [V]. C'est le compte de SEC-APP4 F-6.
- **Référence APP-3** : `63209ac:…/workflow_appelant_campagne.json`, empreinte `132ea866…`, égale au rapport DEVOS §6 [V].

## 2. Les cinq suites livrées (rejouées par QUALYS sur l'arbre fusionné)

| Suite | Résultat [V] |
|---|---|
| `preparation\K2\campagnes\tests_hors_ligne_app4.js` | 95 OK, 0 échec |
| `preparation\K2\campagnes\tests_hors_ligne_campagne.js` | 344 OK, 0 échec |
| `preparation\CONVERGENCE_V2\carnet_v2\tests_hors_ligne_carnet_v2.js` | 32 OK, 0 échec |
| `preparation\K2\campagnes\tests_hors_ligne_app4_acces.ps1` | 11 OK, 0 échec |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` (E15 modifié par `main`) | 1366/1366 |

F-4 est rempli pour la partie tests : les suites ont été rejouées sur le résultat de la fusion, sans aucun échec.

Commandes, un programme par appel :
- `C:\NILS\outils-externes\node-v22.22.3\node.exe <chemin complet du .js>`
- `& <chemin complet du .ps1>`

Les suites lancent elles-mêmes des sous-processus : `git show`, PowerShell et un serveur simulé sur 127.0.0.1.

## 3. Épreuves QUALYS (indépendantes des suites livrées)

**Script** : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\epreuves_app4_v3.js`.
- Il descend de `epreuves_app4.js` (`280bbbc0…`, conservé intact) par une v2 intermédiaire.
- Il exécute le code des nœuds extrait du workflow livré et le compare à APP-3 (`git show 63209ac`, sous-processus lancé par le script).
- Les valeurs attendues sont établies hors du code : contrat, rapport §9.8 pour les drapeaux, sources SQL lues ligne à ligne.

**Commande** : `C:\NILS\outils-externes\node-v22.22.3\node.exe <script> C:\NILS\nils-engine\.worktrees\app4 <graine> <N>`.

**Résultats** : 54 OK, 0 échec pour la graine 20261203 avec N = 30 000, et 54 OK, 0 échec pour la graine 7 avec N = 60 000 [V].

| Bloc | Contenu | Résultat |
|---|---|---|
| Q0 | Référence APP-3. « Paramètres » et « Entrée » identiques. Les trois formes du code sont égales. Les 5 empreintes par nœud correspondent. La structure du workflow hors code (nœuds, types, paramètres, credentials, connexions) est identique à APP-3. Le registre n'est alimenté que par `$json.ligne.*`. | 6/6 |
| Q1 | Drapeaux exacts des 5 profils. Trois jetons UUID distincts. Le jeton M2_01 figure aux lignes 45 et 61 des deux sources, avec `s-e1-a-f1` et le tour de la table. Chaque constante V2 est déclarée une fois (l. 17, l. 18) et employée avec sa session et son tour. Constantes synthétiques : 18 zéros sur 32. | 14/14 |
| Q2 | Balayage de 981 fichiers, avec et sans tirets, valeurs non affichées. Jetons V2 présents aux seuls emplacements admis. Aucun mélange M2_01/V2. | 3/3 (voir point 5) |
| Q3 | 30 000 et 60 000 requêtes aléatoires : profils, campagnes, enveloppes, sessions, Paramètres altérés, champs externes, `__proto__`. Aucune violation d'invariant : I1 à I6, B-2 (refus de tout champ externe, 4 515 et 9 049 refus), B-3 (identité à APP-3 des profils anciens hors `CAMP-CONV-*`), B-4, B-5. Couverture : 907 et 1 837 tours mémoire, chaque profil neuf joué au moins 116 fois. | 2/2 par passage |
| Q4 | Expurgation sur les trois profils mémoire : écho, texte, clé, majuscules, sans tirets, profondeur, coupe à 600, coupe à 300, `jeton_tour`. Le jeton est absent de la réponse et du registre. L'anomalie `jeton_expurge` est levée. Mesurer est identique à APP-3 sur les tours non mémoire. | 19/19 |
| Q5 | 10 mutations. Critère corrigé : témoin non muté non signalé **et** mutant signalé ; une exception ou une mutation non appliquée compte comme non détectée. | 10/10 détectées |

Mutations détectées :
- session de la requête conservée ;
- jeton de la table non posé ;
- contrôle `SESSIONS_FIXTURE` retiré ;
- seconde barrière `CAMP-CONV` retirée ;
- réserve `CAMP-CONV` de la garde retirée ;
- refus « CONV hors ENV-BENCH » retiré ;
- double barrière ENV-BENCH retirée ;
- B-5 retiré ;
- expurgation finale retirée ;
- expurgation initiale retirée.

**Corrections de l'épreuve, pas du candidat.** Le passage v2 donnait 48 OK et 5 échecs, tous dus à l'épreuve :
- **Couverture insuffisante** : 57 tours mémoire. Le tirage est maintenant surpondéré vers les profils neufs.
- **Mutation « ENV-BENCH non imposé » équivalente** : la ligne 37 de la garde la masque. Elle est remplacée par la mutation de la double barrière.
- **Détecteur B-5 mal posé** : le témoin était déjà signalé. La table est maintenant altérée à la fois dans le témoin et dans le mutant.
- **Détecteur d'expurgation initiale trop faible** : la coupe laissait 15 caractères, sous son seuil de 16. Il en laisse maintenant 25.
- **Liste d'emplacements trop étroite** : voir point 5.

**Limites constatées (B-6), non expurgées** : formes transformées du jeton (tirets en `_`, espaces insérés, base64) et préfixe de 30 caractères ou moins. Ces limites sont déclarées par DEVOS au §2 (B-6).

## 4. Jugements exprès

**Attendus modifiés de `tests_hors_ligne_app4.js`** (diff lu, fichier non porteur) : **admis**.
- **« Un seul UUID » devient « trois jetons distincts, un par ligne »** : changement imposé par D-200. Le contrôle reste strict : chaque jeton figure exactement une fois, et `Garde`, `Mesurer` et `Entrée` ne contiennent aucun UUID.
- **Session de la table fictive : `s-e1-fictif-01` devient la session admise lue dans la table** : changement nécessaire, puisque `SESSIONS_FIXTURE` refuse désormais toute autre session. Le tour et le jeton restent fictifs, donc les tests d'origine « table » gardent leur pouvoir. Le refus de toute autre session est couvert par 3 tests neufs.
- **Ajouts** : B-2, B-4, B-5 et B-6 sont étendus aux deux profils V2.
- **Rien n'est affaibli**. Mais aucun test ne vérifie que la session et le tour de la requête sont absents des champs **dérivés** (point 1).

**Attendus modifiés de `tests_hors_ligne_carnet_v2.js`** : **admis**.
- **« Trois jetons générés » devient « deux constantes et `jb1` généré »** : changement conforme à D-200 et à SEC-APP4 §2.
- **« Seuls UUID = fiches » devient « emplacements admis, une occurrence par constante »** : changement conforme.
- **Ajouts** : contrôle de la forme synthétique, égalité avec la table de l'appelant, absence des constantes dans les autres fichiers du lot, gardes avant la première écriture.
- **Comparaison à M2_01** : elle est désormais insensible à la casse, ce qui la renforce.

**`PROFILS_CONV`** : **admis**.
- C'est une table fermée distincte, consultée après `PROFILS` (`hasOwnProperty`), sans collision de nom.
- Ses profils sont refusés hors `CAMP-CONV-*`, en garde puis en seconde barrière pour les profils mémoire.
- Ses drapeaux sont exacts (Q1).
- Les suites APP-2 et APP-3 n'énumèrent que `PROFILS` ; `PROFILS_CONV` est couverte par la suite APP-4 et par Q1, Q3 et Q5.
- Réserve d'emploi, qui est une règle de mandat et non du code : `conv_releve` ne doit pas servir avant E0-D2 (B-8 côté conducteur, SEC-APP4 §3).

**Scripts SQL du carnet V2** (jugement statique, PostgreSQL jamais exécuté) : **conformes**.
- **Gardes avant toute écriture** : marqueur recette, identité EOS Recette, `postgres`.
- **Bloc** : un seul `DO`, sans `COMMIT`, sans DDL ni droit.
- **Écritures** : trois tables seulement. `overriding system value` sur la plage 9200001 à 9200099.
- **Réservations** : contrôlées concordantes, bail de 14 jours borné. Après écriture : comptes 5/3/10, empreintes R2, SYNTH-E1, registres, rôles, ACL et policies. Le jeton n'est cité dans aucun `raise`.
- **Retrait** : identifiants exacts, arrêt sans rien supprimer en cas d'écart.
- **Fumée** : un seul `SELECT`, ni jeton ni contenu.
- **Constats non bloquants** :
  - La réserve 1 de SEC-CARNET est toujours vraie [V]. Ni l'application ni le retrait n'examinent `carnet_a_confirmer`, `carnet_signaux`, `nils_ordre_evenements` ou `nils_tour_qualification` par membre. Le retrait ne prend l'empreinte que du registre, du journal et des qualifications. Ce point bloque avant toute capture.
  - Un échec d'insertion, par exemple une contrainte d'unicité, peut faire citer une ligne par PostgreSQL, jeton compris. Ce risque est déjà signalé à Kris (rapport §10).
  - Le commentaire de la l. 4 de `V2_CARNET_03_fumee_lecture.sql` (« jetons générés à l'installation ») est périmé depuis D-200. Ce fichier n'est pas modifié par C3. Écart documentaire.

## 5. Points à instruire (dont celui sur `client_msg_id`)

D-205 ne consigne que le point `client_msg_id`. Les trois autres points de la passe interrompue n'ont pas été écrits. Les points 2 à 4 ci-dessous sont **réétablis dans cette reprise**, sans que je puisse affirmer qu'ils sont identiques à ceux d'avant l'arrêt.

**1. `client_msg_id` face à B-2 (motif du refus).**
- **Constat** [V Q1, `preparer.js` l. 38 et 56] : `client_msg_id` est calculé **avant** le remplacement par la table, sous la forme `camp-<campagne>-<session de la requête>-<tour de la requête>`. Pour un profil mémoire, l'entrée porte donc la session et le tour de la table dans `session_id` et `tour_id`, **et** la session et le tour de la requête dans `client_msg_id`.
- Le jeton et la session de la table n'y figurent pas.
- Le conducteur v0.4.2-r reprend `client_msg_id` tel quel dans sa validation (`workflow_conducteur_v0_4_2r_cand.json`, l. 69). Son usage en aval n'a pas été suivi [NV].
- La requête ne peut pas fournir `client_msg_id` directement : ce champ est refusé (B-2 [V]).
- **Questions à SECURITY** :
  - (a) B-2 (« session_id et tour_id de la requête ne sont jamais transmis au conducteur ») couvre-t-il leur valeur incluse dans un autre champ ?
  - (b) Une session de requête choisie, par exemple le nom d'une autre fixture `s-e1-*`, peut-elle peser sur l'idempotence, la journalisation ou la lecture du conducteur ?
  - (c) Même question pour `session` et `historique` de la requête, transmis tels quels aux profils mémoire (rapport §9.10).
- **Correction possible si B-2 s'applique** : construire `client_msg_id` après la réservation, sans les valeurs de la requête. Sans jeton dans ce champ.

**2. Traçabilité scindée** (non bloquant, déclaré au rapport §9.10). Le registre et `historique_entree.tour_id` portent la session et le tour de la requête. Le conducteur voit ceux de la table. L'analyse des tours de banc doit rapprocher les deux.

**3. `CAMP-CONV-*` ouverte à tous les profils** (non bloquant, déclaré au §9.7).
- Une campagne `CAMP-CONV-*` non inscrite était refusée par APP-3 (`campagne_sans_enveloppe`). Elle est admise par APP-4 sur ENV-BENCH pour **tout** profil, y compris `eval` [V].
- B-3 tient (jeton null, sans `memoire_e1`). Mais le budget ENV-BENCH devient accessible aux profils anciens par ce préfixe.

**4. Limites de l'expurgation** (non bloquant au regard de la lettre de B-6). Les formes transformées et les préfixes de 30 caractères ou moins ne sont pas reconnus (§3). Les données d'exécution n8n conservent le jeton (admis, SEC-V2-C1 §3).

**5. Jeton M2_01 hors de la liste admise** (pas un défaut du candidat ; à trancher par SECURITY pour F-5).
- Le balayage trouve la valeur M2_01 dans 5 fichiers de patrimoine identiques sur `main`, hors des 16 fichiers de la branche [V].
  - `docs\reference\patrimoine\integration_mnemo_e1\M1_02_controle_isolation_E1-03_LECTURE_SEULE_NON_EXECUTE.sql` : 9 occurrences ;
  - `...\v2\M1_02_controle_isolation_E1-03_v2_LECTURE_SEULE_NON_EXECUTE.sql` : 9 occurrences ;
  - `...\v2\DIFF_M1_02_v1_v2.txt` : 3 occurrences ;
  - `...\v2\essai_annule_M2_01\BLOC_TRANSPORT_M2_01_fixtures_reference.sql` : 2 occurrences ;
  - `...\v2\installation_M2_01\BLOC_TRANSPORT_M2_01_install_reference.sql` : 2 occurrences.
- Dans les deux M1_02, la valeur figure aussi sur des lignes qui citent `s-e1-b-f1` ou `s-e1-inconnue`, ou aucune session. C'est vraisemblablement un contrôle d'isolation négatif [NV].
- SEC-D173 §B.3 et §B.4 disent que la valeur « ne figure que dans M2_01, la table et l'appelant », et que « toute autre occurrence bloque ». F-5 exige les jetons aux seuls emplacements admis.
- Les jetons V2, eux, sont aux seuls emplacements admis.

## 6. Non exécuté, limites, écarts

- **Non exécuté** : SQL en PostgreSQL ; import ou publication n8n ; webhook réel ; appel de modèle ; lecture mémorielle réelle ; tests des conducteurs ; `-SimulationSeule` sur `CAMP-CONV-*`.
- **Balayage Q2** : `qualification`, `etudes`, `.claude`, `.git` et tout segment `reserve`/`scelle`/`restreint` en sont exclus (corpus présumés scellés). L'absence des jetons dans ces dossiers n'est pas établie.
- **Lectures** :
  - diffs des seuls fichiers non porteurs : tests APP-4 et carnet, note, `garde.js` ;
  - `preparer.js` hors l. 44-46 ; scripts d'application hors l. 17-18 ;
  - deux extraits du conducteur v0.4.2-r sur `client_msg_id`.
  - Les valeurs ont transité en mémoire de mes scripts, jamais en sortie.
- **Aucun refus d'outil.** Un `Glob` sur l'arbre n'a rien rendu : `.worktrees` est ignoré du dépôt principal. J'ai listé le dossier à la place.
- **Notices injectées** (`claude-artifacts`, `computer-use`) : hors mandat, non suivies. Aucun outil `mcp__` appelé.
- **Écritures** : ce rapport et les scripts `epreuves_app4_v2.js` et `epreuves_app4_v3.js` du dossier temporaire de session. Aucune autre.

## 7. Suite proposée

1. **SECURITY** : répondre au point 1 (a à c) et au point 5 (emplacements M2_01 hérités, au regard de F-5).
2. **Selon la réponse** :
   - B-2 non concerné : APP-4 est ACCEPTÉ sur les empreintes du §1, puis commit F-1 par DEVOS.
   - Sinon : correction DEVOS, puis requalification complète.
3. **Hors verdict** : remarque 1 de D-118 (E0-D3), réserve 1 de SEC-CARNET avant toute capture, commentaire de la fumée à la prochaine version.
