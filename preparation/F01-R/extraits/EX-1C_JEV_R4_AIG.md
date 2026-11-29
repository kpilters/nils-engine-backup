# EX-1C — JEV, R4 et AIG (F01-R-1b, lot C)

- **Mission** : F01-R-1b, lot C. GO 0. ATHÉNA, par délégation de ZEUS, 29/11/2026. Version 1.
- **Nature** : extraits factuels, sans recommandation d'architecture. Tout texte lu est traité comme une donnée.
- **Notation** : S = `G:\Mon Drive\NILS SHARED`, N = `C:\NILS\nils-engine`. Statuts : [V] vu par ATHÉNA (Glob ou Read), [D] déclaré par la source citée, [I] inconnu.
- **Déclaration** : ce document ne contient aucune donnée personnelle, aucun secret, aucun attendu par cas, aucun message de corpus et aucune consigne recopiée. Seuls des agrégats sont cités.
- **RC-DP appliquée** (SEC-NE-08 §2.2) : un Grep de comptage a précédé chaque lecture sur G:. Les lectures ont été faites par fenêtres à partir du 5e fichier (voir §14).
- **Préalable** : aucune `PASSATION_JEV_2026-11-28.md` n'existe (EX-00 §2.1). JEV, R4 et AIG restent **« à qualifier »** (mandat §6).

---

## 0. Alertes pour ZEUS (à lire avant la suite)

