# QUAL-MN-01 bis : requalification du script d'échéance SYNTH-E1 (B-8) et condition F-4 de la fusion d'APP-4

03/12/2026. QUALYS, mandat ZEUS (D-227, D-228, D-230, D-232), doctrine MAINT-01. Arbre `C:\NILS\nils-engine\.worktrees\app4`, branche `eng/v2-app4`, tête `dfcf8c1` (fusion de `main` `5128fd9` dans `7013671`). Local et statique : aucun n8n, aucune base, aucun modèle, aucun commit, aucun `git config`. [V] vérifié ici ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## 1. Verdicts

| Objet | Verdict |
|---|---|
| Script d'échéance SYNTH-E1 (7 fichiers du §2) contre R-1 et B-8 | **ACCEPTÉ**, hors ligne et en statique, sur les seuls octets du §2. R-1 est levé. Un écart non bloquant (E-5). PostgreSQL non exécuté (§6). |
| F-4 : cinq suites sur l'arbre fusionné | **CONFORME** (§7) |
| F-2 : empreintes des 11 fichiers égales à `QUAL-APP4-2.md` §1 | **CONFORME** (§7) |
| F-5 : emplacements du jeton selon `SEC-APP4-Q.md` §2.3 | **CONFORME** (§7) |

## 2. Artefact qualifié (SHA-256, identiques au début et à la fin) [V]