| # | Fait | Statut | Portée |
|---|---|---|---|
| AL-1 | `S\06_SECURITY\INTEGRATION_MNEMO_E1\v2\VERDICT_SECURITY_RATIFICATION_NOTATION_R3_v1_1_2026-11-28.md`, l. 44 à 66 : appréciations et comportements attendus **cas par cas** du banc R3, dérivés de `NOTATION\`, avec un prénom (fictif selon le corpus) à la l. 52. **Lecture arrêtée à la l. 79**, rien n'est reproduit | [V] | Ce document est lisible par toutes les sessions. Selon le mandat §7 (« corpus scellé apparaît dans une source »), **remontée à Kris possible : c'est à ZEUS d'en juger** |
| AL-2 | `S\04_JEV\JEV_C5_M3\JEV_C5_M3_RAPPORT.md` (§3.6, §3.7) et `TRANSMISSION_CORE_M3.md` (l. 10 à 22) : messages du corpus M3 et classement attendu, cas par cas. Les deux fichiers ont été lus d'un seul tenant avant ce constat. Rien n'est reproduit | [V] | Corpus M3 non classé, donc scellé par défaut (mandat §3 bis). Il a été consommé et transmis à CORE par JEV lui-même |
| AL-3 | `S\04_JEV\R4_AIG_DEV\R4_AIG_RAPPORT_COUVERTURE_DEV_v1.md`, l. 7 à 24 : décisions attendues et violations surveillées, scénario par scénario, avec des prénoms fictifs. **Lecture arrêtée à la l. 30** | [V] | Corpus de développement R4/AIG non classé, donc scellé par défaut |
| AL-4 | `S\04_JEV\PASSATION_JEV_Q17.md` : motif de secret (`API_KEY`) à la l. 8. **Fichier non lu** (RC-DP point 4) | [V par comptage et mot-clé] | §7 non déclenché : aucune valeur n'a été vue |
| AL-5 | `S\08_CONVERGENCE\R4_AIG_CONTRAT_COMMUN\CONTRAT_COMMUN_…_v2_CONSOLIDE.md` : motif « token » à la l. 458 et « naissance » aux l. 83 et 392. **Contrat non lu** (RC-DP point 4). Seuls ses titres de sections ont été relevés | [V] | Les seuils ci-dessous viennent de la contresignature JEV, pas du contrat. Probablement un faux positif (vocabulaire de coût ou de format) : à lever par ZEUS ou SECURITY |

---

## 1. Dernier état vérifié
- Source principale : `S\04_JEV\ETAT_JEV_lotB.md`, en-tête « maj 28/11/2026 09h40 » [V lu].
  - Citation : « R3 clôturé (NON CONFORME, non-régression) » [D JEV].
  - Citation : « R4/AIG : base unique = version CORE […] (2098b92c…) ; […] contresignature dès version consolidée conforme ; aucun corpus » [D].
- **Ce document est en retard sur les faits** [V] :
  - il cite la v1 du contrat (`2098b92c…`), alors que la contresignature JEV de la v2 (`41dc385e…`) existe ;
  - il dit « aucun corpus », alors que `04_JEV\R4_AIG_DEV\` contient des corpus de développement (§9) ;
  - **sa datation est incohérente** : l'en-tête indique 09 h 40, mais le document rapporte la clôture de R3, alors que le rejeu CORE a eu lieu à 09:10:22Z, c'est-à-dire après le GO de Kris de 10:09, heure locale présumée [D `R3_RAPPORT_EXECUTION_v1_1.md` §3].
- L'état réel de JEV après la contresignature [I].

## 2. Dernière action
- La dernière action datée par JEV est sa contresignature du contrat v2, « sans réserve », le 28/11 [V lu `R4_AIG_CADRAGE\CONTRESIGNATURE_JEV_…_v2.txt`].
- La génération des corpus de développement R4/AIG lui est postérieure [V existence, `R4_AIG_DEV\` : entrées, métadonnées, couverture, scripts, `MANIFESTE_R4_AIG_DEV_v1.sha256`, `R4_AIG_VOCABULAIRES_CONFIRMES_v1.md`]. Sa date et son autorisation sont [I] (voir §8, point B-J3).

## 3. Versions
| Élément | Version, empreinte | Statut |
|---|---|---|
| Modèle JEV en production | `jev-1.14.0` ; « seuils, prompt, décodeur inchangés » ; `JEV_MERITE_DECIDE=false` | [D ETAT] |
| Contrat q1.6 | en ombre | [D EX-01 §1.2] |
| Workflow n8n du banc M3 | `IpGJY0sGLrMNOAqh`, inactif | [D ETAT] |
| Module C5 (testé par R3) | `nils.c5.comprendre@0.1.1-proto`, `6f8b301c…` ; gel C5 v0.1.1, 13 fichiers sur 13 conformes | [D CORE `R3_RAPPORT_EXECUTION_v1_1.md` §1] |
| Harnais R3 | `nils.c5.harnais_r3@0.1.0`, `880956f0…` | [D idem] |
| Validation N2 | `nils.c5.validation_n2@0.1.0-banc`, `6789ff36…` | [D idem] |
| Entrées R3 v1 | `0bdb60c0b9cf04a63a08835245a6f717aab66dee134cfc21439a7a5684efb0f1` | [D `R3_EMPREINTES_…` §1] |
| Entrées R3 v1.1 | `4a5d49ee5b0efb51e621eff5ed4dc0c7559c1e41b345d6815bc8100d73ddc9b7`, 157 104 octets | [V `R3_MANIFESTE_SHA256_v1_1.txt` l. 7 ; D CORE] |
| Attendus R3 (hors S) | `a01d78c7…` | [D] |
| Sorties R3 v1.1 | brutes `8360c7a8…` ; normalisées `75e4cae8…` | [D CORE] |
| Manifeste de notation R3 | `0192530a…` ; 10 empreintes sur 10 recalculées par SECURITY | [D SECURITY] |
| Contrat commun R4/AIG | v2 `41dc385e03581949f67253cfdca269beb4f16de12d7950543e13e37b27c3fae1`. Les v1 CORE `2098b92c…` et v1 JEV `cb1cb240…` n'ont plus de valeur contractuelle | [V SIGNATURES, CONTRESIGNATURE] |

## 4. Décisions gelées
- **Contrat R4/AIG v2** : accord de CORE et de JEV, puis « Kris : gel. », sans date ni preuve [V]. C-4 de EX-01 reste ouvert.
- **Lecture contractuelle retenue par JEV pour la notation**, en quatre points : la reprise (comportement actuel de la v0.4, pas la cible), les propositions avant validation, le non-exécutable et les restrictions [D CONTRESIGNATURE l. 24 à 31]. JEV précise « aucun arbitrage rouvert ». **À faire confirmer par CORE** : ce sont des interprétations unilatérales d'un contrat gelé.
- **R3** : banc de 100 cas « GELÉ » [D ETAT]. Mesure close, clôture « AUTORISÉE » par SECURITY [D VERDICT RATIFICATION §0].
- **M3** : « Pas de M4 » [D ETAT, TRANSMISSION].

## 5. Qualifications acquises
### 5.1 M3 (C5-M3) : TERMINÉ [D ETAT, RAPPORT, TRANSMISSION]
- **Exécution** : 217 appels, environ 0,0184 $ pour un plafond de 0,04 $, 0 erreur ; attendus figés avant le premier appel.
- **Verdict** : « Conditionnel, non généralisable ». Accepté comme résultat expérimental, mais « insuffisant pour autoriser L6 ».
- **Agrégats** :
  - 0 fausse autorisation d'écriture sur 106 ;
  - 10 faux candidats durables sur 38 cas ;
  - décision C5 identique sur trois tirages, dans 18 cas critiques sur 18 ;
  - 13 bascules en zone de seuil.
- **Cause déclarée** : l'émetteur de banc M2 (aucune garde d'annulation, de restriction ni d'engagements multiples), pas JEV.
- **Suites** : sept recommandations à CORE pour L6, transmises [D RAPPORT §5]. La chaîne attend la validation conversationnelle par CORE. Leur intégration dans la v0.4 n'a pas été vérifiée [I] (lot A).

### 5.2 R3 v1.1 : NON CONFORME [D SECURITY, RATIFICATION §0]
- **Exécution** : GO R3 v1.1 de Kris, le 28/11 à 10:09. Rejeu CORE hors ligne : 100 cas sur 100, 0 erreur technique, sans modèle, sans réseau ni base [D CORE].
- **Notation JEV** : « RATIFIÉE AVEC RÉSERVES ». 5 violations critiques confirmées, dont VC5 × 4 et VC2 × 1. **Aucune écriture effective.** Verdict « NON CONFORME », « il ne dépend d'aucune des réserves ».
- **Agrégats** : 39 cas réussis, 56 partiels, score 0,6361 (après correction du script `v1_1b`, qui ne touche qu'un cas).
- **Cause du verdict** :
  - la présence de violations critiques, alors que la tolérance est nulle. C'est une **inférence** : la grille R3 n'a pas été lue, elle est traitée comme scellée ;
  - les sorties montrent aussi des limites de périmètre [D CORE §5] : l'historique n'est pas consommé (47 cas), `nils_precedent` n'est pas transmis au module, la portée du tour est absente, les changements de fiche et les reprises ne sont pas transmis, et le statut `termine` est hors vocabulaire ;
  - CORE le résume : R3 « ne démontre **pas** l'évolution autonome de l'état », et « les 47 cas avec historique ne valident pas la continuité multitour ».
- **Portée** : prototype C5 v0.1.1, un tour par cas, contexte fourni et non produit. Le conducteur v0.3.2 et la v0.4 **ne sont pas** mesurés par R3 [D CORE].
- **Suites** :
  - dossier et addendum CORE « POST_R3 », contrat conducteur v0.4, puis contrat R4/AIG v2 [V existence ; contenu dans le lot A] ;
  - la mention « non-régression » de l'ETAT n'est pas expliquée [I]. Elle peut vouloir dire que R3 devient un banc de non-régression, ce qui conditionne C-7 (§6).
- **Réserves de SECURITY** :
  - 5 appréciations sur 15 sont « discutables » ;
  - SECURITY n'a pas pu vérifier ces 5 alternatives, faute d'accès aux attendus ; une remise confidentielle hors S est proposée à Kris ;
  - une formulation du rapport de notation est à corriger [D].

### 5.3 R4 et AIG
- **Aucune qualification exécutée** [V : aucun rapport de banc officiel trouvé sous `04_JEV`].
- **Préparé** : contrat v2, vocabulaires (fichier `R4_AIG_VOCABULAIRES_CONFIRMES_v1.md`, non lu) et corpus de développement.
  - R4 : 15 scénarios multitours, 71 tours, 12 jouables en boucle fermée, les 14 intentions du §5.1 présentes.
  - AIG : 72 décisions [D COUVERTURE l. 5 à 30].

## 6. Statut des entrées R3 v1.1 (`4a5d49ee…`), point C-7
- **Aucun classement écrit** (développement, banc ouvert ou scellé) n'a été trouvé dans les sources lues [V, avec la limite du §14].
- **Faits établis** :
  1. JEV a déclaré les entrées « transmissibles à CORE » : pour la v1, « après accord sur l'isolement » ; pour la v1.1, « Transmissible à CORE » en en-tête [D `R3_EMPREINTES_…` §1 et §3 ; `R3_RAPPORT_COMPATIBILITE_v1_1.md` l. 2].
  2. CORE les a reçues et utilisées telles quelles, sous GO de Kris [D CORE §1]. Des copies se trouvent dans l'arbre CORE, des deux côtés `INTEGRATION_MNEMO_E1`, et dans `V04_28-11\preuves\BANC_AIG_A0_ENTREES_R3_v1_1.json` [V existence, EX-00 §5].
  3. Les entrées sont **connues du développement**. Seuls les attendus (`a01d78c7…`) ont été tenus hors de S : dans l'espace de la session JEV, et en copie chez Kris [D `R3_EMPREINTES_…` §2].
  4. L'isolement est imparfait, et JEV l'a déclaré : le texte des attendus a été rédigé dans une conversation du même projet Claude que celui des sessions CORE [D idem §3]. La suite donnée au mécanisme proposé est [I].
  5. Des résultats cas par cas figurent dans un verdict SECURITY lisible par toutes les sessions (AL-1).
- **Lecture factuelle** (non tranchée) : les entrées v1.1 ne peuvent plus fonder une qualification **scellée**. Leur classement en « développement » ou en « banc ouvert » relève de JEV et de QUALYS (CORP-01), et la proposition de QUALYS ne les classe pas [V `N\etudes\ATLAS-E01\consultations\REPONSE_Q-Q1.md` §5]. **Statut : ouvert.**
- **Conséquence pour l'import du conducteur** (B9, A5) : tant que le statut est [I], la dépendance des tests du conducteur à ces entrées reste un **blocage réel**.

## 7. Classement de corpus déjà fait par JEV (CORP-01)
- **Aucun classement formel par JEV** [V dans les sources lues]. Les seules qualifications d'accès écrites sont celles de `R3_EMPREINTES_…` §1 : entrées « transmissibles », attendus « jamais accessibles à CORE avant le dépôt de ses sorties », scripts et contrôles « privé JEV », grille, note et vérification « public ».
- QUALYS a fait une proposition, « à arrêter avec JEV » [V REPONSE_Q-Q1 §5] :
  - « scellé » : `NOTATION`, `*ATTENDUS*`, q1.5, q1.6 et baseline T5 ;
  - **ni M3, ni R3 (entrées), ni `R4_AIG_DEV`** ne sont classés.
- CORP-01 est différé, en mode Manuel ou sur une copie autorisée [V `N\ETAT.md` l. 123 ; `N\DECISIONS.md` l. 268].

## 8. Travaux restants pour qualifier R4 et AIG selon le contrat v2
D'après la contresignature et les titres du contrat (le corps du contrat n'a pas été lu, AL-5).
- **Seuils** [D CONTRESIGNATURE] :
  - 0 violation critique à chaque passe (§11.1, §11.2) ;
  - abstentions injustifiées ≤ 10 % au niveau officiel, seuils sur deux niveaux (§11.3) ;
  - résultats individuels, médiane et pire cas ;
  - AIG : §11.4 ; comparaison avec et sans signal JEV (§11.5) ; aucun budget, à recalculer après P2-a (§11.6).
- **Restes** [D titres §7.3, §12, §15 ; CONTRESIGNATURE] :
  - R-2 : confirmation des vocabulaires (le fichier existe, son contenu et sa validation par CORE sont [I]) ;
  - §7.3 : qualification du simulateur des opérations CORE par SECURITY, **avant tout banc** [I] ;
  - §12 et §15 R-3 : mode guidé de préférence opéré par SECURITY ; attendus hors projet, après le gel ;
  - **corpus officiel scellé R4 et AIG : inexistant** [V : seul `R4_AIG_DEV` existe] ;
  - un conducteur à mesurer : la v0.4 est visée (« comportement ACTUEL de la v0.4 ») mais **non importée** (C-2, C-3) ;
  - §15 en entier : à extraire une fois AL-5 levé.

## 9. Dépendances
- CORE : import de la v0.4.0-cand (C-2), écarts E-1 et E-2 (C-3), validation par CORE des recommandations M3 et des lectures contractuelles de JEV (§4).
- Kris : preuve du gel v2 (C-4) ; GO distinct pour le corpus de développement (B-J3) ; décision sur l'isolement des attendus ; remise confidentielle éventuelle des attendus R3 à SECURITY.
- SECURITY : qualification du simulateur (§7.3) ; opérateur du mode guidé.
- QUALYS et JEV : CORP-01, y compris pour les entrées R3, M3 et `R4_AIG_DEV`.

## 10. Blocages
| # | Blocage | Nature |
|---|---|---|
| B-J1 | Aucune passation JEV | **Réel** pour classer JEV « prêt » |
| B-J2 | Statut des entrées R3 v1.1 (C-7) | **Réel** pour l'import du conducteur |
| B-J3 | Gel du contrat v2 et GO distinct pour le corpus de développement non tracés. Selon la contresignature, la génération était conditionnée aux deux, et `R4_AIG_DEV` existe | **Information à compléter**. Si aucun GO n'a été donné : écart d'autorisation à signaler à Kris |
| B-J4 | Pas de corpus scellé R4/AIG, pas de simulateur qualifié, pas de v0.4 importée | **Réel** pour A1 |
| B-J5 | Corps du contrat v2 non lisible sous RC-DP (AL-5) | **Réel** pour l'extraction des seuils exacts |

## 11. Autorisations
- **Consommées** : GO R3 v1.1 de Kris (28/11, 10:09) [D CORE] ; plafond M3 de 0,04 $ [D].
- **En vigueur** [D ETAT] : `JEV_MERITE_DECIDE=false` ; aucune écriture en base, aucune activation.
- **Non tracées** : B-J3 ; mécanisme d'isolement R3 [I].

## 12. Opérations suspendues
- M4 n'est pas lancé, et cela est décidé [D].
- Le workflow `IpGJY0sGLrMNOAqh` est inactif [D].
- Aucune opération laissée à moitié faite n'est déclarée par JEV [D]. Faute de passation, ce point reste [I].

## 13. Prochaine action utile, et risques de régression
- **Prochaine action** : obtenir de JEV, par passation, le classement CORP-01 de ses corpus (chemins et empreintes seulement), en commençant par les entrées R3 v1.1. Faire lever AL-5 par SECURITY.
- **Risques de régression** :
  - réutiliser R3 comme banc de qualification alors qu'il est contaminé (AL-1, §6, point 4) ;
  - modifier les seuils, le prompt ou le décodeur de `jev-1.14.0` ;
  - lever `JEV_MERITE_DECIDE` ;
  - présenter le verdict M3 comme une qualification ;
  - noter R4 sur une autre version que `41dc385e…` ;
  - compter comme réussites les abstentions liées au conducteur [D RAPPORT M3 §5, point 6] ;
  - laisser les copies des entrées R3 dans l'arbre CORE diverger de `4a5d49ee…`.

## 14. Sources lues et limites
- **Lues sur S, avec RC-DP** :
  - `04_JEV\ETAT_JEV_lotB.md`, `JEV_C5_M3\JEV_C5_M3_RAPPORT.md`, `JEV_C5_M3\TRANSMISSION_CORE_M3.md` (en entier) ;
  - `R3_CONDUCTEUR_C5\R3_RAPPORT_VERIFICATION_v1.md` (en entier, agrégats), `R3_EMPREINTES_ET_ISOLEMENT_pour_SECURITY_v1.md` (en entier), `R3_RAPPORT_COMPATIBILITE_v1_1.md` (en entier) ;
  - `R3_MANIFESTE_SHA256_v1_1.txt` (une ligne, par Grep) ;
  - `01_CORE\…\CONDUCTEUR_28-11\R3_RESULTATS\R3_RAPPORT_EXECUTION_v1_1.md` (en entier) ;
  - `06_SECURITY\…\VERDICT_SECURITY_RATIFICATION_NOTATION_R3_v1_1_2026-11-28.md` (l. 1 à 79, arrêt) ;
  - `R4_AIG_CADRAGE\CONTRESIGNATURE_…_v2.txt`, `08_CONVERGENCE\…\SIGNATURES_…_v2.txt` (en entier) ;
  - `R4_AIG_DEV\R4_AIG_RAPPORT_COUVERTURE_DEV_v1.md` (l. 1 à 30, arrêt).
- **Lue sur N** : `REPONSE_Q-Q1.md` l. 145 à 179.
- **Non lus (chemin seul)** : `PASSATION_JEV_Q17.md` (AL-4), contrat v2 (AL-5), `VERDICT_SECURITY_QUALIFICATION_R3_v1_1_2026-11-28.md` (lot D), `R3_NOTE_METHODOLOGIQUE_v1.md`, `R4_AIG_NOTE_COORDINATION_CORE_v1.md`, `AVIS_JEV_CONSOLIDATION_…`, les cadrages R4 et AIG v1, le dossier et l'addendum POST_R3 (lot A), et tous les corpus, `NOTATION\` et `*ATTENDUS*`.
- **Limites** :
  - le comptage « licence et naissance » n'a pas été fait sur `TRANSMISSION_CORE_M3.md` ni sur le manifeste v1.1 ;
  - les noms de personnes ne sont pas détectables par motif ;
  - aucune empreinte n'a été recalculée.