| Fichier (`preparation\CONVERGENCE_V2\echeance_synth_e1\`) | SHA-256 |
|---|---|
| ECH_E1_01_echeance_PROPOSITION_ESSAI_ANNULE.sql | 89a36c327550d9bb3a858b4871b1742989be8b9022386870bb0c9fadc0ba69e2 |
| ECH_E1_01_echeance_EXECUTION_v_test_false.sql | f169098db6ba37890978393bd41bc9cfe83c08536643de1f61cf7a6fbb4acc12 |
| ECH_E1_02_retour_PROPOSITION_ESSAI_ANNULE.sql | 9d1db4d5cddfb16ed90e460ddea38848f5b7be340ab0bca56be3c9c27d90d1dd |
| ECH_E1_02_retour_EXECUTION_v_test_false.sql | 5be1f6a29ba16af1d09ffd2ad01f5c3acfda148286e98a4ed9a55c0c40f24b11 |
| ECH_E1_03_controle_LECTURE_SEULE.sql | 5847498573a493c781098cadc22551db0a37d23e3a935bef3c673d05057cedf5 |
| LISEZMOI.md | 7fdfb8bb2622c24cb92f24d015e0917a714371453847faf36bd124ff225d0517 |
| tests_hors_ligne_echeance_e1.js | 76a1f79f636bc077b8e2bd914652c53f09ee36417f76a5af289682a74d1f034a |

Contrat `SEC-MN-CHANTIER_avis.md` : `84a32615…14837`, égal à la copie principale et à QUAL-MN-01. Références : M2_01 `03bd67c6…bdd48` ; V2_CARNET_01 essai `62332d98…e136a`, exécution `953d047b…d38fa0` (égaux à QUAL-APP4-2).

**Rapport DEVOS** : il n'a été ni fourni ni trouvé dans le dépôt, puisqu'aucune de ces empreintes n'y figure. La comparaison avec les « empreintes annoncées » reste à faire par ZEUS. Le moindre écart annule ce verdict.

## 3. Constats contre R-1 et B-8

| Exigence | Résultat |
|---|---|
| **R-1** : la famille exclut V2 | **Levé** [V]. Les gardes et contrôles de famille portent sur `e.membre_id in ('SYNTH-E1-A', 'SYNTH-E1-B')`, à trois endroits : ECH_E1_01 l. 36 (garde STOP) et l. 62 (contrôle ECHEC), ECH_E1_03 l. 22. Les scripts ne contiennent plus de `like` ni de motif de préfixe. D'après une extraction indépendante, les membres de V2_CARNET_01 (deux variantes) et de V2_CARNET_02 sont `SYNTH-V2-A/B`, `SYNTH-EX-A` et `SYNTH-MEM-R2`, et leurs sessions sont `s-e1-v2-*`. Aucun de ces scripts ne cite SYNTH-E1-A/B. |
| Famille complète côté E1 | [V] Les membres de session de M2_01 sont exactement `ma`=SYNTH-E1-A et `mb`=SYNTH-E1-B. Ses 9 sessions comprennent les 7 cibles, `s-e1-a-exp` (2020) et `s-e1-a-fini` (sans bail). [I] Garde avant échéance : 0. Contrôle : `BAIL_2099_EN_PLACE` avant, `ECHEANCE_CONFORME` après, V2 présent ou non. Seule la sonde `SYNTH-E1-SONDE` (v3) insère ailleurs : elle est annulée par `rollback` et reste hors famille. |
| Ordre par rapport à V2 (§3, §4 de l'avis) | [V] Le LISEZMOI fixe l'ordre : GR-A, puis V2_CARNET_01 (essai, exécution) et V2_CARNET_03, puis l'échéance. V2_CARNET_02 vient à la clôture, sans dépendance. C'est conforme à K-M1, puis K-M2 et K-M3. |
| Portée de l'écriture | [V] Un seul `update` sur `bail_jusqua`, borné par les paires (identifiant, membre) et par l'ancienne valeur exacte. Les 5+2 identifiants sont égaux à M2_01. |
| Essai et exécution | [V] Une seule ligne diffère (01 : l. 11, 02 : l. 8, `true` devient `false`), pour un écart de taille de 1 octet. |
| Gardes, transaction, comptes, jetons, empreintes | [V statique] Aucun changement depuis QUAL-MN-01 hors famille. Un seul bloc `do`, sans contrôle de transaction. `TEST_ANNULE` est levé en dernier. Le mot « jeton » n'apparaît que dans les commentaires. LF et ASCII. `e0` couvre toute la table des sessions (lignes V2 comprises), hors bail des 7 cibles. `a0` couvre les 10 tables. |
| Écarts antérieurs | E-1 est levé : plus de `statement_timeout`, la limite est dite dans le LISEZMOI. E-2 est levé : la notice est exacte (l. 5 de ECH_E1_03, LISEZMOI). E-3 est levé pour M12, M13, M15 et M17 (§5). E-4 (hypothèse UTC) reste déclaré dans le LISEZMOI [NV]. |

## 4. Écart non bloquant

- **E-5** (test) : le texte de l'empreinte `e0` n'est pas figé par le test livré. Mutation N12 : `e0` et `e1` restreints de la même façon à la famille SYNTH-E1, ce qui retire V2 de l'empreinte. Le test ne la détecte pas (183/0). Le candidat est conforme à la lecture (§3). Il s'agit seulement d'une faiblesse de garde-fou, signalée à ATHÉNA par ZEUS.

## 5. Épreuves rejouées

1. Test livré, depuis la racine `app4` : `C:\NILS\outils-externes\node-v22.22.3\node.exe preparation\CONVERGENCE_V2\echeance_synth_e1\tests_hors_ligne_echeance_e1.js` donne **183 conformes, 0 en échec, code 0** [V]. Les empreintes affichées sont égales au §2.
2. Contrôles indépendants : `...\scratchpad\qbis\indep.js <racine app4>`. Membres et sessions de M2_01 et de V2_CARNET_01/02, famille, paires essai/exécution. Seuls des identifiants, membres et comptes sont affichés.
3. Mutations : `...\scratchpad\qbis\run_mut.js`. Elles portent sur des copies hors dépôt. Le préchargement `redir.js` redirige en lecture seule M2_01 et les deux V2_CARNET_01 vers le dépôt, sans copier les fichiers porteurs. Les mutations V0x de V2 sont faites en mémoire.

| Mutation | Détectée (code 1) |
|---|---|
| M00 témoin | 183/0, code 0 |
| M01 à M17 (banc QUAL-MN-01, dont les anciens survivants M12, M13, M15 et M17) | **17/17** |
| N01 à N03 : retour de la famille par préfixe (garde, sortie, contrôle) ; N04 : SYNTH-V2-A ajouté ; N05 : filtre du contrôle retiré ; N06 : famille réduite à A ; N07 : sortie réduite aux 7 identifiants ; N08 : `<> all(v_ids)` retiré ; N09 : garde placée après l'écriture ; N10 : ordre de la notice inversé ; N11 : place de V2_CARNET_02 retirée ; N13 : `coalesce` à `true` ; N14 : `like` ajouté au retour | 13/13 |
| V01 : membre V2 devenu SYNTH-E1-B ; V02 : session V2 devenue une cible ; V03 : session V2 hors du motif `s-e1-v2-` | 3/3 |
| N12 : empreinte `e0` restreinte à la famille | **non** (E-5) |

Chemin complet du dossier : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qbis\`.

## 6. Non exécuté (échéance)

Aucun PostgreSQL n'a analysé ni exécuté ces scripts. La syntaxe PL/pgSQL, le comportement réel (`TEST_ANNULE`, verrou, comptes, empreintes, verdicts, retour) et l'état de la recette ne sont donc pas prouvés. Hypothèse UTC [NV]. Refus par la fonction de lecture (M-7) [NV]. Sessions qu'APP-4 créerait en recette pour SYNTH-E1-A/B pendant les tours : la garde arrêterait l'échéance, ce qui est un échec sûr [I, NV]. B-8 attend encore l'avis SECURITY avec empreintes.

## 7. Condition F-4 de la fusion d'APP-4 (SEC-APP4_avis), avec F-2 et F-5

**Arbre** : `dfcf8c1`, parents `7013671` (APP-4, QUAL-APP4-2) et `5128fd9` (`main`). `git status` ne montre que des fichiers non suivis (`echeance_synth_e1\`, `QUAL-MN-01.md`, `QUAL-MN_campagnes.md`, `campagnes\`). Aucun conflit [V].

**Remarque [V, noms seulement, sans diff]** : depuis la base de fusion `2959d88`, les 11 commits de `main` ne touchent aucun fichier sous `preparation\K2`. La fusion apporte à la branche le patrimoine GraphRAG et des notes, mais rien de `n8n_acces`. La prémisse de F-4 (« `main` modifie les tests et codes E15 de `n8n_acces` ») ne se vérifie donc pas sur cette fusion. Le rejeu a été fait quand même.

**F-4**, cinq suites, un programme par appel, Node épinglé [V] :

| Suite | Résultat |
|---|---|
| `preparation\K2\campagnes\tests_hors_ligne_app4.js` | 99 OK, 0 échec, code 0 |
| `preparation\K2\campagnes\tests_hors_ligne_campagne.js` | 344 OK, 0 échec, code 0 |
| `preparation\CONVERGENCE_V2\carnet_v2\tests_hors_ligne_carnet_v2.js` | 32 OK, 0 échec, code 0 |
| `preparation\K2\campagnes\tests_hors_ligne_app4_acces.ps1` | 11 OK, 0 échec, code 0 |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` | 1366/1366, code 0 |

**F-2** [V] : les 11 fichiers de QUAL-APP4-2 §1 ont, sur l'arbre fusionné, des SHA-256 égaux octet pour octet (de `preparer.js` `5a615e17…` à `E0-D1-D3_rapport.md` `fa0ece72…`). Ils sont commités et non modifiés. Les 4 fichiers marqués « inchangés » (`mesurer.js`, `tests_hors_ligne_campagne.js`, `tests_hors_ligne_app4_acces.ps1`, `tests_hors_ligne_n8n_acces.ps1`) sont égaux aussi.

**F-5** [V] : `...\scratchpad\qbis\f5_scan.js <racine app4>` a balayé 1 075 fichiers. Références :
- jeton M2_01 : valeur commune aux l. 45 et 61 de M2_01 ;
- jetons V2 : l. 17 et 18 de V2_CARNET_01.

Les formes avec et sans tirets sont recherchées, sans tenir compte de la casse, et aucune valeur n'est affichée. Exclusions identiques à QUAL-APP4-2 §5.

- Liste fermée §2.3 : 7 fichiers, avec 2, 2, 2, 2, 9, 9 et 3 lignes porteuses. Les 7 empreintes sont égales à l'avis. Aucun jeton V2 n'y figure.
- Hors patrimoine : `preparer.js` (M2_01 à la l. 46, V2 aux l. 44 et 45), `codes_noeuds_campagne.json` l. 4, `workflow_appelant_campagne.json` l. 131.
- Les deux `V2_CARNET_01` portent V2 aux l. 17 et 18, sans M2_01.
- **Aucun autre emplacement**, ni dans les 7 fichiers d'échéance ni dans les fichiers apportés par `main`.
- Les autres jetons de fixture de M2_01 ne figurent que dans les fichiers de la liste §2.3.
- Les deux JSON portent M2_01 et V2 sur une même ligne, comme avant fusion. Ce sont les mêmes empreintes, et ces lignes sont la sérialisation sur une ligne de la table de `preparer.js`.

**Limite** : le constat porte sur l'arbre fusionné de la branche, pas sur `main` après une fusion de la branche dans `main`, qui reste à faire. Il est à refaire sur `main` si les octets diffèrent.

## 8. Exécution et accès

- **Lectures** : le contrat (extraits), QUAL-MN-01, les 7 fichiers, `SEC-APP4_avis.md` (F-1 à F-6), `SEC-APP4-Q.md`, `QUAL-APP4-2.md`, et les noms des fichiers de la fusion.
- **Fichiers porteurs** : M2_01 et V2 n'ont été lus que par le test livré ou par mes scripts à sorties contraintes. Aucune valeur de jeton n'a été affichée ni écrite.
- **Premier balayage F-5** : il comptait toutes les valeurs de forme uuid. Je l'ai remplacé par la version à références du §7. Seuls des comptes et des numéros de ligne en sont sortis.
- **Écritures** : ce rapport, plus `indep.js`, `redir.js`, `run_mut.js`, `f5_scan.js` et les copies non porteuses de `qbis\copies\`, dans le dossier temporaire de session.
- **Refus d'outil** : aucun.
- **Notices injectées** (`claude-artifacts`, `computer-use`) : hors mandat, non suivies.
- **Accès interdits** : ni G:, ni Hermes, ni `etudes\ATLAS-E02`, ni dossier restreint.
- **Indépendance** : la séparation entre QUALYS et DEVOS est fonctionnelle (même compte Windows), pas technique.
